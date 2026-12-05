/**
 * PARTÍCULAS (ensaio): as partículas CONSTROEM o card, grão por grão. A física é a da forja do Orquestrador
 * (src/scenes/realm-architecture/metropolis/forge.ts), num WebGL mínimo:
 *  - CAOS: nascem num halo em volta do bloco, levadas por um campo de redemoinhos (o rotacional de um
 *    potencial que muda com o tempo: o fluxo gira sem aglomerar nem abrir buracos);
 *  - FORJA: cada uma é chamada na sua vez (de cima para baixo; o papel antes da tinta) e puxada por uma mola
 *    amortecida até um ponto real do card. O caminho sai da física, não de uma curva pronta;
 *  - RASTRO: cada uma é um traço da posição até onde a velocidade a levou um instante antes, forte na ponta e
 *    sumindo na cauda (a transparência é interpolada entre os vértices, de graça).
 *
 * O CARD É FEITO DELAS: o bloco é pintado numa textura (fundos, bordas, cantos chanfrados, cada letra no lugar
 * que o navegador deu a ela) e uma máscara começa vazia. Cada partícula que pousa carimba a máscara (um
 * ladrilho no fundo, um grão nas letras), com um brilho verde que se apaga: o card aparece exatamente onde
 * as partículas chegam e só ali. Quando todas pousaram, a máscara fecha os últimos poros, o bloco de verdade
 * aparece por baixo e a textura sai (as duas coincidem: a troca não se vê).
 *
 * Quando monta: um bloco que já está na metade de cima da tela ao abrir (o topo, no computador) começa
 * sozinho; os outros começam quando aparecem (35% à vista). A rolagem só dispara: depois de começar, a
 * montagem segue até o fim no próprio tempo (~2,4 s), sem travar se o dedo parar.
 * Sem WebGL ou com movimento reduzido: nada disso; os blocos aparecem prontos.
 */

interface Bloco {
  el: HTMLElement;
  estado: 'espera' | 'montando' | 'feito';
  inicio: number;
  antes: number;
  amostrado: boolean;
  n: number;
  L: number;
  A: number;
  /** Tudo em px de CSS, nas coordenadas do bloco: o bloco pode rolar no meio da montagem. */
  x: Float32Array;
  y: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  tx: Float32Array;
  ty: Float32Array;
  /** O que cada uma revela ao pousar: raio do grão (letra) ou, negativo, o lado do ladrilho (fundo). */
  raio: Float32Array;
  /** O centro do carimbo (no ladrilho, o meio da célula; a partícula pousa num ponto qualquer dela). */
  cx: Float32Array;
  cy: Float32Array;
  /** Quando cada uma é chamada e quando pousou (s desde o início; -1 = ainda voando). */
  vez: Float32Array;
  pousou: Float32Array;
  /** As que pousaram neste quadro: vão para a máscara. */
  novos: number[];
  voando: number;
  /** Quando a última pousou (s), para fechar a máscara e trocar pelo bloco de verdade. */
  fim: number;
  gpu: { cartao: WebGLTexture; mascara: WebGLTexture; quadro: WebGLFramebuffer } | null;
}

/** No celular, menos: o quadro tem de caber no orçamento de um aparelho médio. */
const maxParticulas = () => (innerWidth < 700 ? 1500 : 3600);
/** Em quanto tempo as chamadas descem do alto ao pé do bloco. */
const DESCIDA = 1.1;
/** Fechar os últimos poros e trocar a textura pelo bloco de verdade (s). */
const FECHAR = 0.18;
const TROCAR = 0.3;
/** Quanto dura o brilho verde de quem acabou de pousar (s). */
const BRILHO = 0.35;

/** Converte o font-stretch computado (68%) na palavra que o canvas entende. */
function larguraFonte(stretch: string) {
  const p = parseFloat(stretch) || 100;
  return p <= 56 ? 'ultra-condensed' : p <= 69 ? 'extra-condensed' : p <= 81 ? 'condensed' : p <= 94 ? 'semi-condensed' : 'normal';
}

const transparente = (cor: string) => !cor || cor === 'transparent' || /rgba\(.*,\s*0\)$/.test(cor);

/** Um ponto de um clip-path: "14px", "100%", "calc(100% - 14px)". */
function medida(v: string, total: number) {
  const c = /calc\(\s*([\d.]+)%\s*([+-])\s*([\d.]+)px\s*\)/.exec(v);
  if (c) return (parseFloat(c[1]) / 100) * total + (c[2] === '-' ? -1 : 1) * parseFloat(c[3]);
  if (v.endsWith('%')) return (parseFloat(v) / 100) * total;
  return parseFloat(v) || 0;
}
/** O polígono de um clip-path computado, em px do próprio elemento (null se não for polígono). */
function poligono(clip: string, w: number, h: number) {
  const m = /^polygon\((.*)\)$/.exec(clip.trim());
  if (!m) return null;
  // separa os pares pelas vírgulas de fora dos parênteses
  const pares: string[] = [];
  let fundo = 0;
  let atual = '';
  for (const ch of m[1]) {
    if (ch === '(') fundo++;
    if (ch === ')') fundo--;
    if (ch === ',' && fundo === 0) { pares.push(atual); atual = ''; } else atual += ch;
  }
  pares.push(atual);
  return pares.map((p) => {
    const partes = p.trim().match(/calc\([^)]*\)|[^\s]+/g) ?? ['0', '0'];
    return [medida(partes[0], w), medida(partes[1] ?? '0', h)] as const;
  });
}

