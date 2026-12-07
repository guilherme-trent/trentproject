/*
 * "Ferramentas que eu criei": cada ferramenta trabalhando, com uma interação própria do portfólio (nada repete
 * a mecânica da Fase 1 do The Orchestrator, em que o ponteiro atrai e a Ressonância sobe). Veio do ensaio de
 * 05–06/12/2026 (trent-engine/prototipos/portfolio-visual/arsenal.js); o HTML e os textos ficam no componente.
 *   Partículas: luz na GPU (WebGL, traços somados), o ciclo de formas; passar abre caminho, tocar espalha,
 *   desenhar vira a próxima forma. Sem WebGL, volta ao desenho em 2D.
 *   Motion: arrastar a agulha calcula cada quadro; o mesmo roteiro troca de marca e de formato.
 *   Midfielder: um recorte real do mapa do MEI Place (05/12); escolher uma peça acende as telas que mudam junto;
 *   tocar numa tela mostra as portas; arrastar reorganiza. As telas ficam com o nome real, em português.
 */
const calmo = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const toque = typeof matchMedia !== 'undefined' && matchMedia('(hover: none)').matches;
let EN = false;
// o next/font troca o nome das famílias: o canvas recebe o nome real, lido das variáveis CSS
let FJ = 'sans-serif', FA = 'sans-serif';
const fmt = (n) => n.toLocaleString(EN ? 'en-US' : 'pt-BR');

/* ═════════════ 1. Partículas ═════════════ */
/*
 * Luz, não bolinha (06/12): o que faz a partícula do The Orchestrator parecer luz é desenho, não quantidade só.
 *  - cada partícula é um TRAÇO na direção da velocidade (cabeça forte, cauda sumindo), feito na GPU;
 *  - a mistura é ADITIVA: onde muitas se cruzam, a luz soma e acende;
 *  - cada uma é fraca sozinha: são milhares (14 mil no computador, 7 mil no celular), e a forma sai do acúmulo;
 *  - nunca param: no caminho, um campo de redemoinhos curva a trajetória; pousadas, giram em órbitas mínimas
 *    e um brilho varre a forma.
 * Sem WebGL, cai no desenho simples de antes (quadradinhos).
 */
function criarLuz(tela) {
  const gl = tela.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  const inst = gl && gl.getExtension('ANGLE_instanced_arrays');
  if (!gl || !inst) return null;
  const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
  const vs = sh(gl.VERTEX_SHADER, `
    precision highp float;
    attribute vec2 canto; attribute vec4 pv; attribute vec2 ex;
    uniform vec2 res; uniform float larg, rastro, ganho, maxL;
    varying vec3 cor; varying float lado;
    void main() {
      vec2 d = pv.zw * rastro; float len = length(d);
      float vel = clamp(len / maxL, 0.0, 1.0);
      if (len > maxL) { d *= maxL / len; len = maxL; }
      vec2 dir = len > 0.001 ? d / len : vec2(1.0, 0.0);
      if (len < larg) { d = dir * larg; len = larg; }       // parada: vira um ponto de luz do tamanho do fio
      vec2 p = pv.xy - d * canto.x + vec2(-dir.y, dir.x) * larg * 0.5 * canto.y;
      vec2 c = p / res * 2.0 - 1.0; gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
      vec3 verde = vec3(0.12, 0.64, 0.36), menta = vec3(0.37, 0.83, 0.56), frio = vec3(0.26, 0.74, 0.80), luz = vec3(0.86, 1.0, 0.92);
      vec3 base = mix(mix(verde, menta, ex.y), frio, step(0.84, ex.y) * 0.75);
      base = mix(base, luz, vel * 0.75);                     // rápida acende
      // a energia se espalha pelo rastro: parada é um ponto forte, rápida é um traço mais tênue (e mais branco)
      cor = base * ex.x * ganho * (1.0 - canto.x * 0.94) * mix(1.0, 0.32, vel);
      lado = canto.y;
    }`);
  const fs = sh(gl.FRAGMENT_SHADER, `
    precision mediump float; varying vec3 cor; varying float lado;
    void main() { gl_FragColor = vec4(cor * (1.0 - lado * lado), 1.0); }`);
  if (!vs || !fs) return null;
  const p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, fs); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
  gl.useProgram(p);
  const U = (n) => gl.getUniformLocation(p, n), aCanto = gl.getAttribLocation(p, 'canto'), aPv = gl.getAttribLocation(p, 'pv'), aEx = gl.getAttribLocation(p, 'ex');
  const uRes = U('res'), uLarg = U('larg'), uRastro = U('rastro'), uGanho = U('ganho'), uMax = U('maxL');
  // os seis cantos do traço (x: 0 cabeça, 1 cauda; y: o lado), iguais para todas
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 1, 0, -1, 1, 1, 1, 1, 0, -1, 1, -1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(aCanto); gl.vertexAttribPointer(aCanto, 2, gl.FLOAT, false, 0, 0);
  const bInst = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bInst);
  gl.enableVertexAttribArray(aPv); gl.vertexAttribPointer(aPv, 4, gl.FLOAT, false, 24, 0); inst.vertexAttribDivisorANGLE(aPv, 1);
  gl.enableVertexAttribArray(aEx); gl.vertexAttribPointer(aEx, 2, gl.FLOAT, false, 24, 16); inst.vertexAttribDivisorANGLE(aEx, 1);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); // aditivo: a luz soma
  let cap = 0;
  return {
    desenhar(dados, n, W, H, dpr) {
      gl.viewport(0, 0, W, H); gl.clearColor(14 / 255, 15 / 255, 16 / 255, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindBuffer(gl.ARRAY_BUFFER, bInst);
      if (cap < dados.length) { cap = dados.length; gl.bufferData(gl.ARRAY_BUFFER, dados, gl.DYNAMIC_DRAW); } else gl.bufferSubData(gl.ARRAY_BUFFER, 0, dados);
      gl.uniform2f(uRes, W, H); gl.uniform1f(uRastro, 2.8); gl.uniform1f(uMax, 38 * dpr);
      gl.uniform1f(uLarg, 6 * dpr); gl.uniform1f(uGanho, 0.03); inst.drawArraysInstancedANGLE(gl.TRIANGLES, 0, 6, n); // halo
      gl.uniform1f(uLarg, 1.4 * dpr); gl.uniform1f(uGanho, 0.78); inst.drawArraysInstancedANGLE(gl.TRIANGLES, 0, 6, n); // fio
    },
  };
}

