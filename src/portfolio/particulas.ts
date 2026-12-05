/**
 * PARTÍCULAS (ensaio): os dados do site se constroem molécula por molécula. A mesma alma das partículas da
 * forja do Orquestrador (redemoinho que se deposita numa forma), sem WebGL: um canvas 2D e no máximo ~6 mil
 * pontos, desenhados só enquanto alguma coisa está se construindo.
 *
 * Como funciona, para cada bloco com [data-particulas]:
 *  1. AMOSTRA (uma vez, quando ele vai começar): o bloco é desenhado numa imagem fora da tela, com as posições
 *     reais (cada letra no lugar que o navegador deu a ela, os fundos, as bordas). Cada ponto aceso da imagem
 *     vira o destino de uma partícula, com a cor dele.
 *  2. REDEMOINHO: cada partícula nasce um pouco para fora do próprio destino e entra num giro curto em volta
 *     do centro do bloco (ângulo e raio interpolados), deixando um rastro verde fino. Saem de cima para baixo,
 *     a estrutura primeiro e os dados (o texto) logo depois, e viram a cor do que formam ao assentar.
 *  3. O BLOCO DE VERDADE aparece por cima quando todas assentaram, e o canvas sai. Depois de pronto, fica pronto.
 *
 * O progresso segue o dedo: no celular (e em qualquer bloco que começa fora da tela) ele é a rolagem: quanto
 * mais a pessoa desce, mais o bloco se monta, e se ela para no meio, ele para no meio. Um bloco que já está na
 * tela ao abrir (o topo, no computador) se monta sozinho em 1,9 s.
 * Movimento reduzido: nada disso; os blocos aparecem prontos.
 */

/** Um destino: onde a partícula assenta, a cor, quando sai e o caminho em polares (de fora do destino até ele). */
interface Alvo { x: number; y: number; w: number; h: number; cor: number; atraso: number; a0: number; r0: number; giro: number; r1: number }
interface Bloco {
  el: HTMLElement;
  alvos: Alvo[] | null;
  cores: string[];
  progresso: number;
  modo: 'tempo' | 'rolagem' | 'pronto';
  inicioTempo: number;
  /** Rolagem em que a montagem começa (o bloco entrando por baixo, ou onde a página abriu, se ele já espiava). */
  s0: number;
  feito: boolean;
  /** As partículas que já assentaram, num canvas preso em cima do bloco (o progresso nunca volta). */
  camada: HTMLCanvasElement | null;
  assentou: Uint8Array | null;
  /** Quando o bloco de verdade começou a aparecer (a camada some enquanto ele aparece). */
  saindo: number;
  largura: number;
  altura: number;
}

/** No celular, menos: o quadro tem de caber no orçamento de um aparelho médio. */
const maxParticulas = () => (innerWidth < 700 ? 2500 : 6000);
const DURACAO_TEMPO = 1900;
const VERDE = 'rgb(31, 163, 92)';

const limitar = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const suave = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Converte o font-stretch computado (68%) na palavra que o canvas entende. */
function largura(stretch: string) {
  const p = parseFloat(stretch) || 100;
  return p <= 56 ? 'ultra-condensed' : p <= 69 ? 'extra-condensed' : p <= 81 ? 'condensed' : p <= 94 ? 'semi-condensed' : 'normal';
}

