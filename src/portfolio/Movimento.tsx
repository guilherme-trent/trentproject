'use client';

import { useEffect } from 'react';
import './movimento.css';

/**
 * ENSAIO DE MOVIMENTO (ramo ensaio/movimento): cinco animações tiradas das peças da própria página
 * (etiqueta, cordão, código de barras, carimbo de ficha, régua). Cada uma liga e desliga no painel do
 * canto, que guarda a escolha em localStorage('mv'); o script de SCRIPT_MOVIMENTO põe as classes mv-* no
 * <html> antes da primeira pintura, para o CSS já esconder o que vai entrar em cena.
 *
 * Regras de todas: só transform/rotate/opacity/clip-path; nada trava clique nem leitura; com movimento
 * reduzido, o que é brusco some e o que é lento fica mais calmo; nada roda com a aba em segundo plano.
 */
export const ANIMACOES = [
  { id: 'impressao', nome: 'Impressão', linha: 'a etiqueta do topo sai da impressora e é pendurada' },
  { id: 'pendulo', nome: 'Pêndulo', linha: 'as etiquetas balançam com a rolagem e com o ponteiro' },
  { id: 'leitura', nome: 'Leitura', linha: 'um feixe lê cada seção; o cabeçalho confirma' },
  { id: 'carimbo', nome: 'Carimbo', linha: 'os números de cada projeto entram carimbados' },
  { id: 'regua', nome: 'Régua', linha: 'a aba vira a régua de leitura da página' },
] as const;
type Id = (typeof ANIMACOES)[number]['id'];
const IDS = ANIMACOES.map((a) => a.id);

export const SCRIPT_MOVIMENTO = `try{var a=JSON.parse(localStorage.getItem('mv')||'null');if(!Array.isArray(a))a=${JSON.stringify(IDS)};var h=document.documentElement;a.forEach(function(n){h.classList.add('mv-'+n)});if(a.indexOf('impressao')>-1&&!matchMedia('(prefers-reduced-motion: reduce)').matches){h.classList.add('mv-imprimir');setTimeout(function(){h.classList.remove('mv-imprimir')},5000)}}catch(e){}`;

interface Modulo { rever: () => void; parar: () => void }

const q = <T extends Element = HTMLElement>(sel: string, raiz: ParentNode = document) => raiz.querySelector<T & HTMLElement>(sel);
const qa = (sel: string, raiz: ParentNode = document) => [...raiz.querySelectorAll<HTMLElement>(sel)];
const criar = (tag: string, classe: string, pai?: Element) => {
  const el = document.createElement(tag);
  el.className = classe;
  pai?.append(el);
  return el;
};
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function Movimento() {
  useEffect(() => {
    const raiz = document.documentElement;
    const inicio = q('.inicio');
    if (!inicio) return;
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ingles = (inicio.getAttribute('lang') ?? '').startsWith('en');
    const ligadas = new Set(IDS.filter((id) => raiz.classList.contains(`mv-${id}`)));

    const modulos = new Map<Id, Modulo>();
    const pendulo = ligadas.has('pendulo') ? criarPendulo(calmo) : null;
    if (pendulo) modulos.set('pendulo', pendulo);
    if (ligadas.has('impressao')) modulos.set('impressao', impressao(calmo, pendulo));
    else raiz.classList.remove('mv-imprimir');
    if (ligadas.has('leitura')) modulos.set('leitura', leitura(calmo, ingles));
    if (ligadas.has('carimbo')) modulos.set('carimbo', carimbo(calmo, ingles));
    if (ligadas.has('regua')) modulos.set('regua', regua());

    const tirarPainel = painel(inicio, ligadas, modulos);
    return () => {
      tirarPainel();
      modulos.forEach((m) => m.parar());
    };
  }, []);
  return null;
}

/* ─────────────────────────── 1. Impressão ─────────────────────────── */