function particulas(raiz) {
  const palco = raiz.querySelector('.p-palco'), tela = palco.querySelector('canvas');
  const qual = palco.querySelector('.p-qual'), ciclo = palco.querySelector('.p-ciclo'), btDes = palco.querySelector('.p-desenhar');
  // o traço de quem desenha fica numa camada 2D por cima da luz
  const camada = document.createElement('canvas'); camada.className = 'p-traco'; camada.setAttribute('aria-hidden', 'true'); tela.after(camada);
  const ctxT = camada.getContext('2d');
  const luz = criarLuz(tela), ctx = luz ? null : tela.getContext('2d');
  const fraco = innerWidth < 700, N = luz ? (fraco ? 7000 : 14000) : (fraco ? 1100 : 1600);
  palco.querySelector('.p-conta').textContent = fmt(N) + (EN ? ' particles' : ' partículas');
  const FORMAS = EN ? [['redemoinho', 'Swirl'], ['card', 'Card'], ['grafico', 'Chart'], ['eclipse', 'Eclipse'], ['nome', 'Name'], ['onda', 'Wave']]
    : [['redemoinho', 'Redemoinho'], ['card', 'Card'], ['grafico', 'Gráfico'], ['eclipse', 'Eclipse'], ['nome', 'Nome'], ['onda', 'Onda']];
  const caixa = palco.querySelector('.p-formas');
  caixa.innerHTML = FORMAS.map(([, n], i) => `<button data-f="${i}" aria-label="${n}"><span>${String(i + 1).padStart(2, '0')}</span></button>`).join('');
  const bts = [...caixa.children];
  let W = 0, H = 0, dpr = 1, alvos = {}, desenho = null;
  const px = new Float32Array(N), py = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N), atraso = new Float32Array(N), sorte = new Float32Array(N);
  const tom = new Float32Array(N), forca = new Float32Array(N), faisca = new Float32Array(N), orbR = new Float32Array(N), orbW = new Float32Array(N), orbF = new Float32Array(N), trocou = new Uint8Array(N);
  const dados = new Float32Array(N * 6);
  for (let i = 0; i < N; i++) {
    sorte[i] = Math.random(); tom[i] = Math.random(); forca[i] = 0.45 + Math.random() * 0.55;
    orbR[i] = 0.6 + Math.random() * 2.4; orbW[i] = (0.8 + Math.random() * 2.2) * (Math.random() < 0.5 ? -1 : 1); orbF[i] = Math.random() * 7;
  }

  // amostra pontos de um desenho feito num canvas fora da tela (1x), espalhados por igual
  function amostrar(desenhar) {
    const w = Math.round(W / dpr), h = Math.round(H / dpr), c = document.createElement('canvas');
    c.width = w; c.height = h; const g = c.getContext('2d');
    g.fillStyle = g.strokeStyle = '#fff'; desenhar(g, w, h);
    const d = g.getImageData(0, 0, w, h).data, pts = [];
    for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) if (d[(y * w + x) * 4 + 3] > 128) pts.push(x, y);
    const out = new Float32Array(N * 2), n = pts.length / 2;
    for (let i = 0; i < N; i++) { const k = (Math.random() * n) | 0; out[i * 2] = (pts[k * 2] + Math.random()) * dpr; out[i * 2 + 1] = (pts[k * 2 + 1] + Math.random()) * dpr; }
    return out;
  }
  const chanfro = (g, x, y, w, h, c) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + w - c, y); g.lineTo(x + w, y + c); g.lineTo(x + w, y + h); g.lineTo(x + c, y + h); g.lineTo(x, y + h - c); g.closePath(); };
  // as formas desenhadas (card, gráfico, eclipse, nome) são amostradas só quando vão aparecer, e a próxima com o
  // navegador livre: amostrar as quatro de uma vez travava a rolagem no celular (~190 ms)
  let receitas = {}, prontas = {};
  const forma = (nome) => (prontas[nome] ??= amostrar(receitas[nome]));
  function montar() {
    const r = palco.getBoundingClientRect();
    // sem tamanho (a página saiu e o palco foi desmontado, ou está escondido): nada a amostrar
    if (!r.width || !r.height || sinal.parado) return;
    dpr = Math.min(2, devicePixelRatio || 1);
    W = tela.width = camada.width = Math.round(r.width * dpr); H = tela.height = camada.height = Math.round(r.height * dpr);
    receitas = {}; prontas = {};
    const u = Math.min(r.width / 1.5, r.height - 120) * 0.82; // a unidade de desenho, dentro da área livre do HUD
    const cy = (r.height - 40) / 2 + 6;
    receitas.card = (g, w) => {
      const cw = u * 1.25, ch = u * 0.78, x = w / 2 - cw / 2, y = cy - ch / 2;
      g.lineWidth = 3; chanfro(g, x, y, cw, ch, u * 0.1); g.stroke();
      g.fillRect(x + cw * 0.1, y + ch * 0.18, cw * 0.32, 4);
      let tf = Math.round(u * 0.25); g.font = `800 ${tf}px ${FJ}`;
      const lt = g.measureText('R$ 16,4 mil').width; if (lt > cw * 0.8) { tf = Math.floor((tf * cw * 0.8) / lt); g.font = `800 ${tf}px ${FJ}`; }
      g.fillText('R$ 16,4 mil', x + cw * 0.1, y + ch * 0.58);
      g.fillRect(x + cw * 0.1, y + ch * 0.74, cw * 0.62, 3); g.fillRect(x + cw * 0.1, y + ch * 0.84, cw * 0.4, 3);
    };
    receitas.grafico = (g, w) => {
      const gw = u * 1.4, gh = u * 0.8, x0 = w / 2 - gw / 2, base = cy + gh / 2, alt = [0.22, 0.3, 0.28, 0.42, 0.5, 0.47, 0.64, 0.78];
      g.lineWidth = 2; g.beginPath(); g.moveTo(x0, base); g.lineTo(x0 + gw, base); g.stroke();
      alt.forEach((a, i) => g.fillRect(x0 + i * (gw / alt.length) + 6, base - a * gh, gw / alt.length - 12, a * gh));
      g.lineWidth = 3; g.beginPath(); alt.forEach((a, i) => g.lineTo(x0 + (i + 0.5) * (gw / alt.length), base - a * gh - 18)); g.stroke();
      g.beginPath(); g.arc(x0 + 7.5 * (gw / alt.length), base - 0.78 * gh - 18, 9, 0, 7); g.fill();
    };
    receitas.eclipse = (g, w) => {
      const R = u * 0.3; g.lineWidth = R * 0.32; g.beginPath(); g.arc(w / 2, cy, R, 0, 7); g.stroke();
      g.lineWidth = 7; for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * R * 1.4, cy + Math.sin(a) * R * 1.4); g.lineTo(w / 2 + Math.cos(a) * R * (k % 2 ? 1.75 : 2), cy + Math.sin(a) * R * (k % 2 ? 1.75 : 2)); g.stroke(); }
    };
    receitas.nome = (g, w) => {
      const t = Math.round(Math.min(u * 0.36, (w * 0.86) / 5.2));
      try { g.fontStretch = 'extra-condensed'; } catch {}
      let t2 = t; g.font = `850 ${t2}px ${FA}`;
      const larg = g.measureText('GUILHERME').width; if (larg > w * 0.8) { t2 = Math.floor((t2 * w * 0.8) / larg); g.font = `850 ${t2}px ${FA}`; } // cabe com folga
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('GUILHERME', w / 2, cy - t2 * 0.5); g.fillText('TRENT', w / 2, cy + t2 * 0.5);
    };
    alvos.u = u * dpr; alvos.cy = cy * dpr; alvos.abre = Math.min(1.25, (r.width * 0.46) / (u * 0.87)); // o redemoinho cabe na largura
    if (desenho && atual === 'desenho') { atual = anterior = 0; proximaEm = 0; }
    if (anterior === 'desenho') anterior = atual;
    for (let i = 0; i < N; i++) if (!px[i] && !py[i]) { px[i] = Math.random() * W; py[i] = Math.random() * H; }
  }
  // formas que mudam a cada quadro: calculadas na hora
  const COLS = Math.round(Math.sqrt(N * 3.2));
  function alvo(f, i, t, out) {
    const nome = f === 'desenho' ? 'desenho' : FORMAS[f][0], u = alvos.u, cx = W / 2, cy = alvos.cy;
    if (nome === 'redemoinho') {
      const r = u * (0.25 + 0.62 * sorte[i]), a = orbF[i] + t * (0.9 - 0.55 * sorte[i]);
      out[0] = cx + Math.cos(a) * r * alvos.abre; out[1] = cy + Math.sin(a) * r * 0.62; return;
    }
    if (nome === 'onda') {
      const l = i % COLS, k = (i / COLS) | 0, linhas = Math.ceil(N / COLS);
      const x = (l / (COLS - 1) - 0.5) * u * 1.7, z = (k / (linhas - 1) - 0.5);
      out[0] = cx + x * (1 - z * 0.35); out[1] = cy + z * u * 0.55 + Math.sin(l * (14 / COLS) + k * (17 / linhas) - t * 2.2) * u * 0.09 * (1.2 - z); return;
    }
    if (nome === 'eclipse') { // os raios giram devagar
      const ec = forma('eclipse'), a = t * 0.25, dx = ec[i * 2] - cx, dy = ec[i * 2 + 1] - cy, d = Math.hypot(dx, dy);
      if (d > u * 0.3 * 1.25) { const c = Math.cos(a), s = Math.sin(a); out[0] = cx + dx * c - dy * s; out[1] = cy + dx * s + dy * c; return; }
    }
    const fonte = nome === 'desenho' ? desenho.pts : forma(nome);
    out[0] = fonte[i * 2]; out[1] = fonte[i * 2 + 1];
  }

  // o RELÓGIO da demo só anda com ela em vista (ms): fora da tela ou em outra aba, ela para onde estava e,
  // ao voltar, continua dali (com o relógio de verdade, a forma trocava de repente na volta)
  const sinal = SINAL;
  let relogio = 0;
  let atual = 0, anterior = 0, trocouEm = 0, segura = 3600, proximaEm = 0, t0 = 0, ultimo = 0;
  const MONTA = 1500;
  function ir(f, agora) {
    anterior = atual; atual = f; trocouEm = agora; proximaEm = agora + MONTA + (f === 'desenho' ? 5200 : segura);
    // a construção varre da esquerda para a direita: cada partícula parte quando a varredura passa pelo destino dela
    const tmp = [0, 0];
    for (let i = 0; i < N; i++) { alvo(f, i, (agora - t0) / 1000, tmp); atraso[i] = (tmp[0] / W) * 900 + Math.random() * 300; trocou[i] = 0; }
    const nome = f === 'desenho' ? (EN ? 'Your drawing' : 'Seu desenho') : FORMAS[f][1], num = f === 'desenho' ? '··' : String(f + 1).padStart(2, '0');
    qual.textContent = `${EN ? 'Shape' : 'Forma'} ${num}/06 · ${nome}`;
    bts.forEach((b, k) => b.setAttribute('aria-pressed', String(k === f)));
    if (calmo) quadroParado();
    // a próxima forma desenhada já fica pronta, com o navegador livre
    const prox = FORMAS[((f === 'desenho' ? -1 : f) + 1) % FORMAS.length][0];
    if (receitas[prox]) ocioso(() => { if (receitas[prox]) forma(prox); });
  }

  // ponteiro: passar empurra, tocar espalha, arrastar desenha
  let pr = null, desenhando = false, traco = [], tracos = [], construirEm = 0, modo = false, tinhaTraco = false;
  const pos = (e) => { const r = tela.getBoundingClientRect(); return [(e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr]; };
  tela.addEventListener('pointermove', (e) => {
    const [x, y] = pos(e); pr = { ...pr, x, y };
    if (desenhando) { const ult = traco[traco.length - 1]; if (Math.hypot(x - ult[0], y - ult[1]) > 3 * dpr) traco.push([x, y]); }
  });
  tela.addEventListener('pointerleave', () => { if (!desenhando) pr = null; });
  tela.addEventListener('pointerdown', (e) => {
    const [x, y] = pos(e); pr = { x, y, desde: performance.now(), x0: x, y0: y };
    if (e.pointerType === 'mouse' || modo) { desenhando = true; traco = [[x, y]]; construirEm = 0; tela.setPointerCapture(e.pointerId); }
  });
  const solta = (e) => {
    if (!pr) return;
    const andou = Math.hypot(pr.x - pr.x0, pr.y - pr.y0), rapido = performance.now() - (pr.desde || 0) < 350;
    if (desenhando) {
      desenhando = false;
      if (andou < 8 * dpr && rapido) onda(pr.x0, pr.y0); else if (traco.length > 2) { tracos.push(traco); construirEm = relogio + 650; }
      traco = [];
    } else if (andou < 8 * dpr && rapido) onda(pr.x0, pr.y0);
    if (e.pointerType !== 'mouse') pr = null; else pr.desde = 0;
    if (calmo) desenharQuadro();
  };
  tela.addEventListener('pointerup', solta); tela.addEventListener('pointercancel', () => { desenhando = false; traco = []; pr = null; });
  btDes.addEventListener('click', () => { modo = !modo; btDes.setAttribute('aria-pressed', String(modo)); btDes.textContent = modo ? (EN ? 'Done' : 'Pronto') : (EN ? 'Draw' : 'Desenhar'); palco.classList.toggle('desenhando', modo); });
  bts.forEach((b, k) => b.addEventListener('click', () => { tracos = []; ir(k, relogio); }));
  function onda(x, y) {
    const R = 300 * dpr;
    for (let i = 0; i < N; i++) { const dx = px[i] - x, dy = py[i] - y, d = Math.hypot(dx, dy) || 1; if (d < R) { const f = (1 - d / R) * (18 + 16 * sorte[i]) * dpr; vx[i] += (dx / d) * f; vy[i] += (dy / d) * f; faisca[i] = Math.max(faisca[i], 1.4 * (1 - d / R)); } }
    if (calmo) { for (let i = 0; i < N; i++) { px[i] += vx[i] * 4; py[i] += vy[i] * 4; vx[i] = vy[i] = 0; } desenharQuadro(); setTimeout(quadroParado, 900); }
  }
  function construirDesenho(agora) {
    // pontos espalhados ao longo de todos os traços, pelo comprimento, com uma espessura de pincel
    const seg = []; let total = 0;
    for (const tr of tracos) for (let k = 1; k < tr.length; k++) { const l = Math.hypot(tr[k][0] - tr[k - 1][0], tr[k][1] - tr[k - 1][1]); seg.push([tr[k - 1], tr[k], total, l]); total += l; }
    const pts = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) {
      const alvoL = Math.random() * total; let lo = 0, hi = seg.length - 1;
      while (lo < hi) { const m = (lo + hi + 1) >> 1; if (seg[m][2] <= alvoL) lo = m; else hi = m - 1; }
      const [a, b, ini, l] = seg[lo], k = l ? (alvoL - ini) / l : 0, nx = -(b[1] - a[1]) / (l || 1), ny = (b[0] - a[0]) / (l || 1), e = (Math.random() - 0.5) * 8 * dpr;
      pts[i * 2] = a[0] + (b[0] - a[0]) * k + nx * e; pts[i * 2 + 1] = a[1] + (b[1] - a[1]) * k + ny * e;
    }
    desenho = { pts }; tracos = []; ir('desenho', agora);
  }

  // o brilho que varre a forma pousada (da esquerda para a direita, a cada 3,2 s)
  const varredura = (agora) => { const k = ((agora - trocouEm - MONTA) % 3200) / 3200; return agora - trocouEm < MONTA + 400 ? -1e9 : (k * 1.6 - 0.3) * W; };
  function desenharQuadro(agora = relogio) {
    if (luz) {
      const vX = varredura(agora), larg = 70 * dpr, t = agora / 1000;
      for (let i = 0, o = 0; i < N; i++, o += 6) {
        const dx = (px[i] - vX) / larg, cintila = 0.82 + 0.18 * Math.sin(t * 3 * orbW[i] + orbF[i]);
        dados[o] = px[i]; dados[o + 1] = py[i]; dados[o + 2] = vx[i]; dados[o + 3] = vy[i];
        dados[o + 4] = forca[i] * cintila + faisca[i] + 0.9 * Math.exp(-dx * dx); dados[o + 5] = tom[i];
      }
      luz.desenhar(dados, N, W, H, dpr);
    } else {
      ctx.fillStyle = calmo ? '#0e0f10' : 'rgba(14,15,16,0.32)'; ctx.fillRect(0, 0, W, H);
      const s = 2 * dpr, cores = ['#1fa35c', '#5fd48f', '#d9ffe8'];
      for (let b = 0; b < 3; b++) {
        ctx.fillStyle = cores[b];
        for (let i = 0; i < N; i++) { const v = Math.abs(vx[i]) + Math.abs(vy[i]), faixa = v < 1.2 * dpr ? 0 : v < 5 * dpr ? 1 : 2; if (faixa === b) ctx.fillRect(px[i] - s / 2, py[i] - s / 2, s, s); }
      }
    }
    // o traço de quem desenha, na camada de cima
    const todos = desenhando ? [...tracos, traco] : tracos;
    if (todos.length || tinhaTraco) {
      ctxT.clearRect(0, 0, W, H); tinhaTraco = !!todos.length;
      ctxT.strokeStyle = '#fff'; ctxT.lineWidth = 2.5 * dpr; ctxT.lineCap = ctxT.lineJoin = 'round'; ctxT.shadowColor = '#1fa35c'; ctxT.shadowBlur = 12 * dpr;
      for (const tr of todos) { ctxT.beginPath(); tr.forEach(([x, y]) => ctxT.lineTo(x, y)); ctxT.stroke(); }
    }
  }
  function quadroParado() { const tmp = [0, 0]; for (let i = 0; i < N; i++) { alvo(atual, i, 0, tmp); px[i] = tmp[0]; py[i] = tmp[1]; vx[i] = vy[i] = 0; } desenharQuadro(); }

  let vis = false;
  new IntersectionObserver(([e]) => (vis = e.isIntersecting)).observe(palco);
  new ResizeObserver(() => { montar(); if (calmo) quadroParado(); }).observe(palco);
  montar(); ir(0, relogio);
  if (calmo) { ir(1, relogio); tela.addEventListener('pointerup', () => { if (tracos.length) setTimeout(() => construirDesenho(relogio), 700); }); return; }

  const tmp = [0, 0];
  function passo(real) {
    if (sinal.parado) return;
    requestAnimationFrame(passo);
    if (!vis || !W) { ultimo = real; return; }
    const ms = Math.min(41.75, Math.max(0, real - ultimo)); ultimo = real;
    relogio += ms;
    const agora = relogio, dt = ms / 16.7;
    if (construirEm && agora > construirEm && !desenhando) { construirEm = 0; construirDesenho(agora); }
    if (agora > proximaEm && !desenhando && !tracos.length) ir(atual === 'desenho' ? 0 : (atual + 1) % FORMAS.length, agora);
    const t = (agora - t0) / 1000, dec = agora - trocouEm;
    ciclo.style.transform = `scaleX(${Math.min(1, (agora - trocouEm) / (proximaEm - trocouEm))})`;
    const k = 0.02 * dt, amort = Math.pow(0.9, dt), R = 80 * dpr, apaga = Math.pow(0.94, dt), u = alvos.u;
    // o campo de redemoinhos (rotacional de uma soma de senos: gira sem acumular, como fumaça)
    const f1 = 2.6 / u, f2 = 3.1 / u, f3 = 1.7 / u, tA = t * 0.55, tB = t * 0.4, tC = t * 0.8, fluxo = 0.16 * dpr;
    for (let i = 0; i < N; i++) {
      const mudou = dec > atraso[i];
      if (mudou && !trocou[i]) { trocou[i] = 1; faisca[i] = Math.max(faisca[i], 0.9); } // acende ao partir
      alvo(mudou ? atual : anterior, i, t, tmp);
      // pousada, nunca para: uma órbita mínima em volta do lugar dela
      const a = orbW[i] * t + orbF[i];
      const gx = tmp[0] + Math.cos(a) * orbR[i] * dpr, gy = tmp[1] + Math.sin(a) * orbR[i] * dpr * 0.7;
      const ex = gx - px[i], ey = gy - py[i];
      let ax = ex * k, ay = ey * k;
      // longe do destino, o campo curva o caminho; perto, some (a forma fica nítida)
      let longe = Math.min(1, Math.sqrt(ex * ex + ey * ey) / (u * 0.5)); longe *= longe;
      if (longe > 0.01) {
        const X = px[i], Y = py[i], s1 = Math.sin(X * f1 + tA), c1 = Math.cos(X * f1 + tA), s2 = Math.sin(Y * f2 - tB), c2 = Math.cos(Y * f2 - tB), c3 = Math.cos((X + Y) * f3 + tC);
        const dPx = f1 * c1 * c2 + 0.6 * f3 * c3, dPy = -f2 * s1 * s2 + 0.6 * f3 * c3;
        const m = fluxo * longe * dt * u * 0.35;
        ax += dPy * m; ay -= dPx * m;
      }
      if (pr && !desenhando && !toque) { const dx = px[i] - pr.x, dy = py[i] - pr.y, d2 = dx * dx + dy * dy; if (d2 < R * R) { const d = Math.sqrt(d2) || 1, f = (1 - d / R) * 2.4 * dpr * dt; ax += (dx / d) * f; ay += (dy / d) * f; } }
      vx[i] = (vx[i] + ax) * amort; vy[i] = (vy[i] + ay) * amort;
      px[i] += vx[i] * dt; py[i] += vy[i] * dt;
      faisca[i] *= apaga;
    }
    desenharQuadro(agora);
  }
  requestAnimationFrame(passo);
}