type Linear = [number, number, number, number];
type Recorte = { w: number; h: number; cx: number; cy: number; giro: Linear; pol: (readonly [number, number])[] };

/**
 * Pinta o bloco num canvas, em `escala` px por px de CSS, na ordem do documento (o que vem depois cobre o que
 * veio antes, como na página). Cada elemento é pintado no seu próprio sistema (posição, giro e escala que o
 * CSS deu a ele), então o canhoto de cabeça para baixo e a etiqueta que balança saem certos; cantos
 * chanfrados (clip-path) recortam o elemento e tudo dentro dele; a opacidade se acumula.
 */
function pintar(el: HTMLElement, escala: number) {
  const r = el.getBoundingClientRect();
  const L = Math.ceil(r.width);
  const A = Math.ceil(r.height);
  const tela = document.createElement('canvas');
  tela.width = Math.ceil(L * escala);
  tela.height = Math.ceil(A * escala);
  const ctx = tela.getContext('2d')!;
  // o mapa das letras, na escala 1: diz à amostra o que é dado (letra) e o que é fundo
  const mapaTela = document.createElement('canvas');
  mapaTela.width = L;
  mapaTela.height = A;
  const mapa = mapaTela.getContext('2d', { willReadFrequently: true })!;
  const faixa = document.createRange();
  const vezes = (m: Linear, n: Linear): Linear => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3]];
  /** Põe o canvas no sistema de um elemento: origem no canto de cima, à esquerda, já girado. */
  const sistema = (g: Linear, cx: number, cy: number, w: number, h: number) => {
    const [a, b, c, d] = g;
    ctx.setTransform(escala * a, escala * b, escala * c, escala * d, escala * (cx - (a * w + c * h) / 2), escala * (cy - (b * w + d * h) / 2));
  };
  /** Os recortes dos ancestrais valem para os descendentes: são refeitos antes de pintar cada um. */
  const recortes: Recorte[] = [];
  const recortar = (k: Recorte) => {
    sistema(k.giro, k.cx, k.cy, k.w, k.h);
    ctx.beginPath();
    k.pol.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.closePath();
    ctx.clip();
  };

  /** Cada letra no lugar exato que o navegador deu a ela, girada como o elemento. */
  const letras = (no: Text, s: CSSStyleDeclaration, giro: Linear, alfa: number) => {
    const texto = no.textContent ?? '';
    if (!texto.trim()) return;
    ctx.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    for (const c of [ctx, mapa]) {
      c.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      if ('fontStretch' in c) (c as CanvasRenderingContext2D & { fontStretch: string }).fontStretch = larguraFonte(s.fontStretch);
      if ('letterSpacing' in c) (c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '0px';
      c.textBaseline = 'middle';
      c.textAlign = 'left';
    }
    ctx.fillStyle = s.color;
    ctx.globalAlpha = alfa;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    const maiuscula = s.textTransform === 'uppercase';
    const deitado = Math.abs(giro[1]) > Math.abs(giro[0]);
    const [a, b, c, d] = giro;
    for (let i = 0; i < texto.length; i++) {
      const ch = texto[i];
      if (/\s/.test(ch)) continue;
      faixa.setStart(no, i);
      faixa.setEnd(no, i + 1);
      const q = faixa.getBoundingClientRect();
      if (!q.width) continue;
      const lw = deitado ? q.height : q.width; // a largura da letra no sistema do elemento
      const qx = q.left - r.left + q.width / 2;
      const qy = q.top - r.top + q.height / 2;
      const letra = maiuscula ? ch.toUpperCase() : ch;
      ctx.setTransform(escala * a, escala * b, escala * c, escala * d, escala * qx, escala * qy);
      ctx.fillText(letra, -lw / 2, 0);
      mapa.setTransform(a, b, c, d, qx, qy);
      mapa.fillText(letra, -lw / 2, 0);
    }
  };

  const andar = (e: Element, giroPai: Linear, alfaPai: number) => {
    const s = getComputedStyle(e);
    if (s.display === 'none') return;
    const tf = s.transform && s.transform !== 'none' ? new DOMMatrix(s.transform) : null;
    const giro: Linear = tf ? vezes(giroPai, [tf.a, tf.b, tf.c, tf.d]) : giroPai;
    const alfa = alfaPai * (parseFloat(s.opacity) || 0);
    if (alfa <= 0.01) return;
    const caixa = e.getBoundingClientRect();
    const w = (e as HTMLElement).offsetWidth ?? caixa.width;
    const h = (e as HTMLElement).offsetHeight ?? caixa.height;
    const cx = caixa.left - r.left + caixa.width / 2;
    const cy = caixa.top - r.top + caixa.height / 2;
    const pol = s.clipPath !== 'none' ? poligono(s.clipPath, w, h) : null;
    const meu: Recorte | null = pol ? { w, h, cx, cy, giro, pol } : null;
    ctx.save();
    if (meu) { recortes.push(meu); recortar(meu); }
    if (s.visibility !== 'hidden' && w && h) {
      sistema(giro, cx, cy, w, h);
      ctx.globalAlpha = alfa;
      const br = s.borderTopLeftRadius;
      const raio = br.endsWith('%') ? (parseFloat(br) / 100) * Math.min(w, h) : Math.min(parseFloat(br) || 0, w / 2, h / 2);
      const contorno = (m: number) => { ctx.beginPath(); if (raio) ctx.roundRect(m, m, w - 2 * m, h - 2 * m, Math.max(0, raio - m)); else ctx.rect(m, m, w - 2 * m, h - 2 * m); };
      if (!transparente(s.backgroundColor)) {
        ctx.fillStyle = s.backgroundColor;
        contorno(0);
        ctx.fill();
        // o que este fundo cobre não é mais dado: as letras de baixo (o "Folha 01" atrás da etiqueta) saem do mapa
        const [a, b, c, d] = giro;
        mapa.setTransform(a, b, c, d, cx - (a * w + c * h) / 2, cy - (b * w + d * h) / 2);
        mapa.globalCompositeOperation = 'destination-out';
        mapa.fillRect(0, 0, w, h);
        mapa.globalCompositeOperation = 'source-over';
      }
      const lados: [string, string, number, number, number, number][] = [
        [s.borderTopWidth, s.borderTopColor, 0, 0, w, parseFloat(s.borderTopWidth)],
        [s.borderBottomWidth, s.borderBottomColor, 0, h - parseFloat(s.borderBottomWidth), w, parseFloat(s.borderBottomWidth)],
        [s.borderLeftWidth, s.borderLeftColor, 0, 0, parseFloat(s.borderLeftWidth), h],
        [s.borderRightWidth, s.borderRightColor, w - parseFloat(s.borderRightWidth), 0, parseFloat(s.borderRightWidth), h],
      ];
      for (const [lw, cor, lx, ly, lww, lh] of lados) {
        if (!parseFloat(lw) || transparente(cor)) continue;
        ctx.fillStyle = cor;
        ctx.fillRect(lx, ly, lww, lh);
      }
      // bordas feitas com box-shadow inset (a da folha; o anel escuro em volta da luz do furo)
      for (const sombra of s.boxShadow.matchAll(/(rgba?\([^)]*\))\s+0px\s+0px\s+0px\s+([\d.]+)px\s+inset/g)) {
        const lw = parseFloat(sombra[2]);
        ctx.strokeStyle = sombra[1];
        ctx.lineWidth = lw;
        contorno(lw / 2);
        ctx.stroke();
      }
    }
    for (const filho of e.childNodes) {
      if (filho.nodeType === Node.ELEMENT_NODE) {
        // cada filho começa do zero, com os recortes de todos os ancestrais
        ctx.restore();
        ctx.save();
        recortes.forEach(recortar);
        andar(filho as Element, giro, alfa);
      } else if (filho.nodeType === Node.TEXT_NODE && s.visibility !== 'hidden') {
        letras(filho as Text, s, giro, alfa);
      }
    }
    ctx.restore();
    if (meu) recortes.pop();
  };

  // o giro de quem está em volta do bloco também vale para ele (uma etiqueta pendurada que balança)
  let giro: Linear = [1, 0, 0, 1];
  for (let pai = el.parentElement; pai && pai !== document.body; pai = pai.parentElement) {
    const t = getComputedStyle(pai).transform;
    if (t && t !== 'none') { const m = new DOMMatrix(t); giro = vezes([m.a, m.b, m.c, m.d], giro); }
  }
  andar(el, giro, 1);
  return { tela, mapa, L, A };
}

