'use client';

import { useEffect } from 'react';
import { decifrar } from './leitura';
import './movimento.css';

/**
 * ENSAIO DE MOVIMENTO (ramo ensaio/movimento). Uma ideia só: O SITE É LIDO ENQUANTO VOCÊ ROLA. A página já
 * fala a língua de um sistema (rótulos cifrados que se decifram, códigos de barras, ficha técnica); cada peça é
 * essa leitura num lugar diferente. O painel de projetos (ControlePainel) é a peça principal: trocar de aba é
 * o sistema lendo um registro novo. Aqui ficam as peças do resto da página:
 *  A. títulos: um feixe de leitor passa pelo cabeçalho de cada seção e o cabeçalho do site confirma "Lido · 02";
 *  B. ficha do topo: os números da etiqueta se decifram ao abrir;
 *  C. progresso: o quanto da página já foi lido (barra no cabeçalho no celular, régua na aba no computador);
 *  D. pêndulo: as etiquetas penduradas balançam com a rolagem (fora da ideia da leitura: ele decide).
 * Celular primeiro: nada depende de mouse; testado em 390 px.
 * Cada peça liga e desliga no painel do ensaio (localStorage 'mv2'), que também troca o arranjo da ficha
 * ('mv-arranjo': a = lado a lado, b = monitor); o SCRIPT_MOVIMENTO põe as classes no <html> antes da pintura.
 * Regras: só transform/opacity/clip-path; nada trava clique nem leitura; com movimento reduzido nada varre
 * nem balança (os números ainda se decifram: trocar letras no lugar não desloca nada).
 */
export const ANIMACOES = [
  { id: 'leitura', nome: 'Títulos lidos', linha: 'um feixe lê o título de cada seção; o cabeçalho confirma' },
  { id: 'numeros', nome: 'Ficha do topo', linha: 'os números da etiqueta do topo se decifram ao abrir' },
  { id: 'regua', nome: 'Progresso', linha: 'quanto da página já foi lido' },
  { id: 'pendulo', nome: 'Pêndulo', linha: 'as etiquetas balançam com a rolagem' },
] as const;
type Id = (typeof ANIMACOES)[number]['id'];
const IDS = ANIMACOES.map((a) => a.id);

export const SCRIPT_MOVIMENTO = `try{var a=JSON.parse(localStorage.getItem('mv2')||'null');if(!Array.isArray(a))a=${JSON.stringify(IDS)};var h=document.documentElement;a.forEach(function(n){h.classList.add('mv-'+n)});if(localStorage.getItem('mv-arranjo')==='b')h.classList.add('mv-arranjo-b')}catch(e){}`;

interface Modulo { rever: () => void; parar: () => void }

const q = <T extends Element = HTMLElement>(sel: string, raiz: ParentNode = document) => raiz.querySelector<T & HTMLElement>(sel);
const qa = (sel: string, raiz: ParentNode = document) => [...raiz.querySelectorAll<HTMLElement>(sel)];
const criar = (tag: string, classe: string, pai?: Element) => {
  const el = document.createElement(tag);
  el.className = classe;
  pai?.append(el);
  return el;
};
/** "// 02 · Mais projetos" → "02 · Mais projetos" (o texto certo fica no aria-label enquanto se embaralha) */
const rotuloDe = (el: Element | null) => (el?.getAttribute('aria-label') ?? el?.textContent ?? '').replace(/^\/\/\s*/, '');

export function Movimento() {
  useEffect(() => {
    const raiz = document.documentElement;
    const inicio = q('.inicio');
    if (!inicio) return;
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ingles = (inicio.getAttribute('lang') ?? '').startsWith('en');
    const ligadas = new Set(IDS.filter((id) => raiz.classList.contains(`mv-${id}`)));

    const modulos = new Map<Id, Modulo>();
    if (ligadas.has('leitura')) modulos.set('leitura', leitura(calmo, ingles));
    if (ligadas.has('numeros')) modulos.set('numeros', numeros());
    if (ligadas.has('regua')) modulos.set('regua', regua());
    if (ligadas.has('pendulo')) modulos.set('pendulo', criarPendulo(calmo));

    const tirarPainel = painel(inicio, ligadas, modulos);
    return () => {
      tirarPainel();
      modulos.forEach((m) => m.parar());
    };
  }, []);
  return null;
}