/* ═════════════ 2. Motion ═════════════ */
const MARCAS = {
  meiplace: { nome: 'MEI Place', fundo: '#EFF1EB', tinta: '#0F1110', destaque: '#2AC062', peca: '#0F1110', sobre: '#FFFFFF', num4: '#2AC062', fonte: 'var(--f-jakarta)', peso: 800, caixa: 'none', estica: '100%', raio: '18px',
    titulo: 'Seu mês fechou no azul', num: [16.4, 1, 'R$ ', ' mil'], rot: 'faturado em setembro' },
  sunvoid: { nome: 'SUNVOID', fundo: '#0D0D10', tinta: '#FFFFFF', destaque: '#FFC43D', peca: '#FFC43D', sobre: '#0C0C0E', fonte: 'var(--font-archivo)', peso: 850, caixa: 'uppercase', estica: '68%', raio: '0', chanfro: 1,
    titulo: 'Liga SUNVOID: inscrições abertas', num: [26, 0, '', 'ª'], rot: 'edição · a cada 14 dias' },
  gamifica: { nome: 'Gamifica', fundo: '#F4F7FE', tinta: '#0B0E14', destaque: '#2563EB', peca: '#2563EB', sobre: '#FFFFFF', fonte: 'var(--f-outfit)', peso: 800, caixa: 'none', estica: '100%', raio: '14px',
    titulo: 'Presença registrada em campo', num: [22, 0, '', ' mil+'], rot: 'atendimentos no projeto' },
};
const FORMATOS = { '16:9': [16, 9], '9:16': [9, 16], '1:1': [1, 1] };
const QUADROS = 180, FPS = 30;
// o roteiro, em dados: cada trilha tem início e fim em quadros
const ROTEIRO_PT = [['Fundo', 0, 180], ['Título', 12, 168], ['Número', 48, 168], ['Fecho', 132, 180]];
const ROTEIRO_EN = [['Background', 0, 180], ['Title', 12, 168], ['Number', 48, 168], ['Outro', 132, 180]];
function motion(raiz) {
  const ROTEIRO = EN ? ROTEIRO_EN : ROTEIRO_PT;
  const palco = raiz.querySelector('.m-palco'), video = palco.querySelector('.m-video'), area = palco.querySelector('.m-area');
  const [gMarca, gForm] = palco.querySelectorAll('.m-grupo'), tempo = palco.querySelector('.m-tempo'), play = palco.querySelector('.m-play'), trilhas = palco.querySelector('.m-trilhas');
  gMarca.insertAdjacentHTML('beforeend', Object.entries(MARCAS).map(([id, m]) => `<button data-m="${id}">${m.nome}</button>`).join(''));
  gForm.insertAdjacentHTML('beforeend', Object.keys(FORMATOS).map((f) => `<button data-fo="${f}">${f}</button>`).join(''));
  trilhas.innerHTML = ROTEIRO.map(([n, a, b]) => `<div class="m-tr"><span class="mono">${n}</span><div><i style="left:${(a / QUADROS) * 100}%;width:${((b - a) / QUADROS) * 100}%"></i></div></div>`).join('') + '<span class="m-agulha"><b></b></span>';
  const agulha = trilhas.querySelector('.m-agulha');
  let marca = 'meiplace', formato = '16:9', q = 0, tocando = !calmo, manual = false, voltas = 0;

  function cena() {
    const m = MARCAS[marca];
    video.dataset.f = formato; video.classList.toggle('chanfro', false);
    video.style.cssText = `--fundo:${m.fundo};--tinta:${m.tinta};--dest:${m.destaque};--peca:${m.peca};--sobre:${m.sobre};--num:${m.num4 || m.sobre};--fonte:${m.fonte};--peso:${m.peso};--caixa:${m.caixa};--estica:${m.estica};--raio:${m.raio}`;
    video.innerHTML = `<i class="m-forma"></i>
      <div class="m-conteudo"><h4 class="m-tit">${m.titulo.split(' ').map((p) => `<span>${p}</span>`).join(' ')}</h4>
      <div class="m-card${m.chanfro ? ' chanfro' : ''}"><b class="m-num"></b><span>${m.rot}</span></div></div>
      <div class="m-fecho"><span class="m-logo${m.chanfro ? ' chanfro' : ''}"></span>${m.nome}</div>`;
    gMarca.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === marca)));
    gForm.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.fo === formato)));
    encaixar(); quadro(q);
  }
  function encaixar() { // o vídeo cabe na área sem cortar, em qualquer formato
    const r = area.getBoundingClientRect(), [a, b] = FORMATOS[formato], s = Math.min(r.width / a, r.height / b);
    video.style.width = a * s + 'px'; video.style.height = b * s + 'px';
  }
  const suave = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3));
  const entre = (f, a, b) => suave((f - a) / (b - a));
  function quadro(f) { // tudo sai do número do quadro: dá para ir e voltar
    const m = MARCAS[marca], sai = entre(f, 132, 150);
    video.querySelector('.m-forma').style.transform = `translate(${(1 - entre(f, 0, 40)) * -30 + f * 0.08}%, 0) rotate(${f * 0.15}deg)`;
    video.querySelectorAll('.m-tit span').forEach((s, i) => { const e = entre(f, 12 + i * 5, 30 + i * 5); s.style.opacity = e * (1 - sai); s.style.transform = `translateY(${(1 - e) * 60 - sai * 40}%)`; });
    const card = video.querySelector('.m-card'), ec = entre(f, 48, 66);
    card.style.opacity = ec * (1 - sai); card.style.transform = `translateY(${(1 - ec) * 30 - sai * 20}px) scale(${0.92 + ec * 0.08})`;
    const [val, dec, pre, suf] = m.num, n = val * entre(f, 54, 96);
    video.querySelector('.m-num').textContent = pre + n.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
    const fe = entre(f, 140, 160), fecho = video.querySelector('.m-fecho');
    fecho.style.opacity = fe; fecho.style.transform = `translateY(${(1 - fe) * 24}px)`;
    agulha.style.left = `calc(76px + (100% - 76px) * ${f / QUADROS})`;
    const s = f / FPS; tempo.textContent = `00:${String(Math.floor(s)).padStart(2, '0')},${Math.floor((s % 1) * 10)} · ${EN ? 'frame' : 'quadro'} ${Math.round(f)}/${QUADROS}`;
  }
  // arrastar a agulha (em qualquer ponto das trilhas)
  let arrastando = false;
  const irPara = (e) => { const r = trilhas.getBoundingClientRect(), base = r.left + 76; q = Math.max(0, Math.min(QUADROS, ((e.clientX - base) / (r.right - base)) * QUADROS)); quadro(q); };
  trilhas.addEventListener('pointerdown', (e) => { arrastando = true; manual = true; tocando = false; atualizarPlay(); trilhas.setPointerCapture(e.pointerId); irPara(e); });
  trilhas.addEventListener('pointermove', (e) => arrastando && irPara(e));
  trilhas.addEventListener('pointerup', () => (arrastando = false));
  const atualizarPlay = () => { play.textContent = tocando ? '❚❚' : '▶'; play.setAttribute('aria-label', tocando ? (EN ? 'Pause' : 'Pausar') : (EN ? 'Play' : 'Tocar')); };
  play.addEventListener('click', () => { tocando = !tocando; if (tocando && q >= QUADROS) q = 0; atualizarPlay(); });
  gMarca.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { manual = true; marca = b.dataset.m; cena(); } });
  gForm.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { manual = true; formato = b.dataset.fo; cena(); } });
  new ResizeObserver(encaixar).observe(area);
  cena(); atualizarPlay();
  if (calmo) { q = 100; quadro(q); return; }
  let vis = false, ult = 0;
  new IntersectionObserver(([e]) => (vis = e.isIntersecting)).observe(palco);
  const sinal = SINAL;
  const passo = (t) => {
    if (sinal.parado) return;
    requestAnimationFrame(passo);
    const dt = Math.min(100, t - ult); ult = t;
    if (!vis || !tocando) return;
    q += (dt / 1000) * FPS;
    if (q > QUADROS) {
      q = 0; voltas++;
      // sozinho, a cada volta troca a marca, e a cada três troca o formato: o mesmo roteiro em todo lugar
      if (!manual) { const ms = Object.keys(MARCAS); marca = ms[(ms.indexOf(marca) + 1) % ms.length]; if (voltas % 3 === 0) { const fs = Object.keys(FORMATOS); formato = fs[(fs.indexOf(formato) + 1) % fs.length]; } cena(); }
    }
    quadro(q);
  };
  requestAnimationFrame(passo);
}