/** Desenha o bloco numa imagem fora da tela, nas coordenadas do próprio bloco (px de CSS). */
function desenhar(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  const L = Math.ceil(r.width);
  const A = Math.ceil(r.height);
  const nova = () => {
    const c = document.createElement('canvas');
    c.width = L;
    c.height = A;
    return c.getContext('2d', { willReadFrequently: true })!;
  };
  const ctx = nova(); // a estrutura: fundos e bordas
  const txt = nova(); // os dados: o texto

  // fundos e bordas (inclusive a borda feita com box-shadow inset, como a da folha), na ordem do documento:
  // o que vem depois cobre o que veio antes, como na página. Os fundos cheios ficam guardados para esconder o
  // texto que estiver embaixo deles (a etiqueta preta por cima do cabeçalho da folha).
  const tampas: { e: HTMLElement; x0: number; y0: number; x1: number; y1: number }[] = [];
  for (const e of [el, ...el.querySelectorAll<HTMLElement>('*')]) {
    const s = getComputedStyle(e);
    if (s.display === 'none' || s.visibility === 'hidden') continue;
    const b = e.getBoundingClientRect();
    if (!b.width || !b.height) continue;
    const x = b.left - r.left;
    const y = b.top - r.top;
    const fundo = s.backgroundColor;
    if (fundo && !/rgba\(.*,\s*0\)$|transparent/.test(fundo)) {
      ctx.fillStyle = fundo;
      ctx.fillRect(x, y, b.width, b.height);
      if (e !== el) tampas.push({ e, x0: x, y0: y, x1: x + b.width, y1: y + b.height });
    }
    const lados: [string, string, number, number, number, number][] = [
      [s.borderTopWidth, s.borderTopColor, x, y, b.width, parseFloat(s.borderTopWidth)],
      [s.borderBottomWidth, s.borderBottomColor, x, y + b.height - parseFloat(s.borderBottomWidth), b.width, parseFloat(s.borderBottomWidth)],
      [s.borderLeftWidth, s.borderLeftColor, x, y, parseFloat(s.borderLeftWidth), b.height],
      [s.borderRightWidth, s.borderRightColor, x + b.width - parseFloat(s.borderRightWidth), y, parseFloat(s.borderRightWidth), b.height],
    ];
    for (const [w, cor, lx, ly, lw, lh] of lados) {
      if (!parseFloat(w) || /rgba\(.*,\s*0\)$|transparent/.test(cor)) continue;
      ctx.fillStyle = cor;
      ctx.fillRect(lx, ly, lw, lh);
    }
    const inset = /(rgba?\([^)]*\))\s+0px\s+0px\s+0px\s+(\d+(?:\.\d+)?)px\s+inset/.exec(s.boxShadow);
    if (inset) {
      const w = parseFloat(inset[2]);
      ctx.strokeStyle = inset[1];
      ctx.lineWidth = w;
      ctx.strokeRect(x + w / 2, y + w / 2, b.width - w, b.height - w);
    }
  }

  // o texto, letra por letra, no lugar exato que o navegador deu a cada uma
  const andar = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const faixa = document.createRange();
  for (let no = andar.nextNode() as Text | null; no; no = andar.nextNode() as Text | null) {
    const pai = no.parentElement!;
    const s = getComputedStyle(pai);
    if (s.display === 'none' || s.visibility === 'hidden') continue;
    const texto = no.textContent ?? '';
    txt.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    if ('fontStretch' in txt) (txt as CanvasRenderingContext2D & { fontStretch: string }).fontStretch = largura(s.fontStretch);
    if ('letterSpacing' in txt) (txt as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '0px';
    txt.fillStyle = s.color;
    txt.textBaseline = 'middle';
    const maiuscula = s.textTransform === 'uppercase';
    for (let i = 0; i < texto.length; i++) {
      const ch = texto[i];
      if (/\s/.test(ch)) continue;
      faixa.setStart(no, i);
      faixa.setEnd(no, i + 1);
      const c = faixa.getBoundingClientRect();
      if (!c.width) continue;
      const mx = c.left - r.left + c.width / 2;
      const my = c.top - r.top + c.height / 2;
      const coberta = tampas.some((t) => mx > t.x0 && mx < t.x1 && my > t.y0 && my < t.y1 && !t.e.contains(no) && !!(no.compareDocumentPosition(t.e) & Node.DOCUMENT_POSITION_FOLLOWING));
      if (coberta) continue;
      txt.fillText(maiuscula ? ch.toUpperCase() : ch, c.left - r.left, c.top - r.top + c.height / 2);
    }
  }
  return { estrutura: ctx, texto: txt, L, A };
}

/**
 * Os pontos acesos das imagens viram destinos. Duas grades: a ESTRUTURA (fundos, bordas) em pontos maiores e
 * os DADOS (texto) em pontos finos, que chegam por último, preenchendo a forma. O passo de cada grade cresce
 * até caber na parte dela do limite de partículas (30% estrutura, 70% dados).
 */
