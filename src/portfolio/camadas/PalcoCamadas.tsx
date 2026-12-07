'use client';

import { useEffect, useRef } from 'react';
import type { Idioma } from '../conteudo';
import { TEXTO_CAMADAS, type DadosCamadas } from './dados';
import './camadas.css';

/**
 * O produto desmontado em três placas empilhadas: FERRAMENTAS embaixo, VISUAL no meio, FUNÇÃO em cima. A pilha
 * gira devagar (o "Giro lento", escolhido em 05/12/2026); a escolhida vem para a frente e as outras recuam.
 * Sozinho, o palco conta o projeto: monta as placas, abre a função e passa por cada cena, depois o visual e
 * as ferramentas. Um toque num botão assume o controle.
 *
 * Nitidez: a placa em foco fica plana, em escala 1 e no pixel inteiro da tela (escala quebrada ou profundidade
 * fazem o navegador reamostrar o texto, e ele borra). O palco começa em meio pixel, então --ajx/--ajy corrigem.
 * Prepara-se a uma tela de distância (montada e pausada) e só roda o que está na tela: a ficha escondida (outra aba do painel), fora de vista ou com a aba do navegador
 * em segundo plano PAUSA (o roteiro e a cena guardam quanto faltava de cada espera) e, ao voltar, continua de
 * onde parou, sem recomeçar a apresentação.
 */
