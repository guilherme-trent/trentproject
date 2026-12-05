/**
 * PARTÍCULAS (ensaio): os dados do site se constroem molécula por molécula, com a física da forja do
 * Orquestrador levada para um canvas 2D (sem WebGL):
 *  - CAOS: antes de serem chamadas, as partículas flutuam num campo de redemoinhos (o rotacional de um
 *    potencial que muda com o tempo: o fluxo gira sem aglomerar nem abrir buracos);
 *  - FORJA: cada uma é chamada na sua vez (de cima para baixo) e puxada por uma mola amortecida até um ponto
 *    real do bloco (uma letra, uma borda, o fundo da etiqueta). O caminho sai da física, não de uma curva pronta;
 *  - RASTRO: cada partícula é um traço da posição até onde a velocidade a levou um instante antes (fino e
 *    forte na ponta, fraco na cauda), então quem corre risca e quem chega vira um ponto.
 * O bloco de verdade, nítido, aparece acima de uma linha de leitura que desce por ele logo atrás das
 * partículas que pousam: nada de mosaico nem desfoque, o que se vê pronto já é o conteúdo real.
 *
 * Quando monta: um bloco que já está na metade de cima da tela ao abrir (o topo, no computador) começa
 * sozinho, depois da entrada do topo; os outros começam quando aparecem (35% à vista). A rolagem só dispara:
 * depois de começar, a montagem segue até o fim no próprio tempo (~2,4 s), sem travar se o dedo parar.
 * Movimento reduzido: nada disso; os blocos aparecem prontos.
 */

interface Bloco {
  el: HTMLElement;
  estado: 'espera' | 'montando' | 'feito';
  /** Quando começou a montar (ms) e o horário do quadro anterior. */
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
  /** Quando cada uma é chamada (s desde o início) e se já pousou. */
  vez: Float32Array;
  pousou: Uint8Array;
}

/** No celular, menos: o quadro tem de caber no orçamento de um aparelho médio. */
const maxParticulas = () => (innerWidth < 700 ? 1300 : 2800);
/** Em quanto tempo as chamadas descem do alto ao pé do bloco, e quanto a linha de leitura vem atrás. */
const DESCIDA = 1.1;
const ATRAS = 0.8;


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
 * Os pontos acesos viram destinos: a ESTRUTURA (bordas, fundos escuros; o papel branco não, ele some no fundo
 * claro) e os DADOS (o texto). O passo de cada grade cresce até caber na parte dela do limite.
 */
function amostrar(b: Bloco) {
  const { estrutura, texto, L, A } = desenhar(b.el);
  const max = maxParticulas();
  const xs: number[] = [];
  const ys: number[] = [];
  const vezes: number[] = [];
  const grade = (ctx: CanvasRenderingContext2D, parte: number, depois: number, semBranco: boolean) => {
    const dados = ctx.getImageData(0, 0, L, A).data;
    const aceso = (k: number) => dados[k + 3] > 110 && !(semBranco && dados[k] > 225 && dados[k + 1] > 225 && dados[k + 2] > 225);
    let acesos = 0;
    for (let k = 0; k < dados.length; k += 16) if (aceso(k)) acesos++; // 1 a cada 4 pixels
    const passo = Math.max(2, Math.ceil(Math.sqrt((acesos * 4) / (max * parte))));
    for (let y = 0; y < A; y += passo) {
      for (let x = 0; x < L; x += passo) {
        // um pouco de sorteio dentro da célula: a grade não aparece no desenho das partículas
        const px = Math.min(L - 1, x + Math.floor(Math.random() * passo));
        const py = Math.min(A - 1, y + Math.floor(Math.random() * passo));
        if (!aceso((py * L + px) * 4)) continue;
        xs.push(px);
        ys.push(py);
        vezes.push((py / A) * DESCIDA + Math.random() * 0.14 + depois);
      }
    }
  };
  grade(estrutura, 0.35, 0, true);
  grade(texto, 0.65, 0.06, false);

  const n = xs.length;
  b.n = n;
  b.L = L;
  b.A = A;
  b.x = new Float32Array(n);
  b.y = new Float32Array(n);
  b.vx = new Float32Array(n);
  b.vy = new Float32Array(n);
  b.tx = Float32Array.from(xs);
  b.ty = Float32Array.from(ys);
  b.vez = Float32Array.from(vezes);
  b.pousou = new Uint8Array(n);
  // nascem num halo em volta do bloco, já girando para o mesmo lado (o redemoinho que vai se fechar nele)
  const cx = L / 2;
  const cy = A / 2;
  const raio = Math.hypot(L, A) / 2;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = raio * (0.5 + Math.random() * 0.45);
    b.x[i] = cx + Math.cos(a) * d;
    b.y[i] = cy + Math.sin(a) * d;
    const giro = 30 + Math.random() * 40;
    b.vx[i] = -Math.sin(a) * giro;
    b.vy[i] = Math.cos(a) * giro;
  }
  b.amostrado = true;
}

