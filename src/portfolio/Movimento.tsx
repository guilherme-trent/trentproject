'use client';

import { useEffect } from 'react';
import { decifrar } from './leitura';
import { particulas } from './particulas';
import './movimento.css';

/**
 * O MOVIMENTO DO SITE. Uma ideia só: O SITE É LIDO ENQUANTO VOCÊ ROLA. A página já fala a língua de um sistema
 * (rótulos cifrados que se decifram, códigos de barras, ficha técnica); cada peça é essa leitura num lugar
 * diferente. O painel de projetos (ControlePainel) é a peça principal: trocar de aba é o sistema lendo um
 * registro novo. Aqui ficam as peças do resto da página:
 *  A. títulos: um feixe de leitor passa pelo cabeçalho de cada seção e o cabeçalho do site confirma "Lido · 02";
 *  B. ficha do topo: os números da etiqueta se decifram ao abrir;
 *  C. partículas: o card do topo é construído por partículas, segurando (particulas.ts);
 *  D. progresso: o quanto da página já foi lido (barra no cabeçalho no celular, régua na aba no computador).
 * Celular primeiro: nada depende de mouse; testado em 390 px.
 * Regras: só transform/opacity/clip-path; nada trava clique nem leitura; com movimento reduzido nada varre
 * nem balança (os números ainda se decifram: trocar letras no lugar não desloca nada).
 */
/** Antes da primeira pintura: as classes que o CSS do movimento usa (o que entra em cena começa escondido). */
export const SCRIPT_MOVIMENTO = "document.documentElement.classList.add('mv-leitura','mv-numeros','mv-particulas','mv-regua')";

interface Modulo { parar: () => void }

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
    const inicio = q('.inicio');
    if (!inicio) return;
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ingles = (inicio.getAttribute('lang') ?? '').startsWith('en');
    const modulos: Modulo[] = [leitura(calmo, ingles), numeros(), regua(), particulas(calmo)];
    return () => modulos.forEach((m) => m.parar());
  }, []);
  return null;
}

/* ─────────────────────────── B. Ficha do topo ─────────────────────────── */

/** Os números da etiqueta do topo se decifram quando ela aparece (ao abrir o site, no computador). */
function numeros(): Modulo {
  const linhas = q('.inicio .topo');
  if (!linhas) return { parar: () => {} };
  // o que as partículas constroem já chega "lido": decifrar por cima seria a mesma ideia duas vezes
  const construido = (el: HTMLElement) => document.documentElement.classList.contains('mv-particulas') && !matchMedia('(prefers-reduced-motion: reduce)').matches && Boolean(el.closest('[data-particulas]'));
  const ler = () => qa('[data-ler-num]', linhas).filter((el) => el.offsetParent && !construido(el)).forEach((el, i) => decifrar(el, { duracao: 700, espera: 350 + i * 130 }));
  const obs = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    obs.disconnect();
    ler();
  }, { threshold: 0.5 });
  obs.observe(linhas);
  return { parar: () => obs.disconnect() };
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

  const lidos = new WeakSet<Element>();
  const obs = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting || lidos.has(e.target)) return;
    lidos.add(e.target);
    ler(e.target as HTMLElement);
  }), { threshold: 0.6, rootMargin: '0px 0px -12% 0px' });
  cabs.forEach((c) => obs.observe(c));

  return {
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
  if (!aba || !cabecalho) return { parar: () => {} };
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
    parar: () => {
      ro.disconnect(); removeEventListener('scroll', aoRolar); removeEventListener('resize', aoMudar);
      clearTimeout(some); cancelAnimationFrame(quadro); caixa.remove(); placa.remove(); barra.remove();
    },
  };
}