/**
 * A etiqueta do topo é impressa: uma boca de impressora térmica aparece onde fica o topo da etiqueta, a
 * etiqueta desce por ela aos trancos (como o papel de uma impressora de etiquetas), a cabeça térmica brilha
 * na fenda; a boca recolhe, o cordão desce até o furo, o furo acende e a etiqueta balança até assentar.
 * A etiqueta desce de verdade (translate) e só aparece a parte que já passou da fenda (clip-path), nas
 * mesmas coordenadas locais, então funciona com o scale de telas baixas.
 */
function impressao(calmo: boolean, pendulo: Pendulo | null): Modulo {
  const pendurada = q('.inicio .pendurada');
  const sombra = pendurada && q('.sombra', pendurada);
  const etiqueta = pendurada && q('.etiqueta', pendurada);
  if (!pendurada || !sombra || !etiqueta || calmo) {
    document.documentElement.classList.remove('mv-imprimir');
    return { rever: () => {}, parar: () => {} };
  }
  const cordao = q('.cordao', pendurada);
  const furo = q('.furo', pendurada);
  let geracao = 0;
  const vivas: Animation[] = [];
  const animar = (el: Element, k: Keyframe[], o: KeyframeAnimationOptions) => {
    const a = el.animate(k, o);
    vivas.push(a);
    return a;
  };

  const rodar = async () => {
    const minha = ++geracao;
    vivas.splice(0).forEach((a) => a.cancel());
    qa('.mv-boca', pendurada).forEach((b) => b.remove());
    pendulo?.segurar(etiqueta, true);
    document.documentElement.classList.add('mv-imprimir');
    await espera(minha === 1 ? 350 : 60); // deixa o nome e o cargo entrarem primeiro
    if (minha !== geracao) return;

    const rp = pendurada.getBoundingClientRect();
    const rs = sombra.getBoundingClientRect();
    const H = sombra.offsetHeight; // altura local (antes do scale de telas baixas)
    const boca = criar('div', 'mv-boca', pendurada);
    boca.style.cssText = `left:${rs.left - rp.left - 14}px;top:${rs.top - rp.top - 11}px;width:${rs.width + 28}px`;
    criar('span', 'mv-luz', boca);
    criar('span', 'mv-cabeca', boca);
    await animar(boca, [{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' }).finished.catch(() => {});
    if (minha !== geracao) return;

    // o papel avança aos trancos: 16 passos, com paradinhas desiguais
    const passos = 16;
    const quadros: Keyframe[] = [];
    let t = 0;
    const tempos = Array.from({ length: passos }, (_, i) => 0.7 + ((i * 37) % 7) / 10);
    const total = tempos.reduce((s, v) => s + v, 0);
    for (let i = 0; i <= passos; i++) {
      const p = i / passos;
      quadros.push({ offset: t / total, transform: `translateY(${-H * (1 - p)}px)`, clipPath: `inset(${H * (1 - p)}px 0 0 0)`, filter: 'drop-shadow(0 0 0 rgba(12,12,14,0))', easing: 'cubic-bezier(.4,0,.2,1)' });
      if (i < passos) t += tempos[i];
    }
    boca.classList.add('imprimindo');
    const papel = animar(sombra, quadros, { duration: 1500, fill: 'both' });
    if (cordao) animar(cordao, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(0)' }], { duration: 1, fill: 'forwards' });
    document.documentElement.classList.remove('mv-imprimir');
    await papel.finished.catch(() => {});
    if (minha !== geracao) return;
    boca.classList.remove('imprimindo');

    // a boca recolhe, a sombra assenta, o cordão desce até o furo
    animar(boca, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-14px)' }], { duration: 240, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }).finished.then(() => boca.remove(), () => {});
    const filtro = getComputedStyle(sombra).filter;
    papel.cancel();
    animar(sombra, [{ filter: 'drop-shadow(0 0 0 rgba(12,12,14,0))' }, { filter: filtro }], { duration: 700, easing: 'ease-out' });
    if (cordao && cordao.offsetParent) {
      const descer = animar(cordao, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 320, delay: 120, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'backwards' });
      vivas.filter((a) => a !== descer && (a.effect as KeyframeEffect | null)?.target === cordao).forEach((a) => a.cancel());
      await descer.finished.catch(() => {});
      if (minha !== geracao) return;
    }
    if (furo) animar(furo, [{ boxShadow: 'inset 0 0 0 3px #0c0c0e, 0 0 0 0 rgba(31,163,92,.9)' }, { boxShadow: 'inset 0 0 0 3px #0c0c0e, 0 0 0 14px rgba(31,163,92,0)' }], { duration: 650, easing: 'ease-out' });

    // o tranco de quem acabou de ser pendurado
    if (pendulo) {
      pendulo.segurar(etiqueta, false);
      pendulo.empurrar(etiqueta, 0.11);
    } else {
      sombra.style.transformOrigin = '40px -60px';
      animar(etiqueta, [{ rotate: '0deg' }, { rotate: '2.4deg' }, { rotate: '-1.6deg' }, { rotate: '0.9deg' }, { rotate: '-0.4deg' }, { rotate: '0deg' }], { duration: 1800, easing: 'ease-in-out' });
    }
  };
  // só imprime quando a etiqueta está à vista (no celular ela fica abaixo da dobra)
  const vista = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    vista.disconnect();
    void rodar();
  }, { threshold: 0.35 });
  vista.observe(pendurada);
  return {
    rever: () => { vista.disconnect(); scrollTo({ top: 0, behavior: 'smooth' }); void rodar(); },
    parar: () => { vista.disconnect(); geracao++; vivas.forEach((a) => a.cancel()); qa('.mv-boca', pendurada).forEach((b) => b.remove()); document.documentElement.classList.remove('mv-imprimir'); },
  };
}

/* ─────────────────────────── 2. Pêndulo ─────────────────────────── */

/**
 * As etiquetas penduradas viram pêndulos de verdade: θ'' = −ω0²·sen θ − c·θ' + vento + empurrões.
 *  - vento: uma força pequena na própria frequência, que dá o balanço calmo de sempre (≈ 0,5°);
 *  - rolagem: a mudança de velocidade da página empurra a etiqueta (rolar rápido e parar faz balançar);
 *  - ponteiro: passar o mouse de lado por cima da etiqueta empurra para o lado do movimento.
 * O eixo é o topo do cordão (ou o furo, quando o cordão some no celular); a etiqueta e o cordão giram juntos
 * em volta dele, pela propriedade `rotate` (não briga com o transform das entradas nem com o scale).
 * Só roda com a etiqueta na tela e a aba à vista. Movimento reduzido: só o vento, sem empurrões.
 */
interface Corpo {
  el: HTMLElement; cordao: HTMLElement | null; furo: HTMLElement | null;
  th: number; w: number; w0: number; c: number; max: number; ganho: number; vento: number; fase: number;
  visivel: boolean; preso: boolean;
}
interface Pendulo extends Modulo { empurrar: (el: HTMLElement, w: number) => void; segurar: (el: HTMLElement, sim: boolean) => void }

function criarPendulo(calmo: boolean): Pendulo {
  const corpos: Corpo[] = [];
  const topo = q('.inicio .pendurada .etiqueta');
  if (topo) corpos.push({ el: topo, cordao: q('.inicio .pendurada .cordao'), furo: q('.furo', topo), th: 0, w: 0, w0: (2 * Math.PI) / 2.4, c: 0.85, max: 0.09, ganho: 6.5e-5, vento: 0.009, fase: 0, visivel: false, preso: false });
  const contato = q('.inicio .contato-etiqueta');
  if (contato) corpos.push({ el: contato, cordao: q('.inicio .cordao-contato'), furo: q('.furo', contato), th: 0, w: 0, w0: (2 * Math.PI) / 3.4, c: 0.9, max: 0.022, ganho: 1.6e-5, vento: 0.0025, fase: 1.7, visivel: false, preso: false });

  const medir = (k: Corpo) => {
    k.el.style.rotate = '0rad';
    if (k.cordao) k.cordao.style.rotate = '0rad';
    const r = k.el.getBoundingClientRect();
    const s = r.width / (k.el.offsetWidth || 1);
    let px: number, py: number;
    if (k.cordao && k.cordao.offsetParent) {
      const rc = k.cordao.getBoundingClientRect();
      px = rc.left + rc.width / 2; py = rc.top;
    } else if (k.furo) {
      const rf = k.furo.getBoundingClientRect();
      px = rf.left + rf.width / 2; py = rf.top + rf.height / 2;
    } else { px = r.left + 40; py = r.top; }
    k.el.style.transformOrigin = `${(px - r.left) / s}px ${(py - r.top) / s}px`;
  };
  const medirTodos = () => corpos.forEach(medir);
  medirTodos();
  addEventListener('resize', medirTodos);
  // a etiqueta do contato entra subindo 14 px ([data-revelar]): mede de novo quando ela assenta
  const aoAssentar = () => medirTodos();
  corpos.forEach((k) => k.el.addEventListener('transitionend', aoAssentar));
  document.fonts?.ready.then(medirTodos);

  const vista = new IntersectionObserver((es) => es.forEach((e) => {
    const k = corpos.find((c) => c.el === e.target);
    if (k) k.visivel = e.isIntersecting;
  }), { rootMargin: '120px 0px' });
  corpos.forEach((k) => vista.observe(k.el));

  // o ponteiro empurra
  const aoMover = (e: PointerEvent) => {
    if (calmo || e.pointerType !== 'mouse') return;
    for (const k of corpos) {
      if (!k.visivel || k.preso) continue;
      const r = k.el.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) continue;
      // quanto mais longe do eixo, mais alavanca
      k.w += Math.max(-0.05, Math.min(0.05, e.movementX * 0.0016)) * (k.ganho / 6.5e-5);
    }
  };
  addEventListener('pointermove', aoMover, { passive: true });

  let ultimo = performance.now();
  let yAntes = scrollY;
  let vAntes = 0;
  let quadro = 0;
  const passo = (agora: number) => {
    quadro = requestAnimationFrame(passo);
    const dt = Math.min(1 / 30, (agora - ultimo) / 1000);
    ultimo = agora;
    if (document.hidden || dt <= 0) return;
    const v = (scrollY - yAntes) / dt;
    yAntes = scrollY;
    // velocidade da rolagem suavizada: a roda do mouse chega aos saltos
    const vSuave = vAntes + (v - vAntes) * 0.35;
    const dv = vSuave - vAntes;
    vAntes = vSuave;
    const t = agora / 1000;
    for (const k of corpos) {
      if (!k.visivel) continue;
      if (k.preso) { k.th = 0; k.w = 0; k.el.style.rotate = '0rad'; if (k.cordao) k.cordao.style.rotate = '0rad'; continue; }
      if (!calmo) k.w += -dv * k.ganho;
      const forca = -k.w0 * k.w0 * Math.sin(k.th) - k.c * k.w + k.vento * k.c * k.w0 * Math.sin(k.w0 * t + k.fase) * (calmo ? 0.6 : 1);
      k.w += forca * dt;
      k.th += k.w * dt;
      if (Math.abs(k.th) > k.max) { k.th = Math.sign(k.th) * k.max; k.w *= -0.3; }
      k.el.style.rotate = `${k.th}rad`;
      if (k.cordao) k.cordao.style.rotate = `${k.th}rad`;
    }
  };
  quadro = requestAnimationFrame(passo);

  return {
    empurrar: (el, w) => { const k = corpos.find((c) => c.el === el); if (k && !calmo) k.w += w; },
    segurar: (el, sim) => { const k = corpos.find((c) => c.el === el); if (k) { k.preso = sim; if (!sim) medir(k); } },
    rever: () => corpos.forEach((k) => { if (k.visivel) k.w += 0.12 * (k.ganho / 6.5e-5); }),
    parar: () => {
      cancelAnimationFrame(quadro);
      vista.disconnect();
      removeEventListener('resize', medirTodos);
      removeEventListener('pointermove', aoMover);
      corpos.forEach((k) => { k.el.removeEventListener('transitionend', aoAssentar); k.el.style.rotate = ''; k.el.style.transformOrigin = ''; if (k.cordao) k.cordao.style.rotate = ''; });
    },
  };
}