/* ─────────────────────────── B. Ficha do topo ─────────────────────────── */

/** Os números da etiqueta do topo se decifram quando ela aparece (ao abrir o site, no computador). */
function numeros(): Modulo {
  const linhas = q('.inicio .etiqueta .linhas');
  if (!linhas) return { rever: () => {}, parar: () => {} };
  const ler = () => qa('dt', linhas).forEach((dt, i) => decifrar(dt, { duracao: 700, espera: 350 + i * 130 }));
  const obs = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    obs.disconnect();
    ler();
  }, { threshold: 0.5 });
  obs.observe(linhas);
  return { rever: ler, parar: () => obs.disconnect() };
}

/* ─────────────────────────── D. Pêndulo ─────────────────────────── */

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

/* ─────────────────────────── A. Títulos lidos ─────────────────────────── */

/**
 * Cada cabeçalho de seção é "lido" quando aparece: um feixe verde de leitor de código de barras varre a
 * linha da esquerda para a direita, deixando o fio de baixo aceso por um instante; ao mesmo tempo o rótulo
 * "// 02 · ..." se decifra (o Animacoes já faz isso ao entrar em cena). O estado do cabeçalho do site
 * ("Aberto a propostas") confirma a leitura por 2,4 s e volta; no celular, onde o estado não cabe, a confirmação
 * cobre a marca "GT — 001" pelo mesmo tempo. Movimento reduzido: sem feixe, só a confirmação.
 */
function leitura(calmo: boolean, ingles: boolean): Modulo {
  const cabs = qa('.inicio .cabecalho-secao');
  const estado = q('.inicio .estado');
  const noEstado = estado ? [...estado.childNodes].find((n): n is Text => n.nodeType === Node.TEXT_NODE && Boolean(n.textContent?.trim())) : undefined;
  const textoEstado = noEstado?.textContent ?? '';
  let volta = 0;
  const vivos: Element[] = [];

  // onde o estado some (celular e telas médias), a confirmação aparece no lugar da marca "GT — 001"
  const linha = q('.inicio .cabecalho-linha');
  const aviso = linha ? criar('span', 'mv-lido mono', linha) : null;
  aviso?.setAttribute('aria-hidden', 'true');
  const avisar = (cab: HTMLElement) => {
    const texto = `${ingles ? 'Read' : 'Lido'} · ${rotuloDe(q('.num', cab))}`;
    clearTimeout(volta);
    if (estado && noEstado && getComputedStyle(estado).display !== 'none') {
      noEstado.textContent = texto;
      estado.classList.add('mv-bip');
      volta = window.setTimeout(() => { noEstado.textContent = textoEstado; estado.classList.remove('mv-bip'); }, 2400);
    } else if (aviso && linha) {
      aviso.innerHTML = `<span class="led"></span>${texto}`;
      linha.classList.add('mv-avisando');
      volta = window.setTimeout(() => linha.classList.remove('mv-avisando'), 2400);
    }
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
    parar: () => { obs.disconnect(); clearTimeout(volta); vivos.forEach((v) => v.remove()); aviso?.remove(); linha?.classList.remove('mv-avisando'); if (noEstado) noEstado.textContent = textoEstado; estado?.classList.remove('mv-bip'); },
  };
}

/* ─────────────────────────── C. Progresso ─────────────────────────── */

/**
 * A aba em pé da direita vira a régua de leitura da página: traços a cada 8 px, uma marca por seção (acende
 * quando a leitura passa dela), uma trilha verde do topo até onde a pessoa está e o ponteiro. Enquanto a
 * página rola, uma plaquinha sai da aba na altura do ponteiro com a seção atual ("02 · Mais projetos") e
 * some 0,9 s depois de parar. Um clique numa marca leva à seção. No celular, onde a aba some, o progresso é
 * uma barra fina na base do cabeçalho, com um tique por seção que acende quando a leitura passa dele.
 */