/* ═════════════ 3. Midfielder ═════════════ */
// recorte do mapa do MEI Place (rotas e portas reais de dados/meiplace.json, 05/12/2026)
const TELAS = { painel: 'Painel', negocio: 'Negócio', das: 'DAS', meumei: 'Meu MEI', governo: 'Governo', 'primeiros-passos': 'Primeiros passos', ferramentas: 'Ferramentas', estoque: 'Estoque', 'estoque-item': 'Item do estoque', 'estoque-importar': 'Importar estoque', rumo: 'Rumo ao teto', clientes: 'Clientes', recebimento: 'Recebimento', orcamentos: 'Orçamentos', orcamento: 'Orçamento', 'orcamento-editar': 'Editar orçamento', agenda: 'Agenda', perfil: 'Perfil' };
const PORTAS = 'estoque estoque-importar|estoque-importar ferramentas|estoque-importar painel|orcamento-editar orcamentos|orcamento orcamento-editar|orcamento-editar painel|ferramentas orcamento-editar|negocio primeiros-passos|ferramentas primeiros-passos|estoque estoque-item|estoque-item ferramentas|estoque-item painel|ferramentas painel|agenda ferramentas|estoque ferramentas|ferramentas rumo|ferramentas orcamentos|painel recebimento|ferramentas recebimento|orcamento orcamentos|agenda orcamentos|estoque orcamentos|orcamentos painel|ferramentas orcamento|orcamento painel|clientes ferramentas|clientes painel|agenda estoque|estoque painel|governo meumei|das governo|governo negocio|ferramentas governo|negocio perfil|ferramentas negocio|negocio painel|meumei negocio|das meumei|ferramentas meumei|das painel|governo painel|meumei painel|painel primeiros-passos|painel perfil|perfil primeiros-passos|ferramentas perfil|agenda painel|orcamentos rumo|estoque rumo|agenda rumo|das negocio|das ferramentas'.split('|').map((p) => p.split(' '));
const PECAS_PT = [
  ['Dados do MEI', 'useMei.ts', ['primeiros-passos', 'governo', 'meumei', 'painel', 'das'], 21],
  ['Estoque', 'estoque.ts', ['estoque-importar', 'estoque-item', 'ferramentas', 'estoque', 'rumo'], 20],
  ['Orçamentos', 'useOrcamentos.ts', ['orcamento-editar', 'orcamento', 'orcamentos'], 8],
  ['Clientes', 'useClients.ts', ['orcamento-editar', 'recebimento', 'clientes'], 16],
];
function mapa(raiz) {
  const PECAS = EN ? PECAS_PT.map(([n, ...r], i) => [['MEI data', 'Inventory', 'Quotes', 'Clients'][i] ?? n, ...r]) : PECAS_PT;
  const palco = raiz.querySelector('.f-palco'), svg = palco.querySelector('.f-svg'), info = palco.querySelector('.f-info'), caixa = palco.querySelector('.f-pecas');
  caixa.insertAdjacentHTML('beforeend', PECAS.map(([n], i) => `<button data-p="${i}" aria-pressed="false">${n}</button>`).join(''));
  const bts = [...caixa.querySelectorAll('button')];
  const NS = 'http://www.w3.org/2000/svg', el = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const ids = Object.keys(TELAS);
  const nos = ids.map((id, i) => ({ id, nome: TELAS[id], x: 0, y: 0, vx: 0, vy: 0, w: 0, a: (i / ids.length) * Math.PI * 2 }));
  const porId = Object.fromEntries(nos.map((n) => [n.id, n]));
  const arestas = PORTAS.map(([a, b]) => ({ a: porId[a], b: porId[b] }));
  let W = 0, H = 0, peca = null, tela = null, energia = 1, manual = false;
  const gArestas = el('g', {}), gPeca = el('g', {}), gNos = el('g', {});
  svg.append(gArestas, gPeca, gNos);
  arestas.forEach((r) => (r.el = gArestas.appendChild(el('line', { class: 'f-ar' }))));
  nos.forEach((n) => {
    n.g = gNos.appendChild(el('g', { class: 'f-no', tabindex: '0', role: 'button', 'aria-label': n.nome }));
    n.r = n.g.appendChild(el('rect', { rx: 8, height: 30, y: -15 }));
    n.t = n.g.appendChild(el('text', { y: 5, 'text-anchor': 'middle' })); n.t.textContent = n.nome;
  });
  const noPeca = { g: gPeca.appendChild(el('g', { class: 'f-peca' })), x: 0, y: 0, vx: 0, vy: 0, w: 0 };
  noPeca.r = noPeca.g.appendChild(el('rect', { rx: 4, height: 34, y: -17 })); noPeca.t = noPeca.g.appendChild(el('text', { y: 5, 'text-anchor': 'middle' }));
  let fios = [];

  function medir() {
    const r = svg.getBoundingClientRect(); W = r.width; H = r.height; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    nos.forEach((n) => { n.w = n.t.getComputedTextLength() + 24; n.r.setAttribute('width', n.w); n.r.setAttribute('x', -n.w / 2); if (!n.x) { n.x = W / 2 + Math.cos(n.a) * W * 0.3; n.y = H / 2 + Math.sin(n.a) * H * 0.3; } });
    energia = 1;
  }
  function escolherPeca(i) {
    peca = i; tela = null;
    bts.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    fios.forEach((f) => f.el.remove()); fios = [];
    if (i == null) { noPeca.g.style.display = 'none'; desenhar(); return; }
    const [nome, arq, telas, testes] = PECAS[i];
    noPeca.t.textContent = arq; noPeca.w = noPeca.t.getComputedTextLength() + 26; noPeca.r.setAttribute('width', noPeca.w); noPeca.r.setAttribute('x', -noPeca.w / 2);
    noPeca.g.style.display = ''; noPeca.x = W / 2; noPeca.y = H / 2; noPeca.vx = noPeca.vy = 0;
    fios = telas.map((id) => ({ a: noPeca, b: porId[id], el: gArestas.appendChild(el('line', { class: 'f-fio' })) }));
    info.innerHTML = EN ? `<b>${nome}</b> changes <b>${telas.length} screens</b> in this slice · <b>${testes}</b> test files cover them`
      : `<b>${nome}</b> muda <b>${telas.length} telas</b> deste recorte · <b>${testes}</b> arquivos de teste passam por elas`;
    energia = 1; desenhar();
  }
  function escolherTela(n) {
    tela = n; peca = null; bts.forEach((b) => b.setAttribute('aria-pressed', 'false'));
    fios.forEach((f) => f.el.remove()); fios = []; noPeca.g.style.display = 'none';
    const viz = arestas.filter((r) => r.a === n || r.b === n);
    info.innerHTML = `<b>${n.nome}</b> · ${viz.length} ${EN ? 'links in this slice' : 'portas neste recorte'}`;
    desenhar();
  }
  function desenhar() {
    const acesos = peca != null ? new Set(PECAS[peca][2]) : tela ? new Set([tela.id, ...arestas.filter((r) => r.a === tela || r.b === tela).map((r) => (r.a === tela ? r.b.id : r.a.id))]) : null;
    nos.forEach((n) => { n.g.classList.toggle('aceso', !!acesos?.has(n.id)); n.g.classList.toggle('apagado', !!acesos && !acesos.has(n.id)); n.g.classList.toggle('foco', tela === n); });
    arestas.forEach((r) => { const liga = tela && (r.a === tela || r.b === tela); r.el.classList.toggle('liga', !!liga); r.el.classList.toggle('apagado', !!acesos && !liga); });
  }
  // física: molas nas portas, repulsão entre telas, tudo dentro do quadro
  function passo(escrever = true) {
    const todos = noPeca.g.style.display === 'none' ? nos : [...nos, noPeca];
    for (let i = 0; i < todos.length; i++) for (let j = i + 1; j < todos.length; j++) {
      const a = todos[i], b = todos[j]; let dx = b.x - a.x, dy = b.y - a.y; const d2 = dx * dx + dy * dy + 0.01, d = Math.sqrt(d2);
      const min = (a.w + b.w) / 2 + 8, f = (2600 / d2) + (Math.abs(dy) < 36 && Math.abs(dx) < min ? (min - Math.abs(dx)) * 0.04 : 0);
      dx /= d; dy /= d; a.vx -= dx * f; a.vy -= dy * f; b.vx += dx * f; b.vy += dy * f;
    }
    const mola = (a, b, L, k) => { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - L) * k; a.vx += (dx / d) * f; a.vy += (dy / d) * f; b.vx -= (dx / d) * f; b.vy -= (dy / d) * f; };
    arestas.forEach((r) => mola(r.a, r.b, Math.min(W, H) * 0.3, 0.004));
    fios.forEach((r) => mola(r.a, r.b, Math.min(W, H) * 0.2, 0.02));
    for (const n of todos) {
      if (n === arrastado) { n.vx = n.vy = 0; continue; }
      n.vx += (W / 2 - n.x) * 0.0016; n.vy += (H / 2 - n.y) * 0.0024;
      n.vx *= 0.82; n.vy *= 0.82; n.x += n.vx * energia; n.y += n.vy * energia;
      n.x = Math.max(n.w / 2 + 6, Math.min(W - n.w / 2 - 6, n.x)); n.y = Math.max(22, Math.min(H - 22, n.y));
    }
    energia = Math.max(calmo ? 0 : 0.18, energia * 0.995);
    if (escrever) posicionar(todos);
  }
  // as posições vão para o SVG: cada escrita faz o navegador recalcular e repintar o mapa
  function posicionar(todos = noPeca.g.style.display === 'none' ? nos : [...nos, noPeca]) {
    for (const n of todos) n.g.setAttribute('transform', `translate(${n.x.toFixed(1)},${n.y.toFixed(1)})`);
    for (const r of [...arestas, ...fios]) { r.el.setAttribute('x1', r.a.x); r.el.setAttribute('y1', r.a.y); r.el.setAttribute('x2', r.b.x); r.el.setAttribute('y2', r.b.y); }
  }
  // arrastar uma tela; um toque sem arrastar mostra as portas dela
  let arrastado = null, ini = null;
  svg.addEventListener('pointerdown', (e) => {
    const g = e.target.closest('.f-no'); if (!g) return;
    arrastado = nos.find((n) => n.g === g); ini = [e.clientX, e.clientY]; svg.setPointerCapture(e.pointerId); manual = true; energia = 1;
  });
  svg.addEventListener('pointermove', (e) => { if (!arrastado) return; const r = svg.getBoundingClientRect(); arrastado.x = e.clientX - r.left; arrastado.y = e.clientY - r.top; energia = 1; });
  svg.addEventListener('pointerup', (e) => { if (arrastado && Math.hypot(e.clientX - ini[0], e.clientY - ini[1]) < 6) escolherTela(arrastado); arrastado = null; });
  gNos.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { const n = nos.find((x) => x.g === e.target); if (n) { manual = true; escolherTela(n); e.preventDefault(); } } });
  bts.forEach((b, i) => b.addEventListener('click', () => { manual = true; escolherPeca(peca === i ? null : i); }));
  new ResizeObserver(medir).observe(svg);
  medir();
  // a montagem acontece antes de aparecer (o mapa já entra organizado), em fatias com o navegador livre: as 600
  // rodadas de uma vez travavam a rolagem no celular (~220 ms). Se ele aparecer antes, termina na hora.
  // Nas rodadas só a conta anda; o SVG recebe as posições uma vez, no fim (escrever a cada rodada fazia o
  // navegador repintar o mapa milhares de vezes no meio da rolagem, e a página chegava em branco no celular)
  const sinal = SINAL;
  let assentar = 600;
  const umaRodada = () => { passo(false); assentar--; if (assentar === 200) escolherPeca(0); if (!assentar) posicionar(); };
  const fatia = () => {
    if (sinal.parado) return;
    const ate = performance.now() + 8;
    while (assentar > 0 && performance.now() < ate) umaRodada();
    if (assentar > 0) ocioso(fatia);
  };
  ocioso(fatia);
  if (calmo) return;
  // o relógio da troca de peça só anda com o mapa em vista (ms): na volta, continua de onde parou
  let vis = false, relogio = 0, ult = 0, proxima = 4500;
  // fora de vista, o tracejado dos fios também para (ele repinta o mapa a cada quadro)
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; palco.classList.toggle('fora', !vis); }).observe(palco);
  const laco = (t) => {
    if (sinal.parado) return;
    requestAnimationFrame(laco);
    if (!vis) { ult = t; return; }
    while (assentar > 0) umaRodada();
    relogio += Math.min(50, Math.max(0, t - ult)); ult = t;
    if (!manual && relogio > proxima) { proxima = relogio + 4500; escolherPeca(((peca ?? -1) + 1) % PECAS.length); }
    passo();
  };
  requestAnimationFrame(laco);
}