/* ─────────────────────────── 3. Leitura ─────────────────────────── */

/**
 * Cada cabeçalho de seção é "lido" quando aparece: um feixe verde de leitor de código de barras varre a
 * linha da esquerda para a direita, deixando o fio de baixo aceso por um instante; ao mesmo tempo o rótulo
 * "// 02 · ..." se decifra (o Animacoes já faz isso ao entrar em cena). O estado do cabeçalho do site
 * ("Aberto a propostas") confirma a leitura por 2,4 s e volta. Movimento reduzido: sem feixe, só o estado.
 */
function leitura(calmo: boolean, ingles: boolean): Modulo {
  const cabs = qa('.inicio .cabecalho-secao');
  const estado = q('.inicio .estado');
  const noEstado = estado ? [...estado.childNodes].find((n): n is Text => n.nodeType === Node.TEXT_NODE && Boolean(n.textContent?.trim())) : undefined;
  const textoEstado = noEstado?.textContent ?? '';
  let volta = 0;
  const vivos: Element[] = [];

  const avisar = (cab: HTMLElement) => {
    if (!estado || !noEstado) return;
    const num = q('.num', cab);
    const rotulo = (num?.getAttribute('aria-label') ?? num?.textContent ?? '').replace(/^\/\/\s*/, '');
    noEstado.textContent = `${ingles ? 'Read' : 'Lido'} · ${rotulo}`;
    estado.classList.add('mv-bip');
    clearTimeout(volta);
    volta = window.setTimeout(() => { noEstado.textContent = textoEstado; estado.classList.remove('mv-bip'); }, 2400);
  };

  const ler = (cab: HTMLElement) => {
    avisar(cab);
    if (calmo) return;
    const w = cab.clientWidth;
    const feixe = criar('span', 'mv-feixe', cab);
    const trilha = criar('span', 'mv-trilha', cab);
    vivos.push(feixe, trilha);
    const curva = 'cubic-bezier(.45,0,.25,1)';
    feixe.animate([{ transform: 'translateX(0)', opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.9 }, { transform: `translateX(${w}px)`, opacity: 0 }], { duration: 950, easing: curva })
      .finished.then(() => feixe.remove(), () => {});
    trilha.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 950, easing: curva, fill: 'forwards' });
    trilha.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1400, delay: 1300, fill: 'forwards' }).finished.then(() => trilha.remove(), () => {});
  };

  let lidos = new WeakSet<Element>();
  const obs = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting || lidos.has(e.target)) return;
    lidos.add(e.target);
    ler(e.target as HTMLElement);
  }), { threshold: 0.6, rootMargin: '0px 0px -12% 0px' });
  cabs.forEach((c) => obs.observe(c));

  return {
    rever: () => { lidos = new WeakSet(); cabs.forEach((c) => { obs.unobserve(c); obs.observe(c); }); },
    parar: () => { obs.disconnect(); clearTimeout(volta); vivos.forEach((v) => v.remove()); if (noEstado) noEstado.textContent = textoEstado; estado?.classList.remove('mv-bip'); },
  };
}