function amostrar(b: Bloco) {
  const { estrutura, texto, L, A } = desenhar(b.el);
  const cx = L / 2;
  const cy = A / 2;
  const raio = Math.hypot(L, A) / 2;
  const cores: string[] = [];
  const indiceCor = new Map<string, number>();
  const alvos: Alvo[] = [];
  const max = maxParticulas();
  const grade = (ctx: CanvasRenderingContext2D, parte: number, minimo: number, depois: number, semBranco: boolean) => {
    const dados = ctx.getImageData(0, 0, L, A).data;
    // na estrutura, o papel branco (e o fio quase branco em cima dele) não vira partícula: some no fundo claro e
    // só gastaria o limite; a folha se desenha pelas bordas e pelos dados, e o papel chega com o bloco de verdade
    if (semBranco) for (let i = 0; i < dados.length; i += 4) if (dados[i] > 225 && dados[i + 1] > 225 && dados[i + 2] > 225) dados[i + 3] = 0;
    let acesos = 0;
    for (let i = 3; i < dados.length; i += 16) if (dados[i] > 110) acesos++; // 1 a cada 4 pixels
    const passo = Math.max(minimo, Math.ceil(Math.sqrt((acesos * 4) / (max * parte))));
    for (let y = 0; y < A; y += passo) {
      for (let x = 0; x < L; x += passo) {
        const k = (y * L + x) * 4;
        if (dados[k + 3] <= 110) continue;
        // o ponto tem a espessura do que ele forma: num fio de 1 px (borda, divisória, haste de letra) ele fica
        // fino; numa área cheia (o fundo preto da etiqueta) ele ocupa a célula toda e fecha a forma
        const aceso = (px: number, py: number) => {
          if (px >= L || py >= A) return false;
          const j = (py * L + px) * 4;
          return dados[j + 3] > 110 && Math.abs(dados[j] - dados[k]) + Math.abs(dados[j + 1] - dados[k + 1]) + Math.abs(dados[j + 2] - dados[k + 2]) < 60;
        };
        const w = aceso(x + passo - 1, y) ? passo : 2;
        const h = aceso(x, y + passo - 1) ? passo : 2;
        // cores em poucos baldes: desenhar por cor é o que deixa o quadro barato
        const q = (v: number) => Math.round(v / 24) * 24;
        const chave = `rgb(${q(dados[k])}, ${q(dados[k + 1])}, ${q(dados[k + 2])})`;
        let cor = indiceCor.get(chave);
        if (cor === undefined) { cor = cores.length; cores.push(chave); indiceCor.set(chave, cor); }
        // o caminho em volta do centro do bloco: nasce um pouco para fora do destino e entra num redemoinho curto
        // (entre 0,5 e 1,3 radiano, todas para o mesmo lado): a forma se fecha de fora para dentro, sem riscar a tela
        const a1 = Math.atan2(y - cy, x - cx);
        const r1 = Math.hypot(x - cx, y - cy);
        const giro = 0.5 + Math.random() * 0.8;
        alvos.push({
          x, y, w, h, cor,
          // de cima para baixo, com um pouco de mistura; os dados chegam depois da estrutura da mesma altura
          atraso: limitar((y / A) * 0.45 + Math.random() * 0.1 + depois, 0, 0.6),
          a0: a1 - giro,
          r0: r1 + raio * (0.25 + Math.random() * 0.4),
          giro,
          r1,
        });
      }
    }
  };
  grade(estrutura, 0.3, 3, 0, true);
  grade(texto, 0.7, 2, 0.08, false);
  b.alvos = alvos;
  b.cores = cores;
  b.largura = L;
  b.altura = A;
  // as que assentam vão para uma camada do tamanho do bloco, presa em cima dele na página: ela rola junto
  // sozinha e nunca é redesenhada (cada partícula entra nela uma vez), então o quadro só desenha quem voa
  b.camada?.remove();
  const c = document.createElement('canvas');
  c.className = 'mv-particulas-camada';
  c.setAttribute('aria-hidden', 'true');
  c.width = L;
  c.height = A;
  b.el.after(c);
  const base = (c.offsetParent ?? document.documentElement).getBoundingClientRect();
  const r = b.el.getBoundingClientRect();
  c.style.left = `${r.left - base.left - ((c.offsetParent as HTMLElement | null)?.clientLeft ?? 0)}px`;
  c.style.top = `${r.top - base.top - ((c.offsetParent as HTMLElement | null)?.clientTop ?? 0)}px`;
  b.camada = c;
  b.assentou = new Uint8Array(alvos.length);
}