/** Faz depois, com o navegador livre (o trabalho pesado não cai no meio de uma rolagem). */
const ocioso = (f) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(f, { timeout: 1200 }) : setTimeout(f, 80));
/** O desligamento da leva atual: os laços checam a cada quadro (ao sair da página, nada fica rodando escondido). */
let SINAL = { parado: false };
/** Liga as três ferramentas dentro de `raiz`, depois das fontes (o nome e o card são medidos com elas). Devolve o desligar. */
export function ligarFerramentas(raiz, idioma) {
  const sinal = { parado: false };
  EN = idioma === 'en';
  const cs = getComputedStyle(raiz);
  FJ = cs.getPropertyValue('--f-jakarta').trim() || FJ; FA = cs.getPropertyValue('--font-archivo').trim() || FA;
  // as fontes dos produtos não vêm de antemão: pede as que o canvas mede antes de montar as formas
  Promise.all([document.fonts.load(`800 20px ${FJ}`, 'R$ 16,4 mil'), document.fonts.load(`850 20px ${FA}`, 'GUILHERME')]).catch(() => {}).then(() => document.fonts.ready).then(() => {
    if (sinal.parado) return;
    SINAL = sinal;
    // uma ferramenta por vez, cada uma com o navegador livre
    ocioso(() => { if (sinal.parado) return; SINAL = sinal; particulas(raiz.querySelector('[data-ars="particulas"]'));
      ocioso(() => { if (sinal.parado) return; SINAL = sinal; motion(raiz.querySelector('[data-ars="motion"]'));
        ocioso(() => { if (sinal.parado) return; SINAL = sinal; mapa(raiz.querySelector('[data-ars="mapa"]')); }); }); });
  });
  return () => { sinal.parado = true; };
}