/* ─────────────────────────── 4. Carimbo ─────────────────────────── */

/**
 * Os números de cada projeto entram carimbados, um por vez: o número desce grande e bate no lugar (curva que
 * acelera até o impacto), a linha dá um tranco de 2 px e, depois do último, um selo de tinta bate no canto
 * ("Medido · 12/2026": a data em que os números foram conferidos, mudar junto com eles).
 */
const SELO = { pt: ['Medido', '12/2026'], en: ['Measured', '12/2026'] };

function carimbo(calmo: boolean, ingles: boolean): Modulo {
  const listas = qa('.inicio .caso .numeros');
  const [palavra, data] = SELO[ingles ? 'en' : 'pt'];
  const impacto = 'cubic-bezier(.6,0,.9,.45)';

  const carimbar = (dl: HTMLElement) => {
    dl.classList.add('mv-carimbado');
    const dts = qa('dt', dl);
    const bloco = dl.parentElement!;
    const selo = criar('span', 'mv-selo mono', bloco);
    selo.setAttribute('aria-hidden', 'true');
    selo.innerHTML = `<b>${palavra}</b><small>${data}</small>`;
    if (calmo) { selo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 }); return; }
    const BATIDA = 150;
    dts.forEach((dt, i) => {
      dt.animate([
        { opacity: 0, transform: 'translateY(-6px) scale(1.7) rotate(-4deg)', filter: 'blur(3px)' },
        { opacity: 1, transform: 'scale(0.94)', filter: 'blur(0)', offset: 0.78 },
        { opacity: 1, transform: 'none', filter: 'blur(0)' },
      ], { duration: 240, delay: i * BATIDA, easing: impacto, fill: 'backwards' });
      dl.animate([{ transform: 'none' }, { transform: 'translateY(2px)' }, { transform: 'none' }], { duration: 120, delay: i * BATIDA + 185 });
    });
    selo.animate([
      { opacity: 0, transform: 'scale(2)' },
      { opacity: 1, transform: 'scale(0.95)', offset: 0.75 },
      { opacity: 1, transform: 'none' },
    ], { duration: 260, delay: dts.length * BATIDA + 160, easing: impacto, fill: 'backwards' });
  };

  let feitos = new WeakSet<Element>();
  const obs = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting || feitos.has(e.target)) return;
    feitos.add(e.target);
    carimbar(e.target as HTMLElement);
  }), { threshold: 0.6, rootMargin: '0px 0px -8% 0px' });
  listas.forEach((l) => obs.observe(l));

  const limpar = () => { qa('.inicio .mv-selo').forEach((s) => s.remove()); listas.forEach((l) => l.classList.remove('mv-carimbado')); };
  return {
    rever: () => { limpar(); feitos = new WeakSet(); listas.forEach((l) => { obs.unobserve(l); obs.observe(l); }); },
    parar: () => { obs.disconnect(); limpar(); },
  };
}