/**
 * Os destinos saem da própria pintura: o FUNDO (papel, bordas, a etiqueta preta; chamado primeiro) e as
 * LETRAS (chamadas logo depois, por cima). Uma célula só recebe partícula se tiver pixel do tipo certo:
 * fios de 1 px não se perdem entre as células.
 */
function amostrar(b: Bloco, pincel: Pincel) {
  const escala = Math.min(2, devicePixelRatio || 1);
  const { tela, mapa, L, A } = pintar(b.el, escala);
  // a amostra é lida na escala 1 (uma cópia reduzida)
  const um = document.createElement('canvas');
  um.width = L;
  um.height = A;
  const c1 = um.getContext('2d', { willReadFrequently: true })!;
  c1.drawImage(tela, 0, 0, L, A);
  const dados = c1.getImageData(0, 0, L, A).data;
  const letras = mapa.getImageData(0, 0, L, A).data;
  const tipo = new Uint8Array(L * A); // 0 nada, 1 papel (fundo claro), 2 letra, 3 fundo escuro (bordas, a etiqueta preta)
  let papel = 0;
  let letra = 0;
  let escuro = 0;
  for (let k = 0, j = 0; j < tipo.length; k += 4, j++) {
    if (letras[k + 3] > 60) { tipo[j] = 2; letra++; } else if (dados[k + 3] > 90) {
      if (dados[k] > 225 && dados[k + 1] > 225 && dados[k + 2] > 225) { tipo[j] = 1; papel++; } else { tipo[j] = 3; escuro++; }
    }
  }
  const max = maxParticulas();
  const xs: number[] = [];
  const ys: number[] = [];
  const cxs: number[] = [];
  const cys: number[] = [];
  const raios: number[] = [];
  const vezes: number[] = [];
  /**
   * FUNDO em ladrilhos: cada partícula vai para o meio de uma célula e revela a célula inteira (um quadrado
   * sem fresta com o vizinho): a forma do card se monta peça por peça, fios de 1 px inclusive.
   * LETRAS em grãos: cada partícula vai para um pixel de letra da sua célula fina e revela um grão redondo.
   */
  const grade = (qual: number, passo: number, depois: number, ladrilho: boolean) => {
    for (let y0 = 0; y0 < A; y0 += passo) {
      for (let x0 = 0; x0 < L; x0 += passo) {
        const w = Math.min(passo, L - x0);
        const h = Math.min(passo, A - y0);
        const total = w * h;
        const ini = Math.floor(Math.random() * total); // procura a partir de um ponto sorteado da célula
        for (let t = 0; t < total; t++) {
          const m = (ini + t) % total;
          const px = x0 + (m % w);
          const py = y0 + Math.floor(m / w);
          if (tipo[py * L + px] !== qual) continue;
          xs.push(px + 0.5);
          ys.push(py + 0.5);
          cxs.push(ladrilho ? x0 + passo / 2 : px + 0.5);
          cys.push(ladrilho ? y0 + passo / 2 : py + 0.5);
          raios.push(ladrilho ? -(passo + 0.5) : passo * 0.9); // negativo: ladrilho quadrado com esse lado
          vezes.push((py / A) * DESCIDA + Math.random() * 0.14 + depois);
          break;
        }
      }
    }
  };
  // o papel quase some no fundo claro: peças largas e poucas; o escuro, que se vê, em peças menores
  grade(1, Math.max(10, Math.ceil(Math.sqrt(papel / (max * 0.1)))), 0, true);
  grade(3, Math.max(4, Math.ceil(Math.sqrt(escuro / (max * 0.3)))), 0.05, true);
  grade(2, Math.max(2, Math.ceil(Math.sqrt(letra / (max * 0.6)))), 0.15, false);

  const n = xs.length;
  pincel.soltar(b);
  Object.assign(b, {
    n, L, A,
    x: new Float32Array(n), y: new Float32Array(n), vx: new Float32Array(n), vy: new Float32Array(n),
    tx: Float32Array.from(xs), ty: Float32Array.from(ys), cx: Float32Array.from(cxs), cy: Float32Array.from(cys), raio: Float32Array.from(raios), vez: Float32Array.from(vezes),
    pousou: new Float32Array(n).fill(-1), novos: [], voando: n, fim: n ? -1 : 0,
  });
  // nascem num halo em volta do bloco, já girando para o mesmo lado (o redemoinho que vai se fechar nele)
  const raio = Math.hypot(L, A) / 2;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = raio * (0.5 + Math.random() * 0.45);
    b.x[i] = L / 2 + Math.cos(a) * d;
    b.y[i] = A / 2 + Math.sin(a) * d;
    const giro = 30 + Math.random() * 40;
    b.vx[i] = -Math.sin(a) * giro;
    b.vy[i] = Math.cos(a) * giro;
  }
  b.gpu = pincel.preparar(tela, L, A);
  b.amostrado = true;
}