function regua(): Modulo {
  const aba = q('.inicio .aba');
  const cabecalho = q('.inicio .cabecalho');
  if (!aba || !cabecalho) return { rever: () => {}, parar: () => {} };
  // no celular (a aba some): uma barra fina na base do cabeçalho, com um tique por seção
  const barra = criar('div', 'mv-barra', cabecalho);
  barra.setAttribute('aria-hidden', 'true');
  const barraCheia = criar('span', 'mv-barra-cheia', barra);
  const caixa = criar('div', 'mv-regua', aba);
  const trilha = criar('span', 'mv-regua-trilha', caixa);
  const ponteiro = criar('span', 'mv-regua-ponteiro', caixa);
  const placa = criar('div', 'mv-placa mono', document.querySelector('.inicio')!);
  placa.setAttribute('aria-hidden', 'true');

  const secoes = qa('.inicio main > section').map((s) => {
    const num = q('.cabecalho-secao .num', s) ?? q('.num', s);
    const rotulo = (num?.getAttribute('aria-label') ?? num?.textContent ?? '').replace(/^\/\/\s*/, '');
    return { s, rotulo, marca: rotulo ? criar('span', 'mv-regua-marca', caixa) : null, tique: rotulo ? criar('span', 'mv-barra-tique', barra) : null, y: 0 };
  }).filter((x) => x.marca);

  let altura = 1;
  const medir = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    altura = caixa.clientHeight;
    for (const x of secoes) {
      x.y = Math.min(1, (x.s.getBoundingClientRect().top + scrollY - 80) / max);
      x.marca!.style.top = `${x.y * 100}%`;
      x.tique!.style.left = `${x.y * 100}%`;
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
      barraCheia.style.transform = `scaleX(${p})`;
      let atual: (typeof secoes)[number] | null = null;
      for (const x of secoes) {
        const acesa = x.y <= p + 0.002;
        x.marca!.classList.toggle('acesa', acesa);
        x.tique!.classList.toggle('acesa', acesa);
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
      clearTimeout(some); cancelAnimationFrame(quadro); caixa.remove(); placa.remove(); barra.remove();
    },
  };
}

/* ─────────────────────────── Painel do ensaio ─────────────────────────── */

/** Liga e desliga cada animação (recarrega a página) e repete a que estiver ligada. Só existe no ensaio. */
function painel(inicio: HTMLElement, ligadas: Set<Id>, modulos: Map<Id, Modulo>) {
  const p = criar('aside', 'mv-painel', inicio);
  p.setAttribute('aria-label', 'Ensaio de movimento');
  const guardado = localStorage.getItem('mv-painel');
  const aberto = guardado ? guardado === 'aberto' : innerWidth > 980;
  p.classList.toggle('fechado', !aberto);
  p.innerHTML = `<button type="button" class="mv-painel-cab"><span>Ensaio · movimento</span><span class="mv-painel-seta">${aberto ? '−' : '+'}</span></button><ol></ol>`;
  const lista = q('ol', p)!;
  const arranjo = localStorage.getItem('mv-arranjo') === 'b' ? 'b' : 'a';
  const troca = criar('div', 'mv-arranjo', p);
  troca.innerHTML = `<span>Ficha</span><button type="button" data-a="a" aria-pressed="${arranjo === 'a'}">A · lado a lado</button><button type="button" data-a="b" aria-pressed="${arranjo === 'b'}">B · monitor</button>`;
  p.insertBefore(troca, lista);
  troca.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-a]');
    if (!b) return;
    localStorage.setItem('mv-arranjo', b.dataset.a!);
    document.documentElement.classList.toggle('mv-arranjo-b', b.dataset.a === 'b');
    qa('[data-a]', troca).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  });
  ANIMACOES.forEach((a, i) => {
    const li = criar('li', ligadas.has(a.id) ? 'ligada' : '', lista);
    li.title = a.linha;
    li.innerHTML = `<label><input type="checkbox" ${ligadas.has(a.id) ? 'checked' : ''}><b>${String.fromCharCode(65 + i)} · ${a.nome}</b></label>`;
    q('input', li)!.addEventListener('change', (e) => {
      const marcadas = new Set(ligadas);
      if ((e.target as HTMLInputElement).checked) marcadas.add(a.id); else marcadas.delete(a.id);
      localStorage.setItem('mv2', JSON.stringify(IDS.filter((id) => marcadas.has(id))));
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