/* ─────────────────────────── 5. Régua ─────────────────────────── */

/**
 * A aba em pé da direita vira a régua de leitura da página: traços a cada 8 px, uma marca por seção (acende
 * quando a leitura passa dela), uma trilha verde do topo até onde a pessoa está e o ponteiro. Enquanto a
 * página rola, uma plaquinha sai da aba na altura do ponteiro com a seção atual ("02 · Mais projetos") e
 * some 0,9 s depois de parar. Um clique numa marca leva à seção. Some no celular junto com a aba.
 */
function regua(): Modulo {
  const aba = q('.inicio .aba');
  if (!aba) return { rever: () => {}, parar: () => {} };
  const caixa = criar('div', 'mv-regua', aba);
  const trilha = criar('span', 'mv-regua-trilha', caixa);
  const ponteiro = criar('span', 'mv-regua-ponteiro', caixa);
  const placa = criar('div', 'mv-placa mono', document.querySelector('.inicio')!);
  placa.setAttribute('aria-hidden', 'true');

  const secoes = qa('.inicio main > section').map((s) => {
    const num = q('.cabecalho-secao .num', s) ?? q('.num', s);
    const rotulo = (num?.getAttribute('aria-label') ?? num?.textContent ?? '').replace(/^\/\/\s*/, '');
    return { s, rotulo, marca: rotulo ? criar('span', 'mv-regua-marca', caixa) : null, y: 0 };
  }).filter((x) => x.marca);

  let altura = 1;
  const medir = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    altura = caixa.clientHeight;
    for (const x of secoes) {
      x.y = Math.min(1, (x.s.getBoundingClientRect().top + scrollY - 80) / max);
      x.marca!.style.top = `${x.y * 100}%`;
    }
  };
  const ir = (e: Event) => {
    const x = secoes.find((s) => s.marca === e.currentTarget);
    x?.s.scrollIntoView({ behavior: 'smooth' });
  };
  secoes.forEach((x) => x.marca!.addEventListener('click', ir));

  let some = 0;
  let quadro = 0;
  const atualizar = (mostrar: boolean) => {
    cancelAnimationFrame(quadro);
    quadro = requestAnimationFrame(() => {
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const p = Math.min(1, Math.max(0, scrollY / max));
      ponteiro.style.transform = `translateY(${p * altura}px)`;
      trilha.style.transform = `scaleY(${p})`;
      let atual: (typeof secoes)[number] | null = null;
      for (const x of secoes) {
        const acesa = x.y <= p + 0.002;
        x.marca!.classList.toggle('acesa', acesa);
        if (acesa) atual = x;
      }
      const yTela = caixa.getBoundingClientRect().top + p * altura;
      placa.style.transform = `translateY(${yTela}px) translateY(-50%)`;
      if (atual) placa.textContent = atual.rotulo;
      if (mostrar && atual) {
        placa.classList.add('visivel');
        clearTimeout(some);
        some = window.setTimeout(() => placa.classList.remove('visivel'), 900);
      }
    });
  };
  const aoRolar = () => atualizar(true);
  const aoMudar = () => { medir(); atualizar(false); };
  const ro = new ResizeObserver(aoMudar);
  ro.observe(document.body);
  addEventListener('scroll', aoRolar, { passive: true });
  addEventListener('resize', aoMudar);
  aoMudar();

  return {
    rever: () => atualizar(true),
    parar: () => {
      ro.disconnect(); removeEventListener('scroll', aoRolar); removeEventListener('resize', aoMudar);
      clearTimeout(some); cancelAnimationFrame(quadro); caixa.remove(); placa.remove();
    },
  };
}

