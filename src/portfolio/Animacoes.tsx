'use client';

import { useEffect } from 'react';

/**
 * O movimento do portfólio. A página é HTML pronto do servidor; isto só acorda os efeitos:
 * - [data-revelar]: entra em cena quando aparece na tela (a classe `revelado` dispara o CSS);
 * - [data-cifra]: os rótulos de sistema se embaralham e se decifram ao aparecer, ao passar o mouse e,
 *   de tempos em tempos, um de cada vez, como um sinal vivo;
 * - [data-sigilo]: a ficha confidencial, cifra que se embaralha sem parar e nunca se decifra;
 * - o cabeçalho fica mais sólido depois do topo (classe `rolou`).
 * Quem pede menos movimento vê as entradas prontas e paradas; os textos cifrados continuam, mais espaçados
 * (trocar letras no lugar não desloca nada na tela: reduzir, não eliminar).
 */
export function Animacoes() {
  useEffect(() => {
    const raiz = document.documentElement;
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const limpar: (() => void)[] = [];

    const elementos = [...document.querySelectorAll<HTMLElement>('.inicio [data-revelar]')];
    if (calmo) elementos.forEach((el) => el.classList.add('revelado'));
    else {
      const observador = new IntersectionObserver(
        (entradas) => {
          for (const e of entradas) {
            if (!e.isIntersecting) continue;
            e.target.classList.add('revelado');
            observador.unobserve(e.target);
          }
        },
        { rootMargin: '0px 0px -10% 0px', threshold: 0.08 },
      );
      elementos.forEach((el) => observador.observe(el));
      limpar.push(() => observador.disconnect());
    }

    limpar.push(textosCifrados(calmo));
    limpar.push(sigilo(calmo));

    // a classe no <html> só muda quando o estado muda (mexer nela a cada quadro da rolagem custava no celular)
    let quadro = 0;
    let rolou: boolean | null = null;
    const aoRolar = () => {
      if (quadro) return;
      quadro = requestAnimationFrame(() => {
        quadro = 0;
        const agora = scrollY > 24;
        if (agora !== rolou) { rolou = agora; raiz.classList.toggle('rolou', agora); }
      });
    };
    aoRolar();
    addEventListener('scroll', aoRolar, { passive: true });
    limpar.push(() => removeEventListener('scroll', aoRolar));

    return () => limpar.forEach((f) => f());
  }, []);

  return null;
}

const SIMBOLOS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789/<>#*+=';
const embaralhar = (texto: string, certas = 0) =>
  [...texto].map((c, i) => (i < certas || c === ' ' ? c : SIMBOLOS[Math.floor(Math.random() * SIMBOLOS.length)])).join('');

/**
 * A ficha cifrada: o texto de [data-sigilo] já é cifra (não há texto certo por trás). A cada batida, 90 ms
 * (400 ms com movimento reduzido), cerca de 1 símbolo em 8 troca; espaços, pontos e quebras de linha ficam.
 * Só mexe no que está na tela e com a aba à vista.
 * O painel da foto (.painel-cifra) é refeito no tamanho da foto: as linhas e colunas que cabem inteiras, sem
 * faixa vazia embaixo nem símbolo cortado no canto, e com a mesma margem nos quatro lados (a sobra se divide
 * igual, medida pela tinta dos símbolos). Ele se refaz quando a foto muda de tamanho.
 */
function sigilo(calmo: boolean) {
  const alvos = [...document.querySelectorAll<HTMLElement>('.inicio [data-sigilo]')].map((el) => ({ el, letras: [...(el.textContent ?? '')] }));
  const sorteado = () => SIMBOLOS[Math.floor(Math.random() * SIMBOLOS.length)];

  const caber = (a: (typeof alvos)[number]) => {
    const estilo = getComputedStyle(a.el);
    const regua = document.createElement('span');
    regua.style.cssText = 'position:absolute;visibility:hidden;white-space:pre';
    regua.textContent = 'M'.repeat(40);
    a.el.appendChild(regua);
    const largura = regua.getBoundingClientRect().width / 40; // um símbolo com o espaçamento entre letras
    regua.remove();
    const espacamento = parseFloat(estilo.letterSpacing) || 0;
    const altura = parseFloat(estilo.lineHeight);
    // onde a tinta do símbolo fica dentro da linha (a linha tem respiro diferente em cima e embaixo da letra)
    const ctx = document.createElement('canvas').getContext('2d')!;
    ctx.font = `${estilo.fontWeight} ${estilo.fontSize} ${estilo.fontFamily}`;
    const m = ctx.measureText('M');
    const base = (altura - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent;
    const tintaTopo = base - m.actualBoundingBoxAscent;
    const tintaAlta = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    // as colunas e as linhas que cabem inteiras com pelo menos 12 px de margem
    const W = a.el.clientWidth;
    const H = a.el.clientHeight;
    const colunas = Math.floor((W - 24 + espacamento) / largura);
    const linhas = Math.floor((H - 24 - tintaAlta) / altura) + 1;
    if (colunas < 1 || linhas < 1) return;
    // a sobra se divide igual: mesma margem dos dois lados e em cima e embaixo
    const larguraTinta = colunas * largura - espacamento; // o último símbolo não tem espaçamento depois
    const alturaTinta = (linhas - 1) * altura + tintaAlta;
    a.el.style.padding = `${(H - alturaTinta) / 2 - tintaTopo}px 0 0 ${(W - larguraTinta) / 2}px`;
    a.letras = [...Array.from({ length: linhas }, () => Array.from({ length: colunas }, sorteado).join('')).join('\n')];
    a.el.textContent = a.letras.join('');
  };
  const paineis = alvos.filter((a) => a.el.matches('.painel-cifra'));
  const medida = new ResizeObserver((entradas) => {
    for (const e of entradas) caber(paineis.find((a) => a.el === e.target)!);
  });
  paineis.forEach((a) => medida.observe(a.el));
  // a largura do símbolo depende da fonte mono: mede de novo quando ela terminar de carregar
  document.fonts?.ready.then(() => paineis.forEach(caber));

  const visiveis = new Set<Element>();
  const vista = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      if (e.isIntersecting) visiveis.add(e.target);
      else visiveis.delete(e.target);
    }
  });
  alvos.forEach((a) => vista.observe(a.el));
  const relogio = window.setInterval(() => {
    if (document.hidden) return;
    for (const a of alvos) {
      if (!visiveis.has(a.el)) continue;
      a.letras = a.letras.map((c) => (SIMBOLOS.includes(c) && Math.random() < 0.12 ? sorteado() : c));
      a.el.textContent = a.letras.join('');
    }
  }, calmo ? 400 : 90);
  return () => {
    clearInterval(relogio);
    vista.disconnect();
    medida.disconnect();
  };
}