export function PalcoCamadas({ idioma, nome, dados }: { idioma: Idioma; nome: string; dados: DadosCamadas }) {
  const ref = useRef<HTMLDivElement>(null);
  const t = TEXTO_CAMADAS[idioma];
  const v = dados.visual;

  useEffect(() => {
    const palco = ref.current!;
    const pilha = palco.querySelector<HTMLElement>('.b-pilha')!;
    const placa = palco.querySelector<HTMLElement>('[data-cena]')!;
    const explica = palco.querySelector<HTMLElement>('.b-explica')!;
    const chips = [...palco.querySelectorAll<HTMLButtonElement>('.b-chips button')];
    const TXT: Record<string, [string, string]> = {
      func: [t.funcao, dados.funcao], vis: [t.visual, v.principio], ferr: [t.ferramentas, dados.ferramentasTxt], nada: [t.nada[0], t.nada[1]],
    };
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    type Ctl = { parar: () => void; pausar: () => void; retomar: () => void };
    let CENAS: Record<string, (el: HTMLElement, o: { aoFim?: () => void }) => Ctl> | null = null;
    let ctl: Ctl | null = null, geracao = 0, auto = true, qualCena = 0, rodando = false, desmontado = false, pausado = false, naVista = false, perto = false;
    // as esperas do roteiro pausam junto com a cena: guardam quanto faltava
    type Timer = { resta: number; desde: number; id: number; ok: () => void };
    let timers: Timer[] = [];
    const armar = (t: Timer) => { t.desde = performance.now(); t.id = window.setTimeout(() => { timers = timers.filter((x) => x !== t); t.ok(); }, t.resta); };
    const espera = (ms: number) => new Promise<void>((ok) => { const t = { resta: ms, desde: 0, id: 0, ok }; timers.push(t); if (!pausado) armar(t); });
    const limparTimers = () => { timers.forEach((t) => clearTimeout(t.id)); timers = []; };
    function pausar() {
      if (pausado || !rodando) return;
      pausado = true;
      const agora = performance.now();
      timers.forEach((t) => { clearTimeout(t.id); t.resta = Math.max(0, t.resta - (agora - t.desde)); });
      ctl?.pausar();
      palco.classList.add('pausado');
    }
    function retomar() {
      if (!pausado) return;
      pausado = false;
      timers.forEach(armar);
      ctl?.retomar();
      palco.classList.remove('pausado');
    }

    function alinhar() {
      const r = palco.getBoundingClientRect(), cs = getComputedStyle(pilha), d = devicePixelRatio || 1;
      const x = r.left + parseFloat(cs.left), y = r.top + scrollY + parseFloat(cs.top);
      pilha.style.setProperty('--ajx', `${Math.round(x * d) / d - x}px`);
      pilha.style.setProperty('--ajy', `${Math.round(y * d) / d - y}px`);
    }
    function focar(f: string | null) {
      alinhar();
      if (f) pilha.dataset.foco = f; else delete pilha.dataset.foco;
      chips.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.foco === f)));
      const [ti, tx] = TXT[f ?? 'nada'];
      explica.replaceChildren(Object.assign(document.createElement('b'), { textContent: ti }), tx);
    }
    function rodarCena(qual: string, aoFim?: () => void) {
      ctl?.parar(); placa.className = 'placa'; placa.replaceChildren();
      ctl = CENAS![qual](placa, { aoFim });
    }
    async function roteiro() {
      const g = ++geracao, vivo = () => auto && g === geracao;
      rodando = true;
      if (calmo) { pilha.dataset.estado = 'separa'; focar('func'); rodarCena(dados.cenas[0]); return; }
      pilha.dataset.estado = 'junta'; focar(null); rodarCena(dados.cenas[0]);
      await espera(700); if (g !== geracao) return;
      pilha.dataset.estado = 'separa';
      await espera(4500); if (!vivo()) return;
      for (;;) {
        for (const qual of dados.cenas) {
          focar('func'); await new Promise<void>((ok) => rodarCena(qual, ok)); if (!vivo()) return;
        }
        focar('vis'); await espera(5500); if (!vivo()) return;
        focar('ferr'); await espera(5500); if (!vivo()) return;
        focar(null); await espera(4500); if (!vivo()) return;
      }
    }
    // A pilha se prepara a uma tela de distância: monta a cena e o estado inicial e fica PAUSADA. Assim o celular
    // desenha as placas 3D fora da vista; se esperasse a chegada, o palco piscava vazio antes de a pilha reaparecer.
    async function comecar() {
      if (rodando) return;
      if (!CENAS) {
        const m = await import('./cenas.js');
        if (desmontado) return;
        m.definirIdioma(idioma); CENAS = m.CENAS as unknown as typeof CENAS;
        if (rodando || !perto) return; // longe de novo: prepara quando voltar a chegar perto
      }
      auto = true; roteiro();
      if (!naVista || document.hidden) pausar();
    }
    const aoClicar = (b: HTMLButtonElement) => async () => {
      if (!CENAS) await comecar();
      retomar();
      auto = false; geracao++; limparTimers(); rodando = true;
      const f = pilha.dataset.foco === b.dataset.foco ? null : b.dataset.foco!;
      focar(f); pilha.dataset.estado = 'separa';
      if (f === 'func') { rodarCena(dados.cenas[qualCena % dados.cenas.length]); qualCena++; }
    };
    const ouvintes = chips.map((b) => { const h = aoClicar(b); b.addEventListener('click', h); return [b, h] as const; });
    const io = new IntersectionObserver(([e]) => {
      naVista = e.isIntersecting;
      if (!naVista) pausar();
      else if (pausado) { if (!document.hidden) retomar(); }
      else comecar();
    }, { threshold: 0.35 });
    io.observe(palco);
    const ioPerto = new IntersectionObserver(([e]) => { perto = e.isIntersecting; if (perto) comecar(); }, { rootMargin: '100% 0px 100% 0px' });
    ioPerto.observe(palco);
    const aoTrocarAba = () => { if (document.hidden) pausar(); else if (naVista) retomar(); };
    document.addEventListener('visibilitychange', aoTrocarAba);
    addEventListener('resize', alinhar);
    return () => {
      desmontado = true; io.disconnect(); ioPerto.disconnect(); removeEventListener('resize', alinhar);
      document.removeEventListener('visibilitychange', aoTrocarAba);
      ouvintes.forEach(([b, h]) => b.removeEventListener('click', h));
      geracao++; limparTimers(); ctl?.parar();
    };
    // os dados vêm do servidor e não mudam enquanto a página está aberta
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="b-palco" ref={ref}>
      <div className="b-chips" role="group" aria-label={t.grupo}>
        <button type="button" data-foco="func" aria-pressed="false"><span className="mono">01</span>{t.funcao}</button>
        <button type="button" data-foco="vis" aria-pressed="false"><span className="mono">02</span>{t.visual}</button>
        <button type="button" data-foco="ferr" aria-pressed="false"><span className="mono">03</span>{t.ferramentas}</button>
      </div>
      <div className="b-pilha" data-estado="junta" data-v="3">
        <div className="camada c-ferr">
          <span className="etiq mono"><span className="q" />03 · {t.ferramentas}</span>
          <div className="placa">
            <h4 className="condensada">{t.feitoDe}</h4>
            <ul className="ferramentas">{dados.ferramentas.map((f) => <li key={f.nome}><b>{f.nome}</b><span>{f.texto}</span></li>)}</ul>
          </div>
        </div>
        <div className="camada c-vis">
          <span className="etiq mono"><span className="q" />02 · {t.visual}</span>
          <div className="placa">
            <h4 className="condensada">{v.titulo}</h4>
            <div className="visual">
              <div className="paleta" role="img" aria-label={`${t.paletaDe(nome)}: ${v.paleta.map((p) => `${p.nome} ${p.cor}`).join(', ')}`}>
                {v.paleta.map((p) => (
                  <div key={p.cor} style={{ background: p.cor, color: p.escura ? '#fff' : undefined }}><b>{p.nome}</b><span>{p.cor.slice(1)}</span></div>
                ))}
              </div>
              <div className="tipos">
                {v.tipos.map((x) => <div key={x.rotulo}><span className="amostra" style={x.estilo}>{x.amostra}</span><span className="mono">{x.rotulo}</span></div>)}
              </div>
              <div className="principio">
                <div className={`peca-mini${v.peca.tipo === 'mp' ? '' : ` pm-${v.peca.tipo}`}${v.peca.tipo === 'sv' ? ' chanfro' : ''}`} aria-hidden="true"><small>{v.peca.rotulo}</small><b>{v.peca.valor}</b></div>
                <p>{v.principio}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="camada c-func">
          <span className="etiq mono"><span className="q" />01 · {t.funcao}</span>
          <div className="placa" data-cena />
        </div>
      </div>
      <p className="b-explica"><b>{t.nada[0]}</b>{t.nada[1]}</p>
    </div>
  );
}