/** O campo de redemoinhos: o rotacional de ψ(x, y, t), uma soma de senos (barata e com derivada exata). */
const K1 = 0.011;
const K2 = 0.014;
const K3 = 0.008;
function fluxo(x: number, y: number, t: number, saida: { x: number; y: number }) {
  const a = x * K1 + t * 0.6;
  const c = y * K2 - t * 0.45;
  const e = (x * 0.7 - y) * K3 + t * 0.9;
  const ce = Math.cos(e);
  const dx = K1 * Math.cos(a) * Math.cos(c) + 0.6 * 0.7 * K3 * ce;
  const dy = -K2 * Math.sin(a) * Math.sin(c) - 0.6 * K3 * ce;
  saida.x = (dy / K2) * 70;
  saida.y = (-dx / K1) * 70;
}

type Pincel = NonNullable<ReturnType<typeof criarPincel>>;

/**
 * O bloco (ou quem está em volta dele) ainda está entrando? A entrada do topo começa transparente e sobe:
 * pintado no meio dela, o card sairia meio transparente e torto. Só conta animação que termina (o balanço
 * infinito não).
 */
function entrando(el: HTMLElement) {
  return document.getAnimations().some((a) => {
    const alvo = (a.effect as KeyframeEffect | null)?.target;
    if (!alvo || !(alvo === el || alvo.contains(el)) || a.playState !== 'running') return false;
    return Number.isFinite(Number(a.effect!.getComputedTiming().endTime));
  });
}