export function particulas(calmo: boolean) {
  const raiz = document.documentElement;
  const blocos: Bloco[] = [...document.querySelectorAll<HTMLElement>('.inicio [data-particulas]')]
    .filter((el) => el.offsetParent)
    .map((el) => { el.classList.remove('mv-feito'); return el; }) // começa sempre do zero (o React monta duas vezes em desenvolvimento)
    .map((el) => ({ el, alvos: null, cores: [], progresso: 0, modo: 'rolagem', inicioTempo: 0, s0: 0, feito: false, saindo: 0, camada: null, assentou: null, largura: 0, altura: 0 }));
  const SAIDA = 450;
  document.querySelectorAll('.inicio .mv-particulas-camada').forEach((c) => c.remove());
  const terminar = (b: Bloco) => { b.feito = true; b.el.classList.add('mv-feito'); };
  /** O bloco de verdade aparece por cima das partículas assentadas, que somem no mesmo tempo. */
  const revelar = (b: Bloco, agora: number) => {
    b.saindo = agora;
    b.feito = true;
    b.el.classList.add('mv-feito');
    b.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: SAIDA, easing: 'ease-out' });
    const camada = b.camada;
    b.camada = null;
    camada?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: SAIDA * 0.6, easing: 'ease-in', fill: 'forwards' }).finished.then(() => camada.remove(), () => camada.remove());
  };
  if (calmo || !blocos.length) {
    blocos.forEach(terminar);
    return { rever: () => {}, parar: () => {} };
  }

  const tela = document.createElement('canvas');
  tela.className = 'mv-particulas-tela';
  tela.setAttribute('aria-hidden', 'true');
  document.querySelector('.inicio')!.append(tela);
  const ctx = tela.getContext('2d')!;
  let dpr = 1;
  const medir = () => {
    dpr = 1; // pontinhos quadrados não pedem alta densidade: 4x menos pixels num celular 2x
    tela.width = Math.round(innerWidth * dpr);
    tela.height = Math.round(innerHeight * dpr);
    // no celular a barra do navegador muda a altura: o canvas acompanha a janela de verdade, não o 100vh
    tela.style.width = `${innerWidth}px`;
    tela.style.height = `${innerHeight}px`;
  };
  medir();

  const agora0 = performance.now();
  /**
   * Como cada bloco se monta, decidido ao abrir (e no "rever"):
   *  - já está na metade de cima da tela (o topo, no computador): sozinho, depois da entrada do topo;
   *  - só espia lá embaixo, ou está mais para baixo (o topo e o contato, no celular): espera o dedo. Começa vazio
   *    e se monta conforme a pessoa desce, até o bloco chegar a 30% da altura da tela;
   *  - ficou para trás (a página abriu rolada além dele): já pronto.
   */
  /** A rolagem em que o bloco termina: quando ele chega a 30% da tela, ou no fim da página, o que vier antes. */
  const fimDe = (b: Bloco) => Math.min(b.el.getBoundingClientRect().top + scrollY - innerHeight * 0.3, document.documentElement.scrollHeight - innerHeight - 2);
  const decidir = (b: Bloco, inicioTempo: number) => {
    const r = b.el.getBoundingClientRect();
    const fim = fimDe(b);
    b.s0 = Math.max(scrollY, r.top + scrollY - innerHeight);
    if (r.bottom <= 0) b.modo = 'pronto';
    else if (r.top < innerHeight * 0.5 || fim - b.s0 < 120) { b.modo = 'tempo'; b.inicioTempo = inicioTempo; }
    else b.modo = 'rolagem';
  };
  // depois da entrada do topo (que termina ~1,1 s depois de abrir): a amostra pega o bloco já no lugar
  blocos.forEach((b) => decidir(b, Math.max(agora0 + 200, 1150)));
  blocos.forEach((b) => { if (b.modo === 'pronto') terminar(b); });

  const progressoDe = (b: Bloco, agora: number) => {
    if (b.modo === 'tempo') return limitar((agora - b.inicioTempo) / DURACAO_TEMPO);
    return limitar((scrollY - b.s0) / Math.max(1, fimDe(b) - b.s0));
  };

  let quadro = 0;
  let fontes = false;
  document.fonts?.ready.then(() => { fontes = true; pedir(); });
  const pedir = () => { if (!quadro) quadro = requestAnimationFrame(passo); };

  const passo = (agora: number) => {
    quadro = 0;
    if (!fontes) return;
    ctx.clearRect(0, 0, tela.width, tela.height);
    let vivos = 0;
    let sozinho = false; // algo que anda sem a rolagem (a montagem por tempo)
    for (const b of blocos) {
      if (b.feito) continue;
      const r = b.el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) { if (b.modo === 'tempo') { vivos++; sozinho = true; } continue; }
      const p = progressoDe(b, agora);
      if (p <= 0 && b.modo === 'rolagem') continue;
      if (!b.alvos) amostrar(b);
      b.progresso = Math.max(b.progresso, p); // pronto fica pronto: nunca desmonta
      vivos++;
      if (b.modo === 'tempo') sozinho = true;
      desenharBloco(b, r); // inclui as que assentam neste quadro
      if (b.progresso >= 1) revelar(b, agora);
    }
    tela.classList.toggle('ativa', vivos > 0);
    // quadro a quadro só enquanto algo anda sozinho; o que segue a rolagem só se mexe quando o dedo mexe
    if (sozinho) pedir();
  };

  const desenharBloco = (b: Bloco, r: DOMRect) => {
    const alvos = b.alvos!;
    const camada = b.camada!.getContext('2d')!;
    const cx = r.left + b.largura / 2;
    const cy = r.top + b.altura / 2;
    const P = b.progresso;
    // quem acabou de assentar entra na camada (uma vez só); quem voa é desenhado neste quadro
    ctx.beginPath();
    let voando = 0;
    for (let i = 0; i < alvos.length; i++) {
      const a = alvos[i];
      if (b.assentou![i]) continue;
      const local = limitar((P - a.atraso) / 0.4);
      if (local >= 1) {
        b.assentou![i] = 1;
        camada.fillStyle = b.cores[a.cor];
        camada.fillRect(a.x, a.y, a.w, a.h);
        continue;
      }
      // quem ainda não saiu não aparece: a construção mostra só o que está chegando
      if (local <= 0) continue;
      // em voo: um rastro curto, do ponto de agora até onde ela estava um instante antes (como na forja)
      const e = suave(local);
      const e0 = suave(Math.max(0, local - 0.045));
      const ang = a.a0 + a.giro * e;
      const ang0 = a.a0 + a.giro * e0;
      const rad = a.r0 + (a.r1 - a.r0) * e;
      const rad0 = a.r0 + (a.r1 - a.r0) * e0;
      ctx.moveTo(cx + Math.cos(ang0) * rad0, cy + Math.sin(ang0) * rad0);
      ctx.lineTo(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad);
      voando++;
    }
    if (voando) {
      ctx.globalAlpha = 0.6 + 0.4 * P;
      ctx.strokeStyle = VERDE;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  };

  // a amostra custa (desenhar o bloco e ler os pixels): é feita antes, com o navegador livre, quando o bloco
  // chega a uma tela de distância; assim o quadro da rolagem só desenha
  const ocioso = (f: () => void) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(f, { timeout: 600 }) : setTimeout(f, 60));
  const perto = new IntersectionObserver((es) => {
    for (const e of es) {
      if (!e.isIntersecting) continue;
      perto.unobserve(e.target);
      const b = blocos.find((x) => x.el === e.target);
      if (!b) continue;
      const preparar = () => { if (!fontes) { setTimeout(preparar, 200); return; } if (!b.alvos && !b.feito) amostrar(b); };
      ocioso(preparar);
    }
  }, { rootMargin: '0px 0px 100% 0px' });
  blocos.forEach((b) => { if (b.modo === 'rolagem') perto.observe(b.el); });

  addEventListener('scroll', pedir, { passive: true });
  const aoRedimensionar = () => {
    medir();
    // o desenho muda com a largura: amostra de novo o que ainda não terminou
    blocos.forEach((b) => { if (!b.feito) b.alvos = null; });
    pedir();
  };
  addEventListener('resize', aoRedimensionar);
  pedir();
  raiz.classList.add('mv-particulas-vivo');

  return {
    rever: () => {
      blocos.forEach((b) => {
        b.feito = false; b.saindo = 0; b.progresso = 0; b.alvos = null; b.el.classList.remove('mv-feito');
        b.camada?.remove(); b.camada = null;
        decidir(b, performance.now() + 150);
        if (b.modo === 'pronto') terminar(b);
      });
      pedir();
    },
    parar: () => {
      cancelAnimationFrame(quadro);
      perto.disconnect();
      removeEventListener('scroll', pedir);
      removeEventListener('resize', aoRedimensionar);
      tela.remove();
      blocos.forEach((b) => b.camada?.remove());
    },
  };
}