/**
 * O campo de redemoinhos: o rotacional de ψ(x, y, t), uma soma de senos (barata e com derivada exata).
 * Devolve a velocidade do fluxo em px/s em `saida`.
 */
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

/**
 * O desenho vai para a GPU, como na forja: cada partícula é um traço fino (dois triângulos) da posição até
 * onde a velocidade a levou um instante antes, forte na ponta e sumindo na cauda (a transparência é
 * interpolada entre os vértices, de graça). Um buffer, uma chamada de desenho por quadro.
 */
function criarPincel(tela: HTMLCanvasElement) {
  const gl = tela.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: false });
  if (!gl) return null;
  const shader = (tipo: number, fonte: string) => {
    const sh = gl.createShader(tipo)!;
    gl.shaderSource(sh, fonte);
    gl.compileShader(sh);
    return sh;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, `
    attribute vec2 p; attribute float a; uniform vec2 res; varying float va;
    void main() { va = a; vec2 c = p / res * 2.0 - 1.0; gl_Position = vec4(c.x, -c.y, 0.0, 1.0); }`));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `
    precision mediump float; varying float va; uniform vec3 cor;
    void main() { gl_FragColor = vec4(cor * va, va); }`));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  const lp = gl.getAttribLocation(prog, 'p');
  const la = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(lp);
  gl.enableVertexAttribArray(la);
  gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 12, 0);
  gl.vertexAttribPointer(la, 1, gl.FLOAT, false, 12, 8);
  gl.uniform3f(gl.getUniformLocation(prog, 'cor'), 31 / 255, 163 / 255, 92 / 255);
  const res = gl.getUniformLocation(prog, 'res');
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let dados = new Float32Array(0);
  let n = 0; // floats escritos neste quadro
  const v = (x: number, y: number, a: number) => { dados[n++] = x; dados[n++] = y; dados[n++] = a; };
  return {
    /** Começa um quadro com espaço para `segmentos` traços. */
    comecar(segmentos: number, largura: number, altura: number) {
      const precisa = segmentos * 18;
      if (dados.length < precisa) dados = new Float32Array(Math.ceil(precisa * 1.25));
      n = 0;
      gl.viewport(0, 0, tela.width, tela.height);
      gl.uniform2f(res, largura, altura);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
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
    desenhar() {
      if (!n) return;
      gl.bufferData(gl.ARRAY_BUFFER, dados.subarray(0, n), gl.STREAM_DRAW);
      gl.drawArrays(gl.TRIANGLES, 0, n / 3);
    },
  };
}