/**
 * O desenho na GPU: três programas pequenos.
 *  - TRAÇOS: as partículas (dois triângulos cada, transparência da ponta à cauda) e o brilho de quem pousou;
 *  - MÁSCARA: cada partícula que pousa carimba um círculo macio numa textura do tamanho do bloco (acumula);
 *  - CARTÃO: a pintura do bloco, mostrada só onde a máscara já foi carimbada.
 */
function criarPincel(tela: HTMLCanvasElement) {
  const gl = tela.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) return null;
  const programa = (vs: string, fs: string) => {
    const p = gl.createProgram()!;
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const sh = gl.createShader(tipo)!;
      gl.shaderSource(sh, fonte);
      gl.compileShader(sh);
      gl.attachShader(p, sh);
    }
    gl.linkProgram(p);
    return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
  };
  const tracos = programa(`
    attribute vec2 p; attribute float a; uniform vec2 res; varying float va;
    void main() { va = a; vec2 c = p / res * 2.0 - 1.0; gl_Position = vec4(c.x, -c.y, 0.0, 1.0); }`, `
    precision mediump float; varying float va;
    void main() { gl_FragColor = vec4(vec3(31.0, 163.0, 92.0) / 255.0 * va, va); }`);
  const mascara = programa(`
    attribute vec2 p; attribute float r; uniform vec2 tam; uniform float esc; varying float quadrado;
    void main() {
      vec2 c = p / tam * 2.0 - 1.0; gl_Position = vec4(c, 0.0, 1.0);
      quadrado = r < 0.0 ? 1.0 : 0.0;
      gl_PointSize = (r < 0.0 ? -r : r * 2.0) * esc;
    }`, `
    precision mediump float; varying float quadrado;
    void main() {
      float d = length(gl_PointCoord - 0.5) * 2.0;
      gl_FragColor = vec4(quadrado > 0.5 ? 1.0 : 1.0 - smoothstep(0.6, 1.0, d));
    }`);
  const cartao = programa(`
    attribute vec2 p; attribute vec2 uv; uniform vec2 res; varying vec2 vuv;
    void main() { vuv = uv; vec2 c = p / res * 2.0 - 1.0; gl_Position = vec4(c.x, -c.y, 0.0, 1.0); }`, `
    precision mediump float; varying vec2 vuv; uniform sampler2D cartao; uniform sampler2D mascara; uniform float cheio; uniform float alfa;
    void main() { float m = clamp(texture2D(mascara, vuv).a + cheio, 0.0, 1.0); gl_FragColor = texture2D(cartao, vuv) * m * alfa; }`);
  if (!tracos || !mascara || !cartao) return null;
  const limitePonto = (gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE) as Float32Array)[1] || 64;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.enable(gl.BLEND);
  const uni = (p: WebGLProgram, nome: string) => gl.getUniformLocation(p, nome);
  const atributos = (p: WebGLProgram, lista: [string, number][]) => {
    for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i);
    const passo = lista.reduce((s, [, k]) => s + k, 0) * 4;
    let desloc = 0;
    for (const [nome, k] of lista) {
      const l = gl.getAttribLocation(p, nome);
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, k, gl.FLOAT, false, passo, desloc);
      desloc += k * 4;
    }
  };
  const textura = () => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };

  let dados = new Float32Array(0);
  let n = 0;
  const caber = (floats: number) => { if (dados.length < floats) dados = new Float32Array(Math.ceil(floats * 1.25)); n = 0; };
  const v = (x: number, y: number, a: number) => { dados[n++] = x; dados[n++] = y; dados[n++] = a; };
  const quad = new Float32Array(24);
  let escalaTela = 1;

  return {
    escala(e: number) { escalaTela = e; },
    /** A pintura do bloco vira textura, e a máscara dele nasce vazia. */
    preparar(pintura: HTMLCanvasElement, L: number, A: number) {
      const cartaoTex = textura();
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pintura);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      const mascaraTex = textura();
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, Math.ceil(L * escalaTela), Math.ceil(A * escalaTela), 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      const quadro = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, quadro);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mascaraTex, 0);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { cartao: cartaoTex, mascara: mascaraTex, quadro };
    },
    soltar(b: Bloco) {
      if (!b.gpu) return;
      gl.deleteTexture(b.gpu.cartao);
      gl.deleteTexture(b.gpu.mascara);
      gl.deleteFramebuffer(b.gpu.quadro);
      b.gpu = null;
    },
    limpar() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, tela.width, tela.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
    /** Carimba na máscara do bloco quem acabou de pousar. */
    carimbar(b: Bloco) {
      if (!b.gpu || !b.novos.length) return;
      caber(b.novos.length * 3);
      const teto = limitePonto / escalaTela;
      for (const i of b.novos) { const r = b.raio[i]; v(b.cx[i], b.cy[i], r < 0 ? Math.max(r, -teto) : Math.min(r, teto / 2)); }
      b.novos.length = 0;
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.gpu.quadro);
      gl.viewport(0, 0, Math.ceil(b.L * escalaTela), Math.ceil(b.A * escalaTela));
      gl.useProgram(mascara);
      gl.uniform2f(uni(mascara, 'tam'), b.L, b.A);
      gl.uniform1f(uni(mascara, 'esc'), escalaTela);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.bufferData(gl.ARRAY_BUFFER, dados.subarray(0, n), gl.STREAM_DRAW);
      atributos(mascara, [['p', 2], ['r', 1]]);
      gl.drawArrays(gl.POINTS, 0, n / 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, tela.width, tela.height);
    },
    /** O card, só onde a máscara já foi carimbada (cheio: fecha os poros no fim; alfa: some na troca). */
    cartao(b: Bloco, ox: number, oy: number, cheio: number, alfa: number) {
      if (!b.gpu) return;
      gl.useProgram(cartao);
      gl.uniform2f(uni(cartao, 'res'), innerWidth, innerHeight);
      gl.uniform1f(uni(cartao, 'cheio'), cheio);
      gl.uniform1f(uni(cartao, 'alfa'), alfa);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, b.gpu.mascara);
      gl.uniform1i(uni(cartao, 'mascara'), 1);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, b.gpu.cartao);
      gl.uniform1i(uni(cartao, 'cartao'), 0);
      const x1 = ox + b.L;
      const y1 = oy + b.A;
      // a máscara foi desenhada com o y do framebuffer (para cima): o v dela coincide com o do cartão
      quad.set([ox, oy, 0, 0, x1, oy, 1, 0, ox, y1, 0, 1, ox, y1, 0, 1, x1, oy, 1, 0, x1, y1, 1, 1]);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STREAM_DRAW);
      atributos(cartao, [['p', 2], ['uv', 2]]);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },
    /** Começa a lista de traços do quadro. */
    tracos(segmentos: number) { caber(segmentos * 18); },
    /** Um traço da ponta (hx, hy) até a cauda (tx, ty), com meia largura `w` e a transparência de cada ponta. */
    traco(hx: number, hy: number, tx: number, ty: number, w: number, ah: number, at: number) {
      let dx = hx - tx;
      let dy = hy - ty;
      let d = Math.hypot(dx, dy);
      if (d < 0.8) { dx = 0.8; dy = 0; d = 0.8; tx = hx - 0.8; ty = hy; } // parada: vira um ponto
      const nx = (-dy / d) * w;
      const ny = (dx / d) * w;
      v(hx + nx, hy + ny, ah); v(hx - nx, hy - ny, ah); v(tx + nx, ty + ny, at);
      v(tx + nx, ty + ny, at); v(hx - nx, hy - ny, ah); v(tx - nx, ty - ny, at);
    },
    desenharTracos() {
      if (!n) return;
      gl.useProgram(tracos);
      gl.uniform2f(uni(tracos, 'res'), innerWidth, innerHeight);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bufferData(gl.ARRAY_BUFFER, dados.subarray(0, n), gl.STREAM_DRAW);
      atributos(tracos, [['p', 2], ['a', 1]]);
      gl.drawArrays(gl.TRIANGLES, 0, n / 3);
    },
  };
}