/** Um texto que pode se embaralhar: o nó de texto que muda e o texto certo. */
interface Cifrado { el: HTMLElement; no: Text; final: string }

function cifrado(el: HTMLElement): Cifrado | null {
  const no = [...el.childNodes].find((n): n is Text => n.nodeType === Node.TEXT_NODE && Boolean(n.textContent?.trim()));
  if (!no) return null;
  const final = no.textContent!;
  // o leitor de tela sempre recebe o texto certo, mesmo no meio do embaralhado
  if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', final.trim());
  return { el, no, final };
}

/**
 * Os textos "criptografados": viram símbolos e se decifram da esquerda para a direita. Nunca travam nada.
 *  - ao entrar em cena (com o atraso opcional de data-cifra, em ms);
 *  - ao passar o mouse;
 *  - contínuo: a cada 6 a 9 s (10 a 14 s com movimento reduzido), UM texto visível (nunca o mesmo duas
 *    vezes seguidas) se embaralha de novo. Deixa em paz o que está sob o ponteiro ou com o foco, e para com
 *    a aba em segundo plano.
 */
function textosCifrados(calmo: boolean) {
  const todos = [...document.querySelectorAll<HTMLElement>('.inicio [data-cifra]')].map(cifrado).filter((c): c is Cifrado => c !== null);
  const porElemento = new Map(todos.map((c) => [c.el, c]));
  const rodando = new Map<Cifrado, number>();

  const decifrar = (c: Cifrado, duracao: number, espera = 0) => {
    cancelAnimationFrame(rodando.get(c) ?? 0);
    c.no.textContent = embaralhar(c.final);
    const inicio = performance.now() + espera;
    const passo = (agora: number) => {
      const t = Math.max(0, Math.min(1, (agora - inicio) / duracao));
      c.no.textContent = t < 1 ? embaralhar(c.final, Math.floor(t * c.final.length)) : c.final;
      if (t < 1) rodando.set(c, requestAnimationFrame(passo));
      else rodando.delete(c);
    };
    rodando.set(c, requestAnimationFrame(passo));
  };

  const entrada = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      if (!e.isIntersecting) continue;
      const el = e.target as HTMLElement;
      entrada.unobserve(el);
      decifrar(porElemento.get(el)!, 700, Number(el.dataset.cifra) || 0);
    }
  }, { threshold: 0.6 });
  todos.forEach((c) => entrada.observe(c.el));

  const aoEntrar = (e: Event) => decifrar(porElemento.get(e.currentTarget as HTMLElement)!, 420);
  todos.forEach((c) => c.el.addEventListener('pointerenter', aoEntrar));

  const visiveis = new Set<Cifrado>();
  const vista = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      const c = porElemento.get(e.target as HTMLElement)!;
      if (e.isIntersecting) visiveis.add(c);
      else visiveis.delete(c);
    }
  }, { threshold: 1 });
  todos.forEach((c) => vista.observe(c.el));
  let ultimo: Cifrado | null = null;
  let relogio = 0;
  const agendar = () => {
    relogio = window.setTimeout(() => {
      if (!document.hidden) {
        const ocupado = (c: Cifrado) => rodando.has(c) || c.el.matches(':hover') || c.el.contains(document.activeElement);
        const opcoes = [...visiveis].filter((c) => c !== ultimo && !ocupado(c));
        if (opcoes.length) {
          ultimo = opcoes[Math.floor(Math.random() * opcoes.length)];
          decifrar(ultimo, 900);
        }
      }
      agendar();
    }, calmo ? 10000 + Math.random() * 4000 : 6000 + Math.random() * 3000);
  };
  agendar();

  return () => {
    entrada.disconnect();
    vista.disconnect();
    clearTimeout(relogio);
    todos.forEach((c) => c.el.removeEventListener('pointerenter', aoEntrar));
    rodando.forEach((r) => cancelAnimationFrame(r));
    todos.forEach((c) => { c.no.textContent = c.final; });
  };
}