export function particulas(calmo: boolean) {
  const blocos: Bloco[] = [...document.querySelectorAll<HTMLElement>('.inicio [data-particulas]')]
    .filter((el) => el.offsetParent)
    .map((el) => { el.classList.remove('mv-feito'); el.style.removeProperty('mask-size'); el.style.removeProperty('-webkit-mask-size'); return el; }) // começa do zero (o React monta duas vezes em desenvolvimento)
    .map((el) => ({ el, estado: 'espera', inicio: 0, antes: 0, amostrado: false, n: 0, L: 0, A: 0 }) as unknown as Bloco);
  const terminar = (b: Bloco) => {
    b.estado = 'feito';
    b.el.classList.add('mv-feito');
    b.el.style.removeProperty('mask-size');
    b.el.style.removeProperty('-webkit-mask-size');
  };
  if (calmo || !blocos.length) {
    blocos.forEach(terminar);
    return { rever: () => {}, parar: () => {} };
  }

  const tela = document.createElement('canvas');
  tela.className = 'mv-particulas-tela';
  tela.setAttribute('aria-hidden', 'true');
  document.querySelector('.inicio')!.append(tela);
  const pincel = criarPincel(tela);
  if (!pincel) {
    tela.remove();
    blocos.forEach(terminar);
    return { rever: () => {}, parar: () => {} };
  }
  let dpr = 1;
  const medir = () => {
    // nítido como o resto da página (traço fino em tela retina), mas no máximo 2x
    dpr = Math.min(2, devicePixelRatio || 1);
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

  const comecar = (b: Bloco, quando: number) => {
    if (b.estado !== 'espera') return;
    b.estado = 'montando';
    b.inicio = quando;
    b.antes = 0;
    pedir();
  };

  // quem já está na metade de cima ao abrir começa sozinho, depois da entrada do topo (que termina ~1,1 s
  // depois de abrir); quem ficou para trás (página aberta já rolada) aparece pronto; o resto espera aparecer
  const agora0 = performance.now();
  const decidir = (b: Bloco, quando: number) => {
    const r = b.el.getBoundingClientRect();
    if (r.bottom <= 0) terminar(b);
    else if (r.top < innerHeight * 0.5) comecar(b, quando);
  };
  const vista = new IntersectionObserver((es) => {
    for (const e of es) {
      if (!e.isIntersecting) continue;
      const b = blocos.find((x) => x.el === e.target);
      if (b && b.estado === 'espera' && fontes) comecar(b, performance.now());
    }
  }, { threshold: 0.35 });
  // a amostra custa (desenhar o bloco e ler os pixels): sai antes, com o navegador livre, quando o bloco
  // chega a uma tela de distância
  const ocioso = (f: () => void) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(f, { timeout: 600 }) : setTimeout(f, 60));
  const perto = new IntersectionObserver((es) => {
    for (const e of es) {
      if (!e.isIntersecting) continue;
      perto.unobserve(e.target);
      const b = blocos.find((x) => x.el === e.target);
      const preparar = () => { if (!fontes) { setTimeout(preparar, 200); return; } if (b && !b.amostrado && b.estado === 'espera') amostrar(b); };
      if (b) ocioso(preparar);
    }
  }, { rootMargin: '0px 0px 100% 0px' });

  document.fonts?.ready.then(() => {
    fontes = true;
    blocos.forEach((b) => decidir(b, Math.max(performance.now() + 150, agora0 + 200, 1150)));
    blocos.forEach((b) => { if (b.estado === 'espera') { vista.observe(b.el); perto.observe(b.el); } });
  });

  const vel = { x: 0, y: 0 };
  const passo = (agora: number) => {
    quadro = 0;
    let total = 0;
    for (const b of blocos) if (b.estado === 'montando') total += b.n + 2;
    pincel.comecar(total, innerWidth, innerHeight);
    let vivos = 0;
    // todas as leituras de posição antes de qualquer escrita: nada de layout forçado no meio do quadro
    const rets = blocos.map((b) => (b.estado === 'montando' && agora >= b.inicio ? b.el.getBoundingClientRect() : null));
    for (const [k, b] of blocos.entries()) {
      if (b.estado !== 'montando') continue;
      if (agora < b.inicio) { vivos++; continue; }
      if (!b.amostrado) amostrar(b);
      const r = rets[k]!;
      // saiu da tela no meio: termina de uma vez (ninguém está vendo)
      if (r.bottom < -100 || r.top > innerHeight + 100) { terminar(b); continue; }
      // o relógio da montagem começa no primeiro quadro de verdade (se a página demorou, nada pula)
      if (!b.antes) { b.antes = agora; b.inicio = agora; }
      const dt = Math.min(1 / 30, (agora - b.antes) / 1000);
      b.antes = agora;
      const t = (agora - b.inicio) / 1000;
      if (mover(b, t, dt)) { terminar(b); continue; }
      vivos++;
      desenharBloco(b, r, t);
    }
    pincel.desenhar();
    tela.classList.toggle('ativa', vivos > 0);
    if (vivos > 0) pedir();
  };

  /** Um passo da física. Devolve true quando o bloco terminou (todas pousaram e a leitura passou do pé). */
  const mover = (b: Bloco, t: number, dt: number) => {
    let voando = 0;
    for (let i = 0; i < b.n; i++) {
      if (b.pousou[i]) continue;
      voando++;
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
        if ((dx * dx + dy * dy < 0.8 && vx * vx + vy * vy < 900) || tarde > 2.4) {
          b.pousou[i] = 1;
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
    const frente = ((t - ATRAS) / DESCIDA) * b.A;
    const tamanho = `100% ${Math.max(0, frente).toFixed(1)}px`;
    b.el.style.setProperty('mask-size', tamanho);
    b.el.style.setProperty('-webkit-mask-size', tamanho);
    return voando === 0 && frente > b.A + 24;
  };

  const desenharBloco = (b: Bloco, r: DOMRect, t: number) => {
    const ox = r.left;
    const oy = r.top;
    const frente = ((t - ATRAS) / DESCIDA) * b.A;
    const entrada = Math.min(1, t / 0.35); // o halo acende ao começar
    for (let i = 0; i < b.n; i++) {
      const x = ox + b.x[i];
      const y = oy + b.y[i];
      if (b.pousou[i]) {
        // pousou e a leitura ainda não chegou: um ponto verde esperando virar o conteúdo de verdade
        if (b.ty[i] > frente) pincel.traco(x + 0.8, y, x - 0.8, y, 0.8, 0.85, 0.85);
        continue;
      }
      // o rastro vem da velocidade: forte na ponta, sumindo na cauda
      pincel.traco(x, y, x - b.vx[i] * 0.04, y - b.vy[i] * 0.04, 0.65, 0.95 * entrada, 0);
    }
    // a linha de leitura: acima dela, o bloco de verdade
    if (frente > 0 && frente < b.A) {
      const y = oy + frente;
      pincel.traco(ox + b.L + 8, y, ox - 8, y, 3, 0.14, 0.14);
      pincel.traco(ox + b.L + 8, y, ox - 8, y, 0.75, 1, 1);
    }
  };

  addEventListener('scroll', pedir, { passive: true });
  let larguraAntes = innerWidth;
  const aoRedimensionar = () => {
    medir();
    // no celular a barra de endereço some e volta ao rolar (muda só a altura): isso não mexe no desenho
    if (innerWidth === larguraAntes) return;
    larguraAntes = innerWidth;
    // a forma muda com a largura: o que estava no meio da montagem termina de uma vez; o que espera amostra de novo
    blocos.forEach((b) => { if (b.estado === 'montando') terminar(b); else if (b.estado === 'espera') b.amostrado = false; });
    pedir();
  };
  addEventListener('resize', aoRedimensionar);

  return {
    rever: () => {
      blocos.forEach((b) => {
        b.estado = 'espera';
        b.amostrado = false;
        b.el.classList.remove('mv-feito');
        b.el.style.removeProperty('mask-size');
        b.el.style.removeProperty('-webkit-mask-size');
        const r = b.el.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) comecar(b, performance.now() + 150);
        else { vista.unobserve(b.el); vista.observe(b.el); }
      });
    },
    parar: () => {
      cancelAnimationFrame(quadro);
      vista.disconnect();
      perto.disconnect();
      removeEventListener('scroll', pedir);
      removeEventListener('resize', aoRedimensionar);
      tela.remove();
    },
  };
}