export function particulas(calmo: boolean) {
  const blocos: Bloco[] = [...document.querySelectorAll<HTMLElement>('.inicio [data-particulas]')]
    .filter((el) => el.offsetParent)
    .map((el) => { el.classList.remove('mv-feito'); return el; }) // começa do zero (o React monta duas vezes em desenvolvimento)
    .map((el) => ({ el, estado: 'espera', inicio: 0, antes: 0, amostrado: false, n: 0, L: 0, A: 0, novos: [], voando: 0, fim: -1, gpu: null }) as unknown as Bloco);
  const mostrar = (b: Bloco) => b.el.classList.add('mv-feito');
  const desistir = () => {
    blocos.forEach((b) => { b.estado = 'feito'; mostrar(b); });
    return { rever: () => {}, parar: () => {} };
  };
  if (calmo || !blocos.length) return desistir();

  const tela = document.createElement('canvas');
  tela.className = 'mv-particulas-tela';
  tela.setAttribute('aria-hidden', 'true');
  document.querySelector('.inicio')!.append(tela);
  const pincel = criarPincel(tela);
  if (!pincel) { tela.remove(); return desistir(); }
  const terminar = (b: Bloco) => {
    b.estado = 'feito';
    mostrar(b);
    pincel.soltar(b);
  };
  const medir = () => {
    // nítido como o resto da página (traço fino e letra do card em tela retina), mas no máximo 2x
    const dpr = Math.min(2, devicePixelRatio || 1);
    pincel.escala(dpr);
    tela.width = Math.round(innerWidth * dpr);
    tela.height = Math.round(innerHeight * dpr);
    // no celular a barra do navegador muda a altura: o canvas acompanha a janela de verdade, não o 100vh
    tela.style.width = `${innerWidth}px`;
    tela.style.height = `${innerHeight}px`;
  };
  medir();

  let fontes = false;
  let quadro = 0;
  const pedir = () => { if (!quadro) quadro = requestAnimationFrame(passo); };
  const comecar = (b: Bloco) => {
    if (b.estado !== 'espera') return;
    b.estado = 'montando';
    b.antes = 0;
    pedir();
  };

  const vista = new IntersectionObserver((es) => {
    for (const e of es) {
      // 35% do bloco à vista, ou um terço da tela tomada por ele (um bloco mais alto que a tela nunca chega a 35%)
      if (!e.isIntersecting || (e.intersectionRatio < 0.35 && e.intersectionRect.height < innerHeight / 3)) continue;
      const b = blocos.find((x) => x.el === e.target);
      if (b && fontes) comecar(b);
    }
  }, { threshold: [0, 0.1, 0.2, 0.35] });
  // a pintura e a amostra custam: saem antes, com o navegador livre, quando o bloco chega a uma tela de distância
  const ocioso = (f: () => void) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(f, { timeout: 600 }) : setTimeout(f, 60));
  const perto = new IntersectionObserver((es) => {
    for (const e of es) {
      if (!e.isIntersecting) continue;
      perto.unobserve(e.target);
      const b = blocos.find((x) => x.el === e.target);
      const preparar = () => {
        if (!b || b.amostrado || b.estado !== 'espera') return;
        if (entrando(b.el)) setTimeout(() => ocioso(preparar), 150); else amostrar(b, pincel);
      };
      if (b) ocioso(preparar);
    }
  }, { rootMargin: '0px 0px 100% 0px' });

  // depois das fontes (a pintura precisa delas) e da entrada do topo (que termina ~1,1 s depois de abrir):
  // quem está na metade de cima começa sozinho; quem ficou para trás (página aberta já rolada) aparece pronto;
  // o resto espera aparecer
  void Promise.all([document.fonts?.ready, new Promise((ok) => setTimeout(ok, Math.max(0, 1150 - performance.now())))]).then(() => {
    fontes = true;
    for (const b of blocos) {
      const r = b.el.getBoundingClientRect();
      if (r.bottom <= 0) terminar(b);
      else if (r.top < innerHeight * 0.5) comecar(b);
      else { vista.observe(b.el); perto.observe(b.el); }
    }
  });

  const vel = { x: 0, y: 0 };
  const passo = (agora: number) => {
    quadro = 0;
    // todas as leituras de posição antes de qualquer escrita: nada de layout forçado no meio do quadro
    const rets = blocos.map((b) => (b.estado === 'montando' ? b.el.getBoundingClientRect() : null));
    let total = 0;
    let esperando = false;
    for (const [k, b] of blocos.entries()) {
      if (b.estado !== 'montando') continue;
      const r = rets[k]!;
      // saiu da tela no meio: termina de uma vez (ninguém está vendo)
      if (r.bottom < -100 || r.top > innerHeight + 100) { terminar(b); continue; }
      if (!b.amostrado) {
        // ainda entrando: espera a entrada acabar (o relógio da montagem nem começa)
        if (entrando(b.el)) { esperando = true; continue; }
        amostrar(b, pincel);
      }
      // o relógio da montagem começa no primeiro quadro de verdade (se a página demorou, nada pula)
      if (!b.antes) { b.antes = agora; b.inicio = agora; }
      const dt = Math.min(1 / 30, (agora - b.antes) / 1000);
      b.antes = agora;
      mover(b, (agora - b.inicio) / 1000, dt);
      total += b.n;
    }
    pincel.limpar();
    // primeiro a máscara e o card de cada bloco; por cima, as partículas de todos
    let vivos = 0;
    for (const [k, b] of blocos.entries()) {
      if (b.estado !== 'montando') continue;
      const t = (agora - b.inicio) / 1000;
      pincel.carimbar(b);
      const depois = b.fim < 0 ? -1 : t - b.fim;
      if (depois >= FECHAR) mostrar(b); // o de verdade já está embaixo; a pintura sai por cima dele
      if (depois >= FECHAR + TROCAR) { terminar(b); continue; }
      const cheio = depois < 0 ? 0 : Math.min(1, depois / FECHAR);
      const alfa = depois < FECHAR ? 1 : 1 - (depois - FECHAR) / TROCAR;
      pincel.cartao(b, rets[k]!.left, rets[k]!.top, cheio, alfa);
      vivos++;
    }
    pincel.tracos(total);
    for (const [k, b] of blocos.entries()) {
      if (b.estado === 'montando') desenharParticulas(b, rets[k]!, (agora - b.inicio) / 1000);
    }
    pincel.desenharTracos();
    tela.classList.toggle('ativa', vivos > 0);
    if (vivos > 0 || esperando) pedir();
  };

  /** Um passo da física. */
  const mover = (b: Bloco, t: number, dt: number) => {
    if (!b.voando) return;
    for (let i = 0; i < b.n; i++) {
      if (b.pousou[i] >= 0) continue;
      let x = b.x[i];
      let y = b.y[i];
      let vx = b.vx[i];
      let vy = b.vy[i];
      let ax: number;
      let ay: number;
      const tarde = t - b.vez[i];
      if (tarde < 0) {
        // CAOS: deixa-se levar pelo fluxo
        fluxo(x, y, t, vel);
        ax = (vel.x - vx) * 2.2;
        ay = (vel.y - vy) * 2.2;
      } else {
        // FORJA: mola amortecida até o destino; longe dele, o fluxo ainda curva o caminho
        const dx = b.tx[i] - x;
        const dy = b.ty[i] - y;
        const d2 = dx * dx + dy * dy;
        const k = 16 + tarde * tarde * 50; // mola macia que endurece com o tempo: ninguém fica rodando para sempre
        const c = 1.8 * Math.sqrt(k); // 0,9 do amortecimento crítico: chega deslizando, quase sem balanço
        ax = dx * k - vx * c;
        ay = dy * k - vy * c;
        if (d2 > 25) {
          const longe = d2 > 19600 ? 3 : (Math.sqrt(d2) / 140) * 3;
          fluxo(x, y, t, vel);
          ax += vel.x * longe;
          ay += vel.y * longe;
        }
      }
      vx += ax * dt;
      vy += ay * dt;
      x += vx * dt;
      y += vy * dt;
      if (tarde > 0) {
        const dx = b.tx[i] - x;
        const dy = b.ty[i] - y;
        if ((dx * dx + dy * dy < 1 && vx * vx + vy * vy < 1600) || tarde > 1.6) {
          b.pousou[i] = t;
          b.novos.push(i);
          b.voando--;
          // as últimas 2% não seguram o card: os poros delas se fecham com o resto
          if (b.fim < 0 && b.voando <= b.n * 0.02) b.fim = t;
          x = b.tx[i];
          y = b.ty[i];
          vx = 0;
          vy = 0;
        }
      }
      b.x[i] = x;
      b.y[i] = y;
      b.vx[i] = vx;
      b.vy[i] = vy;
    }
  };

  const desenharParticulas = (b: Bloco, r: DOMRect, t: number) => {
    const entrada = Math.min(1, t / 0.35); // o halo acende ao começar
    for (let i = 0; i < b.n; i++) {
      const x = r.left + b.x[i];
      const y = r.top + b.y[i];
      const p = b.pousou[i];
      if (p >= 0) {
        // acabou de pousar: um brilho verde que se apaga na cor de verdade do que ela formou
        const brilho = 0.9 * (1 - (t - p) / BRILHO);
        if (brilho > 0) pincel.traco(x + 0.9, y, x - 0.9, y, 0.9, brilho, brilho);
        continue;
      }
      // o rastro vem da velocidade: forte na ponta, sumindo na cauda
      pincel.traco(x, y, x - b.vx[i] * 0.04, y - b.vy[i] * 0.04, 0.65, 0.95 * entrada, 0);
    }
  };

  addEventListener('scroll', pedir, { passive: true });
  let larguraAntes = innerWidth;
  const aoRedimensionar = () => {
    medir();
    // no celular a barra de endereço some e volta ao rolar (muda só a altura): isso não mexe no desenho
    if (innerWidth === larguraAntes) return;
    larguraAntes = innerWidth;
    // a forma muda com a largura: o que estava no meio da montagem termina de uma vez; o que espera pinta de novo
    blocos.forEach((b) => {
      if (b.estado === 'montando') terminar(b);
      else if (b.estado === 'espera') { pincel.soltar(b); b.amostrado = false; }
    });
    pedir();
  };
  addEventListener('resize', aoRedimensionar);

  return {
    rever: () => {
      blocos.forEach((b) => {
        pincel.soltar(b);
        b.estado = 'espera';
        b.amostrado = false;
        b.el.classList.remove('mv-feito');
        const r = b.el.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) comecar(b);
        else { vista.unobserve(b.el); vista.observe(b.el); }
      });
    },
    parar: () => {
      cancelAnimationFrame(quadro);
      vista.disconnect();
      perto.disconnect();
      removeEventListener('scroll', pedir);
      removeEventListener('resize', aoRedimensionar);
      blocos.forEach((b) => pincel.soltar(b));
      tela.remove();
    },
  };
}