/* ─────────────────────────── Painel do ensaio ─────────────────────────── */

/** Liga e desliga cada animação (recarrega a página) e repete a que estiver ligada. Só existe no ensaio. */
function painel(inicio: HTMLElement, ligadas: Set<Id>, modulos: Map<Id, Modulo>) {
  const p = criar('aside', 'mv-painel', inicio);
  p.setAttribute('aria-label', 'Ensaio de movimento');
  const guardado = localStorage.getItem('mv-painel');
  const aberto = guardado ? guardado === 'aberto' : innerWidth > 680;
  p.classList.toggle('fechado', !aberto);
  p.innerHTML = `<button type="button" class="mv-painel-cab"><span>Ensaio · movimento</span><span class="mv-painel-seta">${aberto ? '−' : '+'}</span></button><ol></ol>`;
  const lista = q('ol', p)!;
  ANIMACOES.forEach((a, i) => {
    const li = criar('li', ligadas.has(a.id) ? 'ligada' : '', lista);
    li.title = a.linha;
    li.innerHTML = `<label><input type="checkbox" ${ligadas.has(a.id) ? 'checked' : ''}><b>${String.fromCharCode(65 + i)} · ${a.nome}</b></label>`;
    q('input', li)!.addEventListener('change', (e) => {
      const marcadas = new Set(ligadas);
      if ((e.target as HTMLInputElement).checked) marcadas.add(a.id); else marcadas.delete(a.id);
      localStorage.setItem('mv', JSON.stringify(IDS.filter((id) => marcadas.has(id))));
      location.reload();
    });
    if (ligadas.has(a.id)) {
      const b = criar('button', 'mv-rever', li);
      b.setAttribute('type', 'button');
      b.textContent = 'rever';
      b.addEventListener('click', () => modulos.get(a.id)?.rever());
    }
  });
  q('.mv-painel-cab', p)!.addEventListener('click', () => {
    const fechar = !p.classList.contains('fechado');
    p.classList.toggle('fechado', fechar);
    q('.mv-painel-seta', p)!.textContent = fechar ? '+' : '−';
    localStorage.setItem('mv-painel', fechar ? 'fechado' : 'aberto');
  });
  return () => p.remove();
}
