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
 * ladrilho no papel, um grão nas letras, um esfumado no fundo escuro), com um brilho verde que se apaga: o card aparece exatamente onde
 * as partículas chegam e só ali. Quando todas pousaram, a máscara fecha os últimos poros, o bloco de verdade
 * aparece por baixo e a textura sai (as duas coincidem: a troca não se vê).
 *
 * Quando monta: um bloco que já está na metade de cima da tela ao abrir (o topo, no computador) começa
 * sozinho; os outros começam quando aparecem (35% à vista). A rolagem só dispara: depois de começar, a
 * montagem segue até o fim no próprio tempo (~3 s), sem travar se o dedo parar.
 * Sem WebGL ou com movimento reduzido: nada disso; os blocos aparecem prontos.
 */

/**
 * Os jeitos de montar (o atributo data-particulas do bloco escolhe; vazio = pouso). Ensaio de 07/12/2026:
 *  - pouso: o card aparece onde cada partícula pousa (ladrilho no papel, grão nas letras, esfumado no escuro);
 *  - leitura: as partículas viram uma linha de luz que desce e imprime o card nítido atrás dela;
 *  - planta: as partículas desenham o contorno e as letras (a planta do card); depois o card cobre de cima;
 *  - tear: as partículas correm linha por linha, da esquerda para a direita, tecendo o card.
 * A planta tem quatro jeitos de virar card: cobre (de cima para baixo), cresce (o card brota das linhas para
 * dentro), onda (um anel sai do meio e acende cada ponto ao passar) e pó (grãos sorteados, primeiro junto das linhas).
 */
type Modo = 'pouso' | 'escrita' | 'leitura' | 'tear' | 'planta' | 'planta-cresce' | 'planta-onda' | 'planta-po';
/**
 * O fundo ESCURO no pouso (atributo data-escuro; ensaio de 07/12/2026): o branco fica como está, o preto tem jeitos:
 *  - esfumado: manchas suaves meio transparentes (o atual; ele achou que parece falha);
 *  - nevoa: manchas bem largas e fracas, que se somam num escurecer liso, sem mancha;
 *  - grao: o esfumado, mas o preto só aparece em grãos de 1 px sorteados (areia escura);
 *  - frente: o preto sobe como uma maré lisa logo atrás das partículas que já pousaram, de cima para baixo.
 */
type Escuro = 'esfumado' | 'nevoa' | 'grao' | 'frente';
const ESCUROS: Escuro[] = ['nevoa', 'grao', 'frente'];
/** Frente: a altura de cada faixa contada (px) e quanto dela precisa ter pousado para a maré passar. */
const FAIXA = 6;
const FAIXA_CHEIA = 0.8;
const MODOS: Modo[] = ['escrita', 'leitura', 'tear', 'planta', 'planta-cresce', 'planta-onda', 'planta-po'];
const ePlanta = (b: Bloco) => b.modo.startsWith('planta');
/** Os modos em que a partícula pousa e carimba a máscara. */
const carimba = (b: Bloco) => b.modo === 'pouso' || b.modo === 'escrita';
/**
 * ESCRITA (07/12/2026): para as peças escuras (a etiqueta preta, o cartão do contato). O fundo escuro não é montado
 * (pedaço de preto liso sempre aparece): a peça entra INTEIRA e vazia, descendo pelo cordão e balançando até parar,
 * e as partículas escrevem o conteúdo nela (letras, furo, barras). Dentro de outro bloco, ela começa sozinha quando
 * o de fora termina; sozinha, espera o toque como os outros.
 */
const PENDURA = 1.1; // quanto o balanço leva para assentar (s)
/**
 * PENDURADA (data-pendurada, ensaio de 07/12/2026): a peça escrita já está lá desde que a página abre, parada e
 * vazia (o CSS mostra o fundo dela e esconde o conteúdo); nada desce, as partículas só escrevem.
 * CHEGADA DE FORA (data-chegada="fora"): sem redemoinho e sem toque; as partículas entram de fora da tela,
 * cada uma na sua vez, e vão direto para o seu ponto.
 */
/**
 * PASSEIO (data-chegada="segurar", ensaio de 07/12/2026): as partículas passeiam pela tela na corrente (abaixo), levadas pelo
 * fluxo; o mouse puxa de leve as que estão perto. SEGURAR o card chama: elas se juntam em volta do dedo e
 * entram no card na ordem (a folha, depois a etiqueta), e a montagem anda só enquanto a pessoa segura. Soltou,
 * para: quem já foi chamada termina de pousar, o resto volta a passear.
 */
const PASSEIO = { vel: 0.8 };
/**
 * A CORRENTE do passeio (07/12/2026): o caos da forja do Orquestrador (metropolis/forge.ts), em 2D. As
 * partículas seguem o rotacional de um ruído simplex em duas escalas, que muda devagar; a velocidade vai até
 * o campo com atraso (inércia), e é isso que desenha as faixas de luz independentes. Nascem em nuvens pequenas
 * pela tela, que a corrente estica em fitas (nem soltas, nem espalhadas por igual). O PONTEIRO é o atrator da
 * forja: segurando, captura quem está perto em órbitas de raios variados (anéis em camadas, não um nó) e puxa
 * o resto de longe; no mouse, sem segurar, puxa de leve.
 */
const CORRENTE = {
  /** px por unidade da forja (lá, a tela tem ~10 unidades de largura). */
  unidade: () => Math.max(60, innerWidth / 10),
  raio: 0.6, // o raio do atrator (unidades)
};
// ruído simplex 3D (Gustavson): o mesmo do shader da forja
const GRAD3 = new Float32Array([1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1, 0, 1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, -1, 0, 1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1]);
const PERM = (() => {
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  const t = new Uint8Array(512);
  for (let i = 0; i < 512; i++) t[i] = p[i & 255];
  return t;
})();
function snoise(x: number, y: number, z: number) {
  const F3 = 1 / 3;
  const G3 = 1 / 6;
  const s = (x + y + z) * F3;
  const i = Math.floor(x + s);
  const j = Math.floor(y + s);
  const k = Math.floor(z + s);
  const t = (i + j + k) * G3;
  const x0 = x - i + t;
  const y0 = y - j + t;
  const z0 = z - k + t;
  let i1, j1, k1, i2, j2, k2;
  if (x0 >= y0) {
    if (y0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 1; k2 = 0; } else if (x0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 0; k2 = 1; } else { i1 = 0; j1 = 0; k1 = 1; i2 = 1; j2 = 0; k2 = 1; }
  } else if (y0 < z0) { i1 = 0; j1 = 0; k1 = 1; i2 = 0; j2 = 1; k2 = 1; } else if (x0 < z0) { i1 = 0; j1 = 1; k1 = 0; i2 = 0; j2 = 1; k2 = 1; } else { i1 = 0; j1 = 1; k1 = 0; i2 = 1; j2 = 1; k2 = 0; }
  const x1 = x0 - i1 + G3, y1 = y0 - j1 + G3, z1 = z0 - k1 + G3;
  const x2 = x0 - i2 + 2 * G3, y2 = y0 - j2 + 2 * G3, z2 = z0 - k2 + 2 * G3;
  const x3 = x0 - 1 + 3 * G3, y3 = y0 - 1 + 3 * G3, z3 = z0 - 1 + 3 * G3;
  const ii = i & 255, jj = j & 255, kk = k & 255;
  const canto = (g: number, a: number, b: number, c: number) => {
    let q = 0.6 - a * a - b * b - c * c;
    if (q < 0) return 0;
    q *= q;
    const o = (g % 12) * 3;
    return q * q * (GRAD3[o] * a + GRAD3[o + 1] * b + GRAD3[o + 2] * c);
  };
  return 32 * (
    canto(PERM[ii + PERM[jj + PERM[kk]]], x0, y0, z0) +
    canto(PERM[ii + i1 + PERM[jj + j1 + PERM[kk + k1]]], x1, y1, z1) +
    canto(PERM[ii + i2 + PERM[jj + j2 + PERM[kk + k2]]], x2, y2, z2) +
    canto(PERM[ii + 1 + PERM[jj + 1 + PERM[kk + 1]]], x3, y3, z3)
  );
}
/** O rotacional 2D de ψ = snoise (curl2 da forja): (∂ψ/∂y, −∂ψ/∂x). */
function curl2(x: number, y: number, z: number, saida: { x: number; y: number }) {
  const E = 0.07;
  const n0 = snoise(x, y, z);
  saida.x = (snoise(x, y + E, z) - n0) / E;
  saida.y = -(snoise(x + E, y, z) - n0) / E;
}
/** A corrente no ponto (px da tela) e no tempo: a velocidade-alvo, em px/s. */
const auxC = { x: 0, y: 0 };
function corrente(X: number, Y: number, t: number, saida: { x: number; y: number }) {
  const u = CORRENTE.unidade();
  const px = X / u;
  const py = Y / u;
  curl2(px * 0.24, py * 0.24, t * 0.08, auxC);
  let vx = auxC.x;
  let vy = auxC.y;
  curl2(px * 0.55 + 3.1, py * 0.55 + 3.1, t * 0.13, auxC);
  vx += auxC.x * 0.5;
  vy += auxC.y * 0.5;
  saida.x = vx * 0.55 * u;
  saida.y = vy * 0.55 * u;
}
/**
 * A mesma corrente, numa grade (um nó a cada CAMPO_PASSO px do quadro): 2 ruídos por nó em vez de 6 por partícula,
 * e cada partícula só interpola os 4 nós em volta. A grade é refeita a cada poucos quadros (a corrente muda devagar).
 * ψ = n1/0,24 + 0,5·n2/0,55 (em unidades da forja); a velocidade é o rotacional dela, igual a corrente().
 */
const CAMPO_PASSO = 20;
const CAMPO_MARGEM = 80;
const campo = { nx: 0, ny: 0, w: -1, h: -1, feito: -1, psi: new Float32Array(0), vx: new Float32Array(0), vy: new Float32Array(0) };
function montarCampo(W: number, H: number, t: number) {
  const u = CORRENTE.unidade();
  const h = CAMPO_PASSO;
  const nx = Math.ceil((W + 2 * CAMPO_MARGEM) / h) + 1;
  const ny = Math.ceil((H + 2 * CAMPO_MARGEM) / h) + 1;
  if (nx * ny > campo.psi.length) {
    campo.psi = new Float32Array(nx * ny);
    campo.vx = new Float32Array(nx * ny);
    campo.vy = new Float32Array(nx * ny);
  }
  campo.nx = nx; campo.ny = ny; campo.w = W; campo.h = H;
  const { psi, vx, vy } = campo;
  const t1 = t * 0.08;
  const t2 = t * 0.13;
  for (let j = 0; j < ny; j++) {
    const py = (j * h - CAMPO_MARGEM) / u;
    for (let i = 0; i < nx; i++) {
      const px = (i * h - CAMPO_MARGEM) / u;
      psi[j * nx + i] = snoise(px * 0.24, py * 0.24, t1) / 0.24 + (0.5 * snoise(px * 0.55 + 3.1, py * 0.55 + 3.1, t2)) / 0.55;
    }
  }
  const k = (0.55 * u * u) / h; // 0,55·u · dψ/d(px/u), com a diferença em px
  for (let j = 0; j < ny; j++) {
    const ja = j > 0 ? j - 1 : j, jb = j < ny - 1 ? j + 1 : j;
    for (let i = 0; i < nx; i++) {
      const ia = i > 0 ? i - 1 : i, ib = i < nx - 1 ? i + 1 : i;
      vx[j * nx + i] = ((psi[jb * nx + i] - psi[ja * nx + i]) / (jb - ja)) * k;
      vy[j * nx + i] = (-(psi[j * nx + ib] - psi[j * nx + ia]) / (ib - ia)) * k;
    }
  }
}
/** A corrente lida da grade; false se o ponto está fora dela (aí vale a conta direta). */
function correnteCampo(X: number, Y: number, saida: { x: number; y: number }) {
  const fx = (X + CAMPO_MARGEM) / CAMPO_PASSO;
  const fy = (Y + CAMPO_MARGEM) / CAMPO_PASSO;
  const i = Math.floor(fx);
  const j = Math.floor(fy);
  if (i < 0 || j < 0 || i >= campo.nx - 1 || j >= campo.ny - 1) return false;
  const a = fx - i, c = fy - j, n = campo.nx, o = j * n + i;
  const { vx, vy } = campo;
  saida.x = (vx[o] * (1 - a) + vx[o + 1] * a) * (1 - c) + (vx[o + n] * (1 - a) + vx[o + n + 1] * a) * c;
  saida.y = (vy[o] * (1 - a) + vy[o + 1] * a) * (1 - c) + (vy[o + n] * (1 - a) + vy[o + n + 1] * a) * c;
  return true;
}
/** A viagem de fora até o card: um tempo-base mais o que a distância pede (s por px), e o quanto o caminho curva. */
const VIAGEM = { base: 0.55, porPx: 1 / 900, curva: 0.35 };
const pendura = (b: Bloco, tau: number) => {
  if (b.pendurada) return { fundo: 1, giro: 0, dy: 0 };
  if (tau < 0) return { fundo: 0, giro: 0, dy: 0 };
  // o tamanho manda no balanço: a etiqueta pequena gira mais; o cartão largo, quase nada
  const amp = 0.13 * Math.min(1, 240 / Math.max(1, b.L));
  return {
    fundo: Math.min(1, tau / 0.12),
    giro: amp * Math.exp(-3.4 * tau) * Math.cos(9 * tau),
    dy: -34 * Math.exp(-10 * tau),
  };
};
/** O número do modo no shader do cartão (0 = a máscara dos carimbos). */
const NUM_MODO: Record<Modo, number> = { pouso: 0, escrita: 0, leitura: 1, planta: 1, tear: 2, 'planta-cresce': 3, 'planta-onda': 4, 'planta-po': 5 };
/** Leitura e tear: antes de o trabalho começar, as partículas saem do redemoinho e se juntam no ponto de partida
 *  (a linha no alto, ou a ponta esquerda de cada fio). Sem isso o card corria na frente delas. */
const REUNIR = 0.6;
/** Leitura: quanto a linha leva do alto ao pé (s). */
const LEITURA = 1.8;
/** Planta: o desenho pronto fica aceso PLANTA_SEGURA s; o card cobre em PLANTA_COBRE s, com borda macia. */
const PLANTA_SEGURA = 0.5;
const PLANTA_COBRE = 0.9;
const PLANTA_BORDA = 0.14;
/** Tear: a altura de cada fio (px), o atraso entre um fio e o seguinte e quanto cada um leva (s). */
const FIO_H = 18;
const FIO_ATRASO = 0.06;
const FIO_DUR = 0.55;
/** Quanto a luz leva para se apagar depois de terminar o trabalho (leitura e tear, s). */
const APAGA = 0.45;
const suave = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
/** O tempo total da montagem depois do toque (leitura e tear). */
const duracao = (b: Bloco) => REUNIR + (b.modo === 'leitura' ? LEITURA : Math.ceil(b.A / FIO_H) * FIO_ATRASO + FIO_DUR);
/** Leitura e tear: a cabeça do trabalho segue a partícula com este ritmo (1/s): chega rápido sem dar salto. */
const SEGUE = 22;

interface Bloco {
  modo: Modo;
  /** O bloco de fora, quando este está dentro de outro (a etiqueta dentro da prancheta). */
  pai: Bloco | null;
  /** Escrita: o ponto de onde a peça pende (o alto do cordão), na área pintada, e o estado do balanço. */
  pvx: number;
  pvy: number;
  pend: { fundo: number; giro: number; dy: number };
  /** Já pendurada desde o começo (só é escrita). */
  pendurada: boolean;
  /** As partículas entram de fora da tela (sem redemoinho, sem toque). */
  chegada: boolean;
  /** PASSEIO: soltas pela tela até a pessoa segurar o card; o relógio da montagem só anda enquanto ela segura. */
  passeio: boolean;
  relogio: number;
  /** Onde o bloco está na tela neste quadro (o passeio anda em coordenadas da tela). */
  telaX: number;
  telaY: number;
  /** Chegada: de onde cada uma sai, o ponto que curva o caminho e quanto a viagem dura (s). */
  sx: Float32Array;
  sy: Float32Array;
  kx: Float32Array;
  ky: Float32Array;
  dur: Float32Array;
  /** Passeio: quando cada uma foi chamada (s do relógio do bloco). */
  parte: Float32Array;
  /** Passeio: a onda de cada uma, onde está ao longo dela (0 a 1) e de que lado da linha (−1 a 1). */
  onda: Uint8Array;
  ao: Float32Array;
  lado: Float32Array;
  /** Passeio: quando cada uma entra na tela (s) e por onde (a direção, para dentro). */
  nasce: Float32Array;
  ex: Float32Array;
  ey: Float32Array;
  /** Um número sorteado por partícula: o monitor de desempenho deixa ativas só as de sorte abaixo da fração. */
  sorte: Float32Array;
  /** Passeio: 0 passeando, 1 saindo do quadro (o monitor a tirou), 2 fora (inativa), 3 voltando para dentro. */
  rumo: Uint8Array;
  /** Quanto o bloco andou na tela desde o quadro anterior (a rolagem): o passeio fica preso à TELA, não à página. */
  dTelaX: number;
  dTelaY: number;
  /** Escrita: a cor do fundo da peça (0 a 1). */
  corFundo: number[];
  /** O desenho do bloco quando foi pintado (ver assinatura()). */
  assinatura: string;
  escuro: Escuro;
  /** Frente: quantas partículas cada faixa tem e quantas já pousaram; a maré (0 a 1) e a sua versão suavizada. */
  faixaTotal: Uint16Array;
  faixaPousou: Uint16Array;
  mare: number;
  /** Até onde o card já foi revelado de cima para baixo (0 a 1; leitura e planta). */
  corte: number;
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
  /** O que cada uma revela ao pousar: raio do grão (letra, fundo escuro) ou, negativo, o lado do ladrilho (papel). */
  raio: Float32Array;
  /** 1 = o carimbo é esfumado (fundo escuro): mancha suave, maior e meio transparente. */
  macio: Float32Array;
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
  /** O fluxo de cada uma, recalculado a cada dois quadros (ele é suave: a diferença não se vê). */
  fx: Float32Array;
  fy: Float32Array;
  quadros: number;
  /** Onde o bloco está na página (px de CSS): a posição na tela sai daqui e da rolagem, sem medir o layout. */
  px: number;
  py: number;
  /** Onde a área pintada começa em relação ao bloco (negativo quando algo transborda para cima ou para a esquerda). */
  ox: number;
  oy: number;
  gpu: { cartao: WebGLTexture; mascara: WebGLTexture; quadro: WebGLFramebuffer; distancia: WebGLTexture | null } | null;
  /** O tom de cada uma (0 verde escuro, 0,5 verde, 1 menta): a luz não é chapada. */
  tom: Float32Array;
  /** O raio da órbita de cada uma no redemoinho que espera (px de CSS, a partir do meio do bloco). */
  orb: Float32Array;
  /** Quando a pessoa mandou montar (s desde o início); Infinity = o redemoinho ainda espera o toque. */
  disparo: number;
  /** O toque que monta: um botão transparente sobre o bloco, com a etiqueta "Toque para montar". */
  botao: HTMLButtonElement | null;
  /** O último instante do relógio do bloco (s), para o toque saber quando a montagem começa. */
  agora: number;
}

/** No celular, menos: o quadro tem de caber no orçamento de um aparelho médio. */
const maxParticulas = () => (innerWidth < 700 ? 4500 : 10000);
/** Em quanto tempo as chamadas descem do alto ao pé do bloco. */
const DESCIDA = 1.8;
/** Fechar os últimos poros e trocar a textura pelo bloco de verdade (s). */
const FECHAR = 0.18;
const TROCAR = 0.3;
/** Quanto dura o brilho verde de quem acabou de pousar (s). */
const BRILHO = 0.35;
/** As duas passadas do traço: a aura (larga e fraca) e o fio. */
const AURA = { larg: 6, ganho: 0.05 };
const FIO = { larg: 1, ganho: 0.6 };
/** A faísca de quem é chamado: acende ao partir e se apaga em FAISCA s. */
const FAISCA = 0.3;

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
/**
 * O desenho do bloco em poucas medidas: o tamanho dele e onde estão os filhos e netos. Se mudar entre a pintura e
 * a montagem (uma folha de estilo que chegou depois, uma fonte), a pintura ficou velha e é refeita: senão o card
 * nasce no lugar antigo (mais em cima, cortado) e pula na troca para o de verdade.
 */
function assinatura(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  let s = `${Math.round(r.width)}x${Math.round(r.height)}`;
  for (const f of el.querySelectorAll(':scope > *, :scope > * > *')) {
    const q = f.getBoundingClientRect();
    s += `|${Math.round(q.left - r.left)},${Math.round(q.top - r.top)},${Math.round(q.width)},${Math.round(q.height)}`;
  }
  return s;
}

function pintar(el: HTMLElement, escala: number) {
  // a área pintada é a do bloco MAIS o que transborda dele (a etiqueta preta passa da folha para a direita e o
  // cordão sobe acima dela): recortada no bloco, ela montava menor e "crescia" na troca para o card de verdade
  const caixaBloco = el.getBoundingClientRect();
  let x0 = caixaBloco.left;
  let y0 = caixaBloco.top;
  let x1 = caixaBloco.right;
  let y1 = caixaBloco.bottom;
  for (const f of el.querySelectorAll('*')) {
    if (f.closest('[data-particulas]') !== el) continue;
    const q = f.getBoundingClientRect();
    if (!q.width || !q.height) continue;
    x0 = Math.min(x0, q.left); y0 = Math.min(y0, q.top); x1 = Math.max(x1, q.right); y1 = Math.max(y1, q.bottom);
  }
  // sem exagero: um enfeite muito para fora não pode fazer a pintura virar a página inteira
  const FOLGA = 160;
  x0 = Math.floor(Math.max(x0, caixaBloco.left - FOLGA));
  y0 = Math.floor(Math.max(y0, caixaBloco.top - FOLGA));
  x1 = Math.min(x1, caixaBloco.right + FOLGA);
  y1 = Math.min(y1, caixaBloco.bottom + FOLGA);
  const r = { left: x0, top: y0 };
  const L = Math.ceil(x1 - x0);
  const A = Math.ceil(y1 - y0);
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
    if (e !== el && e.hasAttribute('data-particulas')) return; // um bloco dentro deste é pintado por conta própria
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
  return { tela, mapa, L, A, ox: x0 - caixaBloco.left, oy: y0 - caixaBloco.top };
}

/**
 * Os destinos saem da própria pintura: o FUNDO (papel, bordas, a etiqueta preta; chamado primeiro) e as
 * LETRAS (chamadas logo depois, por cima). Uma célula só recebe partícula se tiver pixel do tipo certo:
 * fios de 1 px não se perdem entre as células.
 */
function amostrar(b: Bloco, pincel: Pincel) {
  const escala = Math.min(2, devicePixelRatio || 1);
  b.assinatura = assinatura(b.el);
  b.pend = { fundo: 0, giro: 0, dy: 0 };
  b.el.classList.add('mv-pintando'); // a pendurada esconde o conteúdo até ser escrita; a pintura precisa dele
  const { tela, mapa, L, A, ox, oy } = pintar(b.el, escala);
  b.el.classList.remove('mv-pintando');
  b.ox = ox;
  b.oy = oy;
  // o ponto de onde pende: o transform-origin da peça (no CSS, o alto do cordão)
  const origem = getComputedStyle(b.el).transformOrigin.split(' ').map(parseFloat);
  b.pvx = (origem[0] || 0) - ox;
  b.pvy = (origem[1] || 0) - oy;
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
  let distancia: Uint8Array | undefined;
  if (b.modo === 'escrita') {
    // ESCRITA: o fundo escuro não vira partícula (entra inteiro); o resto escuro mais claro (fio, número em cinza,
    // o furo) é conteúdo, como as letras. A cor média do fundo tapa o lugar das letras até elas serem escritas
    // (senão o lugar delas fica vazado e o branco da página aparece como letra)
    // a cor do fundo é a mais comum entre os escuros; só ela (e o que está a um fio dela) é fundo. A borda
    // suavizada das letras, o furo e os fios, mesmo escuros, são escritos (senão aparecem antes, como fantasma)
    const conta = new Map<number, number>();
    for (let k = 0, j = 0; j < tipo.length; k += 4, j++) {
      if (tipo[j] !== 3 || dados[k + 3] < 250) continue;
      const c = (dados[k] >> 2) << 12 | (dados[k + 1] >> 2) << 6 | dados[k + 2] >> 2;
      conta.set(c, (conta.get(c) ?? 0) + 1);
    }
    let dom = 0, max = -1;
    for (const [c, n] of conta) if (n > max) { max = n; dom = c; }
    const fr = ((dom >> 12) << 2) + 2, fg = (((dom >> 6) & 63) << 2) + 2, fb = ((dom & 63) << 2) + 2;
    for (let k = 0, j = 0; j < tipo.length; k += 4, j++) {
      if (tipo[j] !== 3) continue;
      const perto = Math.abs(dados[k] - fr) + Math.abs(dados[k + 1] - fg) + Math.abs(dados[k + 2] - fb) <= 12;
      if (perto) tipo[j] = 0; else { tipo[j] = 2; letra++; }
      escuro--;
    }
    b.corFundo = [fr / 255, fg / 255, fb / 255];
    papel = 0;
  }
  if (ePlanta(b)) {
    // a PLANTA: do papel e do escuro, só o contorno (onde o tipo muda); as letras inteiras
    const borda = new Uint8Array(L * A);
    papel = 0;
    escuro = 0;
    for (let y = 0; y < A; y++) {
      for (let x = 0; x < L; x++) {
        const j = y * L + x;
        const q = tipo[j];
        if (q !== 1 && q !== 3) continue;
        const muda = x === 0 || y === 0 || x === L - 1 || y === A - 1 || tipo[j - 1] !== q || tipo[j + 1] !== q || tipo[j - L] !== q || tipo[j + L] !== q;
        if (muda) { borda[j] = q; if (q === 1) papel++; else escuro++; }
      }
    }
    for (let j = 0; j < tipo.length; j++) if (tipo[j] !== 2) tipo[j] = borda[j];
    if (b.modo === 'planta-cresce' || b.modo === 'planta-po') {
      // quanto cada ponto está longe do desenho (busca em largura a partir de todas as linhas e letras)
      const d = new Int16Array(L * A).fill(-1);
      const fila = new Int32Array(L * A);
      let ini = 0;
      let fim = 0;
      for (let j = 0; j < tipo.length; j++) if (tipo[j]) { d[j] = 0; fila[fim++] = j; }
      let maior = 1;
      while (ini < fim) {
        const j = fila[ini++];
        const x = j % L;
        const v = d[j] + 1;
        if (x > 0 && d[j - 1] < 0) { d[j - 1] = v; fila[fim++] = j - 1; }
        if (x < L - 1 && d[j + 1] < 0) { d[j + 1] = v; fila[fim++] = j + 1; }
        if (j >= L && d[j - L] < 0) { d[j - L] = v; fila[fim++] = j - L; }
        if (j < L * (A - 1) && d[j + L] < 0) { d[j + L] = v; fila[fim++] = j + L; }
        if (v > maior) maior = v;
      }
      distancia = new Uint8Array(L * A);
      for (let j = 0; j < d.length; j++) distancia[j] = d[j] < 0 ? 255 : Math.round((d[j] / maior) * 255);
    }
  }
  const max = b.modo === 'escrita' ? Math.round(maxParticulas() * 0.55) : maxParticulas();
  const xs: number[] = [];
  const ys: number[] = [];
  const cxs: number[] = [];
  const cys: number[] = [];
  const raios: number[] = [];
  const vezes: number[] = [];
  /**
   * PAPEL em ladrilhos: cada partícula vai para o meio de uma célula e revela a célula inteira (um quadrado
   * sem fresta com o vizinho; branco sobre branco, o quadrado não se vê), fios de 1 px inclusive.
   * LETRAS em grãos: cada partícula vai para um pixel de letra da sua célula fina e revela um grão redondo.
   * FUNDO ESCURO em esfumados: manchas suaves e meio transparentes que se somam (no escuro, o ladrilho se
   * via: o card preto parecia montado em quadradinhos).
   */
  const macios: number[] = [];
  const grade = (qual: number, passo: number, depois: number, ladrilho: boolean, grao = 0.9, macio = 0) => {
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
          raios.push(ladrilho ? -(passo + 0.5) : passo * grao); // negativo: ladrilho quadrado com esse lado
          macios.push(macio);
          // escrita: saem quando a peça já quase assentou, e escrevem de cima para baixo mais depressa
          vezes.push(b.modo === 'escrita' ? (b.pendurada ? 0.1 : PENDURA * 0.5) + (py / A) * 0.9 + Math.random() * 0.14 : (py / A) * DESCIDA + Math.random() * 0.14 + depois);
          break;
        }
      }
    }
  };
  // o papel quase some no fundo claro: peças largas e poucas; o escuro, que se vê, em peças menores. Num bloco
  // quase todo escuro (a etiqueta do contato), o escuro ganha partículas até as células ficarem perto de 5 px
  const orcamentoEscuro = Math.max(max * 0.3, Math.min(max * 0.75, escuro / 25));
  if (ePlanta(b)) {
    // o contorno é uma linha: as células se contam pelo comprimento, não pela área
    grade(1, Math.max(2, Math.ceil(papel / (max * 0.15))), 0, false);
    grade(3, Math.max(2, Math.ceil(escuro / (max * 0.2))), 0.05, false);
  } else grade(1, Math.max(10, Math.ceil(Math.sqrt(papel / (max * 0.1)))), 0, true);
  // o escuro em ESFUMADOS (o ladrilho quadrado, e depois o grão, se viam montando o card preto): manchas
  // suaves de ~4 células, meio transparentes; somadas, o preto se condensa como névoa e nenhuma peça aparece
  if (!ePlanta(b)) {
    const passoEscuro = Math.max(4, Math.ceil(Math.sqrt(escuro / orcamentoEscuro)));
    if (b.escuro === 'nevoa') grade(3, passoEscuro, 0.05, false, 4, 2);
    else if (b.escuro === 'frente') grade(3, passoEscuro, 0.05, false, 0, 0); // voam e pousam, mas não carimbam: a maré revela
    else grade(3, passoEscuro, 0.05, false, 1.9, 1);
  }
  grade(2, Math.max(2, Math.ceil(Math.sqrt(letra / (max * 0.6)))), 0.15, false);

  const n = xs.length;
  pincel.soltar(b);
  Object.assign(b, {
    n, L, A,
    x: new Float32Array(n), y: new Float32Array(n), vx: new Float32Array(n), vy: new Float32Array(n),
    tx: Float32Array.from(xs), ty: Float32Array.from(ys), cx: Float32Array.from(cxs), cy: Float32Array.from(cys), raio: Float32Array.from(raios), macio: Float32Array.from(macios), vez: Float32Array.from(vezes),
    pousou: new Float32Array(n).fill(-1), novos: [], voando: n, fim: n ? -1 : 0,
    sorte: Float32Array.from({ length: n }, () => Math.random()),
    fx: new Float32Array(n), fy: new Float32Array(n), quadros: 0, orb: new Float32Array(n), tom: Float32Array.from({ length: n }, () => Math.random()),
  });
  // nascem num halo sobre o bloco, já girando para o mesmo lado: o redemoinho acontece onde o card vai aparecer
  const raio = Math.hypot(L, A) / 2;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = raio * (0.25 + Math.random() * 0.4);
    b.orb[i] = d;
    b.x[i] = L / 2 + Math.cos(a) * d;
    b.y[i] = A / 2 + Math.sin(a) * d;
    const giro = 30 + Math.random() * 40;
    b.vx[i] = -Math.sin(a) * giro;
    b.vy[i] = Math.cos(a) * giro;
  }
  if (b.passeio) espalharTela(b);
  else if (b.chegada) espalharFora(b);
  b.gpu = pincel.preparar(tela, L, A, distancia);
  b.faixaTotal = new Uint16Array(Math.ceil(A / FAIXA) + 1);
  b.faixaPousou = new Uint16Array(b.faixaTotal.length);
  for (let i = 0; i < n; i++) b.faixaTotal[Math.floor(b.ty[i] / FAIXA)]++;
  b.mare = 0;
  // leitura: todas partem juntas para a linha; tear: cada uma REUNIR s antes do seu fio começar
  if (b.modo === 'leitura') for (let i = 0; i < n; i++) b.vez[i] = Math.random() * 0.12;
  if (b.modo === 'tear') for (let i = 0; i < n; i++) b.vez[i] = Math.floor(b.ty[i] / FIO_H) * FIO_ATRASO + Math.random() * 0.08;
  b.amostrado = true;
}

/**
 * Chegada de fora: cada partícula espera fora da tela, numa das LATERAIS (a metade esquerda do card vem da
 * esquerda, a direita da direita, com algumas trocadas), mais ou menos na altura do seu ponto. Quando chega a
 * sua vez, atravessa a tela numa curva e freia ao chegar: dá para ver o fluxo vindo dos lados até o card.
 */
function espalharFora(b: Bloco) {
  const r = b.el.getBoundingClientRect();
  const sx = r.left + b.ox;
  const sy = r.top + b.oy;
  const W = innerWidth;
  const H = innerHeight;
  const n = b.n;
  b.sx = new Float32Array(n); b.sy = new Float32Array(n); b.kx = new Float32Array(n); b.ky = new Float32Array(n); b.dur = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const esquerda = (b.tx[i] < b.L / 2) !== (Math.random() < 0.12);
    const X = esquerda ? -(20 + Math.random() * 90) : W + 20 + Math.random() * 90;
    const alvoY = sy + b.ty[i];
    const Y = Math.max(-40, Math.min(H + 40, alvoY + (Math.random() - 0.5) * H * 0.55));
    const x0 = X - sx;
    const y0 = Y - sy;
    const dx = b.tx[i] - x0;
    const dy = b.ty[i] - y0;
    const d = Math.hypot(dx, dy);
    const desvio = (Math.random() - 0.5) * 2 * VIAGEM.curva * d;
    b.sx[i] = x0; b.sy[i] = y0;
    b.kx[i] = (x0 + b.tx[i]) / 2 - (dy / (d || 1)) * desvio;
    b.ky[i] = (y0 + b.ty[i]) / 2 + (dx / (d || 1)) * desvio;
    b.dur[i] = VIAGEM.base + d * VIAGEM.porPx + Math.random() * 0.25;
    b.x[i] = x0; b.y[i] = y0; b.vx[i] = 0; b.vy[i] = 0;
  }
}

/** Passeio: começam espalhadas pela tela inteira, já andando. */
function espalharTela(b: Bloco, t0 = 0, v: { x: number; y: number; w: number; h: number } = { x: 0, y: 0, w: innerWidth, h: innerHeight }) {
  // a montagem começa no primeiro toque (o alto do bloco pode ser só folga, sem nada para construir)
  let menor = Infinity;
  for (let i = 0; i < b.n; i++) menor = Math.min(menor, b.vez[i]);
  if (Number.isFinite(menor)) for (let i = 0; i < b.n; i++) b.vez[i] -= menor;
  const n = b.n;
  b.sx = new Float32Array(n); b.sy = new Float32Array(n); b.kx = new Float32Array(n); b.ky = new Float32Array(n);
  b.dur = new Float32Array(n); b.parte = new Float32Array(n);
  b.onda = new Uint8Array(n); b.ao = new Float32Array(n); b.lado = new Float32Array(n);
  b.nasce = new Float32Array(n); b.ex = new Float32Array(n); b.ey = new Float32Array(n);
  b.rumo = new Uint8Array(n);
  // A ENTRADA JÁ NO RITMO: cada fita nasce desenhada sobre uma linha da própria corrente. De um ponto dentro do
  // quadro, a linha é percorrida para trás até sair dele e seguir mais um trecho lá fora; as partículas ficam
  // nesse trecho de fora e, andando para a frente com a corrente, entram como faixa (não como nuvem solta)
  const r = b.el.getBoundingClientRect();
  const sx = r.left - v.x + b.ox;
  const sy = r.top - v.y + b.oy;
  const W = v.w;
  const H = v.h;
  const passo = 6;
  const aux = { x: 0, y: 0 };
  const fitas: { pts: number[]; esp: number }[] = [];
  const qFitas = Math.max(8, Math.round(n / 260));
  for (let f = 0; f < qFitas; f++) {
    let X = W * (0.08 + Math.random() * 0.84);
    let Y = H * (0.08 + Math.random() * 0.84);
    const pts: number[] = [];
    const lado = 90 + Math.random() * 320; // quanto da fita fica lá fora (o comprimento dela ao entrar)
    let fora = 0;
    for (let k = 0; k < 700 && fora < lado; k++) {
      corrente(X, Y, t0, aux);
      const vel = Math.hypot(aux.x, aux.y);
      if (vel < 1) break;
      X -= (aux.x / vel) * passo;
      Y -= (aux.y / vel) * passo;
      if (X < -6 || X > W + 6 || Y < -6 || Y > H + 6) { pts.push(X, Y); fora += passo; }
    }
    if (pts.length < 8) {
      // a linha girou presa lá dentro: entra reta por uma lateral
      const esq = f % 2 === 0;
      const y0 = H * (0.1 + Math.random() * 0.8);
      for (let k = 0; k < lado / passo; k++) pts.push(esq ? -8 - k * passo : W + 8 + k * passo, y0);
    }
    fitas.push({ pts, esp: 3 + Math.random() * 9 });
  }
  for (let i = 0; i < n; i++) {
    const ft = fitas[i % fitas.length];
    const k = Math.floor(Math.random() * (ft.pts.length / 2));
    const k2 = Math.min(ft.pts.length / 2 - 1, k + 1);
    const tx = ft.pts[k2 * 2] - ft.pts[k * 2];
    const ty = ft.pts[k2 * 2 + 1] - ft.pts[k * 2 + 1];
    const tl = Math.hypot(tx, ty) || 1;
    const lat = (Math.random() + Math.random() - 1) * ft.esp;
    const X = ft.pts[k * 2] - (ty / tl) * lat;
    const Y = ft.pts[k * 2 + 1] + (tx / tl) * lat;
    b.x[i] = X - sx;
    b.y[i] = Y - sy;
    corrente(X, Y, t0, aux);
    b.vx[i] = aux.x;
    b.vy[i] = aux.y;
    b.nasce[i] = t0 - 1; // já nascidas: estão fora do quadro, e entram no ritmo da corrente
    b.ex[i] = 0; // 0 = ainda não entrou (fora do quadro, a contenção não puxa: ela segue a linha)
    b.ao[i] = Math.random(); // o "h" da forja: o raio da órbita e o eixo de cada uma
  }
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
  // um rótulo de sistema ([data-cifra]) ainda se decifrando sairia embaralhado na pintura
  const cifrando = [...el.querySelectorAll<HTMLElement>('[data-cifra][aria-label]')].some((c) => !c.textContent?.includes(c.getAttribute('aria-label')!));
  if (cifrando) return true;
  return document.getAnimations().some((a) => {
    const alvo = (a.effect as KeyframeEffect | null)?.target;
    if (!alvo || !(alvo === el || alvo.contains(el)) || a.playState !== 'running') return false;
    return Number.isFinite(Number(a.effect!.getComputedTiming().endTime));
  });
}

/**
 * O desenho na GPU: três programas pequenos.
 *  - TRAÇOS: cada partícula manda só posição, velocidade e brilho (7 números); a GPU monta o traço sozinha
 *    (dois triângulos por instância, transparência da ponta à cauda). O brilho de quem pousou vem pelo mesmo
 *    caminho, como um traço parado;
 *  - MÁSCARA: cada partícula que pousa carimba um grão ou um ladrilho numa textura do tamanho do bloco;
 *  - CARTÃO: a pintura do bloco, mostrada só onde a máscara já foi carimbada.
 */
function criarPincel(tela: HTMLCanvasElement) {
  const gl = tela.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
  const inst = gl?.getExtension('ANGLE_instanced_arrays');
  if (!gl || !inst) return null;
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
    attribute vec2 canto; attribute vec4 pv; attribute vec4 ex; uniform vec2 res; uniform float larg; uniform float ganho;
    varying float va; varying float vl; varying vec3 vc;
    void main() {
      vec2 pos = pv.xy;
      float minL = 1.2 * larg;
      vec2 d = pv.zw * 0.12; // o rastro: até onde a velocidade a levou um instante antes
      float len = length(d);
      if (len < minL) { d = len > 0.001 ? d / len * minL : vec2(minL, 0.0); len = minL; } // parada: vira um ponto
      if (len > 40.0) { d *= 40.0 / len; len = 40.0; }
      float vel = clamp((len - minL) / 34.0, 0.0, 1.0);
      vec2 dir = d / len;
      // rápida: mais fina, mais clara e com a energia espalhada pelo rastro (a luz não se concentra num risco)
      vec2 p = pos - d * canto.x + vec2(-dir.y, dir.x) * ex.y * larg * mix(1.0, 0.55, vel) * canto.y;
      va = ex.x * ganho * mix(1.0, ex.z, canto.x) * mix(1.0, 0.5, vel);
      vl = canto.y;
      vec3 escuro = vec3(10.0, 92.0, 52.0) / 255.0, verde = vec3(31.0, 163.0, 92.0) / 255.0, menta = vec3(79.0, 210.0, 131.0) / 255.0;
      vc = ex.w < 0.5 ? mix(escuro, verde, ex.w * 2.0) : mix(verde, menta, ex.w * 2.0 - 1.0);
      vc = mix(vc, menta, vel * 0.6);
      vec2 c = p / res * 2.0 - 1.0;
      gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
    }`, `
    precision mediump float; varying float va; varying float vl; varying vec3 vc;
    void main() { float a = va * (1.0 - vl * vl); gl_FragColor = vec4(vc * a, a); }`);
  const mascara = programa(`
    attribute vec2 p; attribute float r; attribute float m; uniform vec2 tam; uniform float esc; varying float quadrado; varying float macio;
    void main() {
      vec2 c = p / tam * 2.0 - 1.0; gl_Position = vec4(c, 0.0, 1.0);
      quadrado = r < 0.0 ? 1.0 : 0.0;
      macio = m;
      gl_PointSize = (r < 0.0 ? -r : r * 2.0) * esc;
    }`, `
    precision mediump float; varying float quadrado; varying float macio;
    void main() {
      float d = length(gl_PointCoord - 0.5) * 2.0;
      // esfumado: uma mancha suave e meio transparente; muitas somadas fecham o escuro como névoa que adensa
      float a = macio > 0.5 ? (macio > 1.5 ? 0.16 : 0.5) * exp(-d * d * 4.0) * (1.0 - smoothstep(0.85, 1.0, d)) : 1.0 - smoothstep(0.6, 1.0, d);
      gl_FragColor = vec4(quadrado > 0.5 ? 1.0 : a);
    }`);
  const cartao = programa(`
    attribute vec2 p; attribute vec2 uv; uniform vec2 res; uniform vec2 pivo; uniform float giro; uniform float dy; varying vec2 vuv;
    void main() {
      vuv = uv;
      vec2 q = p - pivo; float cg = cos(giro); float sg = sin(giro);
      vec2 r = vec2(cg * q.x - sg * q.y, sg * q.x + cg * q.y) + pivo + vec2(0.0, dy);
      vec2 c = r / res * 2.0 - 1.0; gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
    }`, `
    precision mediump float; varying vec2 vuv; uniform sampler2D cartao; uniform sampler2D mascara; uniform float cheio; uniform float alfa;
    uniform sampler2D distancia; uniform vec2 tam; uniform float escuro; uniform float mare; uniform float fundo; uniform vec3 corFundo; uniform float modo; uniform float corte; uniform float borda; uniform float tempo; uniform float fio; uniform float atraso; uniform float dur;
    void main() {
      float m = texture2D(mascara, vuv).a;
      if (modo > 0.5 && modo < 1.5) m = 1.0 - smoothstep(corte - borda, corte, vuv.y); // um corte que desce
      else if (modo > 1.5 && modo < 2.5) { // o tear: cada fio avança da esquerda para a direita, um pouco depois do anterior
        float r = floor(vuv.y / fio);
        float k = clamp((tempo - r * atraso) / dur, 0.0, 1.0);
        k = k * k * (3.0 - 2.0 * k);
        m = k > 0.0 ? 1.0 - smoothstep(k - 0.012, k, vuv.x) : 0.0;
      }
      else if (modo > 2.5 && modo < 3.5) { // cresce: o card brota das linhas para dentro
        float d = texture2D(distancia, vuv).a;
        m = 1.0 - smoothstep(corte - 0.12, corte, d);
      } else if (modo > 3.5 && modo < 4.5) { // onda: um anel sai do meio e o card fica atrás dele
        float r = length((vuv - 0.5) * tam) / (0.5 * length(tam));
        m = 1.0 - smoothstep(corte - borda, corte, r);
      } else if (modo > 4.5) { // pó: grãos de 1 px sorteados, os de perto das linhas primeiro
        float h = fract(sin(dot(floor(vuv * tam * 2.0), vec2(12.9898, 78.233))) * 43758.5453);
        float d = texture2D(distancia, vuv).a;
        m = step(h * 0.65 + d * 0.35, corte);
      }
      vec4 cor = texture2D(cartao, vuv);
      if (escuro > 0.5 && escuro < 2.5 && cor.a > 0.5 && max(max(cor.r, cor.g), cor.b) < 0.22 * cor.a) {
        // só o fundo escuro (as letras claras em cima dele seguem o carimbo delas)
        if (escuro < 1.5) m = step(fract(sin(dot(floor(vuv * tam * 2.0), vec2(12.9898, 78.233))) * 43758.5453) * 0.98 + 0.01, m);
        else if (escuro < 2.5) m = max(m, 1.0 - smoothstep(mare - 10.0 / tam.y, mare, vuv.y));
      }
      m = clamp(m + cheio, 0.0, 1.0);
      if (escuro > 2.5) {
        // escrita: o que ainda não foi escrito é fundo (a peça inteira já está lá); o escrito aparece por cima
        vec4 base = vec4(corFundo, 1.0) * cor.a * fundo;
        gl_FragColor = mix(base, cor, m) * alfa;
        return;
      }
      gl_FragColor = cor * m * alfa;
    }`);
  if (!tracos || !mascara || !cartao) return null;
  const limitePonto = (gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE) as Float32Array)[1] || 64;
  gl.enable(gl.BLEND);
  // endereços guardados uma vez (pedir a cada quadro custa)
  const U = {
    tracosRes: gl.getUniformLocation(tracos, 'res'), larg: gl.getUniformLocation(tracos, 'larg'), ganho: gl.getUniformLocation(tracos, 'ganho'),
    tam: gl.getUniformLocation(mascara, 'tam'), esc: gl.getUniformLocation(mascara, 'esc'),
    corFundo: gl.getUniformLocation(cartao, 'corFundo'), pivo: gl.getUniformLocation(cartao, 'pivo'), giro: gl.getUniformLocation(cartao, 'giro'), dy: gl.getUniformLocation(cartao, 'dy'), fundo: gl.getUniformLocation(cartao, 'fundo'),
    cartaoRes: gl.getUniformLocation(cartao, 'res'), cheio: gl.getUniformLocation(cartao, 'cheio'), alfa: gl.getUniformLocation(cartao, 'alfa'),
    texDist: gl.getUniformLocation(cartao, 'distancia'), escuro: gl.getUniformLocation(cartao, 'escuro'), mare: gl.getUniformLocation(cartao, 'mare'), tamCartao: gl.getUniformLocation(cartao, 'tam'), modo: gl.getUniformLocation(cartao, 'modo'), corte: gl.getUniformLocation(cartao, 'corte'), borda: gl.getUniformLocation(cartao, 'borda'),
    tempo: gl.getUniformLocation(cartao, 'tempo'), fio: gl.getUniformLocation(cartao, 'fio'), atraso: gl.getUniformLocation(cartao, 'atraso'), dur: gl.getUniformLocation(cartao, 'dur'),
    texCartao: gl.getUniformLocation(cartao, 'cartao'), texMascara: gl.getUniformLocation(cartao, 'mascara'),
  };
  const A = {
    canto: gl.getAttribLocation(tracos, 'canto'), pv: gl.getAttribLocation(tracos, 'pv'), ex: gl.getAttribLocation(tracos, 'ex'),
    mp: gl.getAttribLocation(mascara, 'p'), mr: gl.getAttribLocation(mascara, 'r'), mm: gl.getAttribLocation(mascara, 'm'),
    cp: gl.getAttribLocation(cartao, 'p'), cuv: gl.getAttribLocation(cartao, 'uv'),
  };
  const soltarAtributos = () => {
    for (let i = 0; i < 8; i++) { gl.disableVertexAttribArray(i); inst.vertexAttribDivisorANGLE(i, 0); }
  };
  const ligar = (l: number, k: number, passo: number, desloc: number, divisor = 0) => {
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, k, gl.FLOAT, false, passo, desloc);
    inst.vertexAttribDivisorANGLE(l, divisor);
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

  // os seis cantos do traço (x: 0 ponta, 1 cauda; y: o lado), iguais para todas as partículas
  const bufCanto = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, bufCanto);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 1, 0, -1, 1, 1, 1, 1, 0, -1, 1, -1]), gl.STATIC_DRAW);
  // as partículas do quadro: um buffer que só cresce, reescrito por cima (sem alocar a cada quadro)
  const bufInst = gl.createBuffer();
  let instDados = new Float32Array(0);
  let instCapacidade = 0;
  let ni = 0;
  // carimbos e o quadrado do cartão
  const bufSoltos = gl.createBuffer();
  let carimbos = new Float32Array(0);
  const quad = new Float32Array(24);
  let escalaTela = 1;
  let resW = innerWidth;
  let resH = innerHeight;

  return {
    escala(e: number) { escalaTela = e; },
    /** O tamanho da tela de desenho em px de CSS (a janela, ou a região do topo). */
    tamanho(w: number, h: number) { resW = w; resH = h; },
    /** A pintura do bloco vira textura, e a máscara dele nasce vazia. */
    preparar(pintura: HTMLCanvasElement, L: number, Alt: number, dist?: Uint8Array) {
      let distTex: WebGLTexture | null = null;
      if (dist) {
        distTex = textura();
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.ALPHA, L, Alt, 0, gl.ALPHA, gl.UNSIGNED_BYTE, dist);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      }
      const cartaoTex = textura();
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pintura);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      const mascaraTex = textura();
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, Math.ceil(L * escalaTela), Math.ceil(Alt * escalaTela), 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      const quadro = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, quadro);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mascaraTex, 0);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { cartao: cartaoTex, mascara: mascaraTex, quadro, distancia: distTex };
    },
    soltar(b: Bloco) {
      if (!b.gpu) return;
      gl.deleteTexture(b.gpu.cartao);
      gl.deleteTexture(b.gpu.mascara);
      gl.deleteFramebuffer(b.gpu.quadro);
      if (b.gpu.distancia) gl.deleteTexture(b.gpu.distancia);
      b.gpu = null;
    },
    /** Devolve o contexto ao navegador (um contexto esquecido continua ocupando a GPU). */
    encerrar() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
    limpar() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, tela.width, tela.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
    /** Carimba na máscara do bloco quem acabou de pousar. */
    carimbar(b: Bloco) {
      if (!b.gpu || !b.novos.length) return;
      if (carimbos.length < b.novos.length * 4) carimbos = new Float32Array(b.novos.length * 4 * 2);
      const teto = limitePonto / escalaTela;
      let n = 0;
      for (const i of b.novos) {
        const r = b.raio[i];
        if (!r) continue; // pousou sem carimbar (o escuro da maré)
        carimbos[n++] = b.cx[i];
        carimbos[n++] = b.cy[i];
        carimbos[n++] = r < 0 ? Math.max(r, -teto) : Math.min(r, teto / 2);
        carimbos[n++] = b.macio[i];
      }
      b.novos.length = 0;
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.gpu.quadro);
      gl.viewport(0, 0, Math.ceil(b.L * escalaTela), Math.ceil(b.A * escalaTela));
      gl.useProgram(mascara);
      gl.uniform2f(U.tam, b.L, b.A);
      gl.uniform1f(U.esc, escalaTela);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufSoltos);
      gl.bufferData(gl.ARRAY_BUFFER, carimbos.subarray(0, n), gl.STREAM_DRAW);
      soltarAtributos();
      ligar(A.mp, 2, 16, 0);
      ligar(A.mr, 1, 16, 8);
      ligar(A.mm, 1, 16, 12);
      gl.drawArrays(gl.POINTS, 0, n / 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, tela.width, tela.height);
    },
    /** O card, só onde a máscara já foi carimbada (cheio: fecha os poros no fim; alfa: some na troca). */
    cartao(b: Bloco, ox: number, oy: number, cheio: number, alfa: number, corte = 0, tempo = 0) {
      if (!b.gpu) return;
      gl.useProgram(cartao);
      gl.uniform1f(U.modo, NUM_MODO[b.modo]);
      gl.uniform1f(U.corte, corte);
      gl.uniform2f(U.tamCartao, b.L, b.A);
      gl.uniform1f(U.escuro, b.modo === 'escrita' ? 3 : b.modo !== 'pouso' ? 0 : b.escuro === 'grao' ? 1 : b.escuro === 'frente' ? 2 : 0);
      gl.uniform1f(U.fundo, b.pend?.fundo ?? 0);
      const cf = b.corFundo ?? [0, 0, 0];
      gl.uniform3f(U.corFundo, cf[0], cf[1], cf[2]);
      gl.uniform1f(U.giro, b.modo === 'escrita' ? b.pend.giro : 0);
      gl.uniform1f(U.dy, b.modo === 'escrita' ? b.pend.dy : 0);
      gl.uniform2f(U.pivo, ox + (b.pvx || 0), oy + (b.pvy || 0));
      gl.uniform1f(U.mare, b.mare);
      gl.uniform1f(U.borda, b.modo === 'planta' ? PLANTA_BORDA : b.modo === 'planta-onda' ? 0.05 : 4 / b.A);
      if (b.gpu.distancia) {
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, b.gpu.distancia);
        gl.uniform1i(U.texDist, 2);
      }
      gl.uniform1f(U.tempo, tempo);
      gl.uniform1f(U.fio, FIO_H / b.A);
      gl.uniform1f(U.atraso, FIO_ATRASO);
      gl.uniform1f(U.dur, FIO_DUR);
      gl.uniform2f(U.cartaoRes, resW, resH);
      gl.uniform1f(U.cheio, cheio);
      gl.uniform1f(U.alfa, alfa);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, b.gpu.mascara);
      gl.uniform1i(U.texMascara, 1);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, b.gpu.cartao);
      gl.uniform1i(U.texCartao, 0);
      const x1 = ox + b.L;
      const y1 = oy + b.A;
      // a máscara foi desenhada com o y do framebuffer (para cima): o v dela coincide com o do cartão
      quad[0] = ox; quad[1] = oy; quad[2] = 0; quad[3] = 0;
      quad[4] = x1; quad[5] = oy; quad[6] = 1; quad[7] = 0;
      quad[8] = ox; quad[9] = y1; quad[10] = 0; quad[11] = 1;
      quad[12] = ox; quad[13] = y1; quad[14] = 0; quad[15] = 1;
      quad[16] = x1; quad[17] = oy; quad[18] = 1; quad[19] = 0;
      quad[20] = x1; quad[21] = y1; quad[22] = 1; quad[23] = 1;
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufSoltos);
      gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STREAM_DRAW);
      soltarAtributos();
      ligar(A.cp, 2, 16, 0);
      ligar(A.cuv, 2, 16, 8);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },
    /** Começa a lista de partículas do quadro. */
    tracos(quantas: number) {
      if (instDados.length < quantas * 8) instDados = new Float32Array(Math.ceil(quantas * 8 * 1.25));
      ni = 0;
    },
    /** Uma partícula: posição, velocidade (o rastro), brilho da ponta, meia largura, quanto do brilho chega à cauda e o tom. */
    particula(x: number, y: number, vx: number, vy: number, a: number, w: number, cauda: number, tom: number) {
      const d = instDados;
      d[ni++] = x; d[ni++] = y; d[ni++] = vx; d[ni++] = vy; d[ni++] = a; d[ni++] = w; d[ni++] = cauda; d[ni++] = tom;
    },
    desenharTracos() {
      if (!ni) return;
      gl.useProgram(tracos);
      gl.uniform2f(U.tracosRes, resW, resH);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufInst);
      if (instCapacidade < instDados.length) {
        instCapacidade = instDados.length;
        gl.bufferData(gl.ARRAY_BUFFER, instCapacidade * 4, gl.DYNAMIC_DRAW);
      }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, instDados.subarray(0, ni));
      soltarAtributos();
      ligar(A.pv, 4, 32, 0, 1);
      ligar(A.ex, 4, 32, 16, 1);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufCanto);
      ligar(A.canto, 2, 8, 0);
      // duas passadas, como luz: uma aura larga e quase transparente, e o fio por cima. Cada uma é fraca;
      // a forma aparece onde muitas se somam (a mistura "por cima" de traços fracos acumula como 1 − e^(−n·a))
      gl.uniform1f(U.larg, AURA.larg); gl.uniform1f(U.ganho, AURA.ganho);
      inst.drawArraysInstancedANGLE(gl.TRIANGLES, 0, 6, ni / 8);
      gl.uniform1f(U.larg, FIO.larg); gl.uniform1f(U.ganho, FIO.ganho);
      inst.drawArraysInstancedANGLE(gl.TRIANGLES, 0, 6, ni / 8);
    },
  };
}

export function particulas(calmo: boolean) {
  const blocos: Bloco[] = [...document.querySelectorAll<HTMLElement>('.inicio [data-particulas]')]
    .filter((el) => el.offsetParent)
    .map((el) => { el.classList.remove('mv-feito'); return el; }) // começa do zero (o React monta duas vezes em desenvolvimento)
    .map((el) => ({ el, pai: null, pendurada: el.hasAttribute('data-pendurada'), chegada: el.dataset.chegada === 'fora', passeio: el.dataset.chegada === 'segurar', relogio: 0, telaX: 0, telaY: 0, pvx: 0, pvy: 0, pend: { fundo: 0, giro: 0, dy: 0 }, modo: (MODOS.includes(el.dataset.particulas as Modo) ? el.dataset.particulas : 'pouso') as Modo, corte: 0, ox: 0, oy: 0, mare: 0, escuro: (ESCUROS.includes(el.dataset.escuro as Escuro) ? el.dataset.escuro : 'esfumado') as Escuro, estado: 'espera', inicio: 0, antes: 0, amostrado: false, n: 0, L: 0, A: 0, novos: [], voando: 0, fim: -1, gpu: null, disparo: Infinity, botao: null, agora: 0 }) as unknown as Bloco);
  for (const b of blocos) b.pai = blocos.find((x) => x !== b && x.el.contains(b.el)) ?? null;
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
  const tirarBotao = (b: Bloco) => {
    const bt = b.botao;
    if (!bt) return;
    b.botao = null;
    bt.classList.add('saindo');
    setTimeout(() => bt.remove(), 400);
  };
  // PASSEIO: onde está o ponteiro (o mouse puxa de leve) e se a pessoa está segurando o card
  const ponteiro = { x: -1e5, y: -1e5, segura: false, mouse: false };
  const aoMover = (e: PointerEvent) => {
    ponteiro.x = e.clientX;
    ponteiro.y = e.clientY;
    ponteiro.mouse = e.pointerType === 'mouse';
  };
  const soltarDedo = () => {
    ponteiro.segura = false;
    if (!ponteiro.mouse) { ponteiro.x = -1e5; ponteiro.y = -1e5; }
    document.querySelectorAll('.mv-montar.segurando').forEach((x) => x.classList.remove('segurando'));
  };
  addEventListener('pointermove', aoMover, { passive: true });
  addEventListener('pointerup', soltarDedo);
  addEventListener('pointercancel', soltarDedo);
  addEventListener('blur', soltarDedo);
  // TRAVA (pedido dele, 07/12/2026): no topo do site, a página só continua depois que a pessoa constrói o card.
  // Até lá, o que vem depois do topo não aparece (a página termina nele). Um link da própria página (o menu,
  // "Ver casos") conclui a construção na hora e segue; quem abre já rolado ou com #âncora não é travado.
  const travados = blocos.filter((b) => b.passeio && b.el.closest('#topo'));
  const raizHtml = document.documentElement;
  let travada = travados.length > 0 && !location.hash && scrollY < 10;
  let ultimoCutuque = 0;
  const cutucar = (e: Event) => {
    if (!travada) return;
    if (e instanceof KeyboardEvent && !['ArrowDown', 'PageDown', 'End', ' '].includes(e.key)) return;
    if (e instanceof WheelEvent && e.deltaY <= 0) return;
    if (scrollY + innerHeight < raizHtml.scrollHeight - 4) return; // ainda está descendo até o card
    const bt = travados.find((b) => !b.pai)?.botao;
    if (!bt || performance.now() - ultimoCutuque < 700) return;
    ultimoCutuque = performance.now();
    bt.classList.remove('cutuca');
    void bt.offsetWidth; // reinicia a animação
    bt.classList.add('cutuca');
  };
  const destravar = () => {
    if (!travada) return;
    travada = false;
    raizHtml.classList.remove('mv-trava');
  };
  const concluirTrava = () => {
    for (const b of travados) if (!b.pai && b.estado !== 'feito') terminar(b);
    for (const b of travados) if (b.estado !== 'feito') terminar(b);
    destravar();
  };
  const aoClicarLink = (e: MouseEvent) => {
    if (!travada) return;
    const a = (e.target as Element | null)?.closest?.('a[href*="#"]') as HTMLAnchorElement | null;
    if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash || url.hash === '#topo') return;
    concluirTrava();
  };
  if (travada) {
    raizHtml.classList.add('mv-trava');
    addEventListener('wheel', cutucar, { passive: true });
    addEventListener('touchmove', cutucar, { passive: true });
    addEventListener('keydown', cutucar);
    document.addEventListener('click', aoClicarLink, true);
  }
  const terminar = (b: Bloco) => {
    b.estado = 'feito';
    mostrar(b);
    pincel.soltar(b);
    // no passeio o mesmo gesto segue para a etiqueta: o botão fica até o último bloco de dentro terminar
    if (!(b.passeio && blocos.some((f) => f.pai === b && f.estado !== 'feito'))) tirarBotao(b);
    else b.botao?.classList.add('so-anel'); // a folha já está lá: a legenda sai de cima do texto, fica só o anel
    if (b.pai?.botao && !blocos.some((f) => f.pai === b.pai && f.estado !== 'feito')) tirarBotao(b.pai);
    // os blocos de dentro (a etiqueta da prancheta) começam agora, sem pedir outro toque
    for (const f of blocos) if (f.pai === b) { if (f.estado === 'espera') comecar(f); disparar(f); }
    if (travada && travados.every((f) => f.estado === 'feito')) destravar();
    if (regiao.modo && !blocos.some((f) => f.passeio && f.estado !== 'feito')) sairRegiao();
  };
  /** O redemoinho recebe o toque: a montagem começa agora, de cima para baixo. */
  const disparar = (b: Bloco) => {
    if (b.estado !== 'montando' || Number.isFinite(b.disparo)) return;
    // o bloco mudou desde a pintura: pinta de novo antes de montar (é rápido, e o toque vale do mesmo jeito)
    if (b.amostrado && assinatura(b.el) !== b.assinatura) amostrar(b, pincel);
    else if (b.amostrado && b.chegada) espalharFora(b); // de onde a tela está agora
    b.disparo = b.agora;
    tirarBotao(b);
    pedir();
  };
  const em = location.pathname === '/en' || location.pathname.startsWith('/en/');
  const posicionarBotao = (b: Bloco) => {
    const bt = b.botao;
    if (!bt) return;
    bt.style.left = `${b.el.offsetLeft}px`;
    bt.style.top = `${b.el.offsetTop}px`;
    bt.style.width = `${b.el.offsetWidth}px`;
    bt.style.height = `${b.el.offsetHeight}px`;
  };
  /** O botão fica ao lado do bloco no HTML (o bloco está escondido pela máscara até ser montado). */
  const criarBotao = (b: Bloco) => {
    if (b.botao) return;
    const toque = matchMedia('(pointer: coarse)').matches;
    const texto = b.passeio ? (em ? 'Hold to build' : 'Segure para construir') : em ? (toque ? 'Tap to build' : 'Click to build') : (toque ? 'Toque para montar' : 'Clique para montar');
    const bt = document.createElement('button');
    bt.type = 'button';
    bt.className = 'mv-montar';
    if (b.passeio) {
      // um indicador, não um botão: um anel fino com um ponto de luz (pulsa devagar) e uma legenda pequena;
      // segurando, o anel se enche de verde com a construção
      bt.innerHTML = `<span class="mv-segure"><span class="mv-anel"><span class="led"></span></span><span class="mv-montar-texto mono">${texto}</span></span>`;
      bt.setAttribute('aria-label', texto);
      bt.dataset.segurar = '';
      const segurar = (x: number, y: number) => {
        ponteiro.segura = true;
        ponteiro.x = x;
        ponteiro.y = y;
        bt.classList.add('segurando');
        pedir();
      };
      bt.addEventListener('pointerdown', (e) => {
        ponteiro.mouse = e.pointerType === 'mouse';
        segurar(e.clientX, e.clientY);
        try { bt.setPointerCapture(e.pointerId); } catch { /* sem captura, o soltar da janela ainda vale */ }
      });
      bt.addEventListener('contextmenu', (e) => e.preventDefault()); // segurar no celular não abre menu
      // teclado: segurar Espaço ou Enter
      bt.addEventListener('keydown', (e) => {
        if (e.key !== ' ' && e.key !== 'Enter') return;
        e.preventDefault();
        const r = bt.getBoundingClientRect();
        segurar(r.left + r.width / 2, r.top + r.height / 2);
      });
      bt.addEventListener('keyup', soltarDedo);
      bt.addEventListener('blur', soltarDedo);
    } else {
      bt.innerHTML = `<span class="mv-montar-etiqueta mono chanfro"><span class="led"></span><span class="mv-montar-texto">${texto}</span></span>`;
      bt.addEventListener('click', () => disparar(b));
    }
    b.el.after(bt);
    b.botao = bt;
    posicionarBotao(b);
  };
  /**
   * O MONITOR DE DESEMPENHO (pedido dele, 07/12/2026). Trabalha por baixo dos panos, a cada quadro:
   *  - aprende o ritmo normal do aparelho (60 Hz, 120 Hz...) pelas melhores janelas de 1 s;
   *  - se o ritmo cai (média 25% acima do normal) ou há engasgos (4+ quadros longos num segundo), desce um
   *    degrau: menos partículas ativas (as de fora não andam nem aparecem; na vez delas de construir, pousam
   *    direto, sem buraco no card), a corrente recalculada com menos frequência e, nos degraus de baixo, menos
   *    resolução na tela de desenho;
   *  - se descer não adiantou (o aparelho está preso num ritmo, ex.: 30 Hz no modo de economia), desfaz e aceita
   *    esse ritmo como o normal;
   *  - estável por um tempo, sobe um degrau; se subir fizer cair de novo, espera o dobro para tentar outra vez.
   * A previsão continua (maxParticulas por aparelho); o monitor só acerta o equilíbrio em tempo real.
   */
  const NIVEIS = [1, 0.82, 0.66, 0.52, 0.4, 0.3, 0.22];
  let fracao = 1;
  let cadencia = 2;
  /** Quantas estão saindo do quadro neste quadro (o monitor espera a saída terminar para avaliar). */
  let saindoAgora = 0;
  let saindoAntes = 0;
  let limiteDpr = 2;
  const monitor = { nivel: 0, base: 1000 / 60, janela: 0, qJanela: 0, longos: 0, ultimoQuadro: 0, ajuste: 0, subiuEm: -1e9, antes: 0, antesLongos: 0, inicioTeste: 0, testando: false, espera: 5000, boas: 0, piso: 0, pisoAte: 0 };
  const aplicarNivel = () => {
    fracao = NIVEIS[monitor.nivel];
    cadencia = monitor.nivel >= 3 ? 3 : 2;
    const novoDpr = monitor.nivel >= 6 ? 1 : monitor.nivel >= 4 ? 1.5 : 2;
    if (novoDpr !== limiteDpr) { limiteDpr = novoDpr; medir(); }
    raizHtml.dataset.mvDesempenho = String(monitor.nivel);
  };
  let monitorDesde = -1;
  const monitorar = (agora: number) => {
    const iv = agora - monitor.ultimoQuadro;
    monitor.ultimoQuadro = agora;
    if (monitorDesde < 0) monitorDesde = agora;
    if (agora - monitorDesde < 2500) return; // os primeiros segundos da página (fontes, hidratação) não contam
    if (iv <= 0 || iv > 250) return; // primeiro quadro, aba em segundo plano, pausa
    if (iv > monitor.base * 1.6) monitor.longos++; // perdeu ao menos um quadro da tela (a 60 Hz: 33 ms)
    monitor.janela += iv;
    monitor.qJanela++;
    if (monitor.janela < 1000) return;
    const m = monitor.janela / monitor.qJanela;
    const longos = monitor.longos;
    // quadros perdidos dão o tranco que a média esconde: 4 num segundo já se sentem
    const engasgou = longos >= 4;
    monitor.janela = 0;
    monitor.qJanela = 0;
    monitor.longos = 0;
    if (m > 5 && m < monitor.base * 0.9) monitor.base = m; // a tela é mais rápida do que se supunha
    if (monitor.testando) {
      // o corte só pesa quando as partículas terminam de sair (elas saem navegando, não somem): espera
      if (saindoAntes > 0 && agora - monitor.ajuste < 6000) return;
      const ganhou = m < monitor.antes * 0.93 || longos < monitor.antesLongos * 0.6;
      if (!ganhou && monitor.nivel - monitor.inicioTeste < 3 && monitor.nivel < NIVEIS.length - 1) {
        // ainda não melhorou: desce mais um degrau antes de concluir
        monitor.nivel++;
        monitor.ajuste = agora;
        aplicarNivel();
        return;
      }
      monitor.testando = false;
      if (!ganhou) {
        // três degraus abaixo e nada: não é peso, é o ritmo do aparelho (ex.: 30 Hz no modo de economia); desfaz e aceita
        monitor.nivel = monitor.inicioTeste;
        monitor.base = Math.max(monitor.base, m * 0.97);
        aplicarNivel();
        monitor.ajuste = agora;
        return;
      }
    } else if (saindoAntes > 0 && agora - monitor.ajuste < 6000 && m < monitor.base * 1.6 && !engasgou) return; // ainda saindo
    const folga = m < monitor.base * 1.05 && longos <= 1;
    monitor.boas = folga ? monitor.boas + 1 : 0;
    if ((m > monitor.base * 1.25 || engasgou) && monitor.nivel < NIVEIS.length - 1 && agora - monitor.ajuste > 900) {
      if (agora - monitor.subiuEm < 4000) {
        // devolver custou caro: aquele degrau é o limite; fica um abaixo (a margem) por um bom tempo
        monitor.espera = Math.min(120000, monitor.espera * 2);
        monitor.piso = monitor.nivel + 1;
        monitor.pisoAte = agora + Math.max(60000, monitor.espera);
      }
      monitor.inicioTeste = monitor.nivel;
      monitor.nivel++;
      monitor.antes = m;
      monitor.antesLongos = longos;
      monitor.testando = true;
      monitor.ajuste = agora;
      aplicarNivel();
    } else if (monitor.boas >= 2 && monitor.nivel > (agora < monitor.pisoAte ? monitor.piso : 0) && agora - monitor.ajuste > monitor.espera) {
      // sobra desempenho (dois segundos seguidos com folga): devolve um degrau, para ir testando
      monitor.boas = 0;
      monitor.nivel--;
      monitor.ajuste = agora;
      monitor.subiuEm = agora;
      aplicarNivel();
    }
  };
  /** Pousa já, sem viagem (a partícula que o monitor tirou do jogo, na vez dela de construir). */
  const pousar = (b: Bloco, i: number, t: number) => {
    b.pousou[i] = t;
    b.novos.push(i);
    b.voando--;
    b.faixaPousou[Math.floor(b.ty[i] / FAIXA)]++;
    if (b.fim < 0 && b.voando <= b.n * 0.02) b.fim = t;
    b.x[i] = b.tx[i];
    b.y[i] = b.ty[i];
    b.vx[i] = 0;
    b.vy[i] = 0;
  };

  /**
   * A REGIÃO (pedido dele, 07/12/2026): enquanto o topo é construído, a tela de desenho não cobre a janela; ela
   * fica DENTRO do quadro do topo (no PC, a seção inteira; no celular, só a área do card) e rola com a página
   * pelo próprio navegador. As partículas não saem dali, e a rolagem não as sacode (nada depende do scrollY).
   */
  const regiao = { modo: false, el: null as HTMLElement | null, px: 0, py: 0, w: innerWidth, h: innerHeight };
  const posicionarRegiao = () => {
    if (!regiao.modo || !regiao.el) return;
    const rr = regiao.el.getBoundingClientRect();
    // o bloco de contenção da tela (offsetParent não serve: com a tela escondida, ele é nulo)
    let pai: HTMLElement | null = tela.parentElement;
    while (pai && pai !== document.body && getComputedStyle(pai).position === 'static') pai = pai.parentElement;
    if (pai === document.body && getComputedStyle(pai).position === 'static') pai = null;
    const rp = pai ? pai.getBoundingClientRect() : { left: -scrollX, top: -scrollY };
    regiao.px = rr.left + scrollX;
    regiao.py = rr.top + scrollY;
    tela.style.left = `${rr.left - rp.left - (pai?.clientLeft ?? 0)}px`;
    tela.style.top = `${rr.top - rp.top - (pai?.clientTop ?? 0)}px`;
    if (Math.round(rr.width) !== regiao.w || Math.round(rr.height) !== regiao.h) {
      regiao.w = Math.round(rr.width);
      regiao.h = Math.round(rr.height);
      medir();
    }
  };
  const medir = () => {
    // nítido como o resto da página (traço fino e letra do card em tela retina), mas no máximo 2x
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = regiao.modo ? regiao.w : innerWidth;
    const h = regiao.modo ? regiao.h : innerHeight;
    if (!regiao.modo) { regiao.w = w; regiao.h = h; }
    pincel.escala(dpr); // a escala das texturas (pintura e máscara) não muda no meio de uma montagem
    pincel.tamanho(w, h);
    // a resolução da tela de desenho é a que o monitor de desempenho permite
    const dprTela = Math.min(dpr, limiteDpr);
    tela.width = Math.round(w * dprTela);
    tela.height = Math.round(h * dprTela);
    // no celular a barra do navegador muda a altura: o canvas acompanha a janela de verdade, não o 100vh
    tela.style.width = `${w}px`;
    tela.style.height = `${h}px`;
  };
  const entrarRegiao = (b: Bloco) => {
    if (regiao.modo) return;
    const secao = b.el.closest<HTMLElement>('#topo');
    // no PC o card fica ao lado do nome: a seção inteira; empilhado (celular, tablet), só a área do card
    regiao.el = innerWidth > 980 && secao ? secao : b.el;
    regiao.modo = true;
    regiao.w = -1;
    tela.classList.add('mv-na-regiao');
    posicionarRegiao();
  };
  const sairRegiao = () => {
    if (!regiao.modo) return;
    regiao.modo = false;
    regiao.el = null;
    tela.classList.remove('mv-na-regiao');
    tela.style.left = '';
    tela.style.top = '';
    medir();
  };
  medir();

  let fontes = false;
  let quadro = 0;
  // depois de parar, nada religa: a espera das fontes e o tempo ocioso ainda podem chegar (o React em
  // desenvolvimento monta duas vezes, e a cópia parada animava escondida, dobrando o trabalho da GPU)
  let parado = false;
  const pedir = () => { if (!quadro && !parado) quadro = requestAnimationFrame(passo); };
  const comecar = (b: Bloco) => {
    if (parado || b.estado !== 'espera') return;
    // espera o de fora terminar (a pendurada já aparece com ele, vazia, à espera da sua vez de ser escrita)
    if (b.pai && b.pai.estado !== 'feito' && !(b.pendurada && b.pai.estado === 'montando')) return;
    b.estado = 'montando';
    b.antes = 0;
    b.disparo = Infinity;
    b.relogio = 0;
    if (b.passeio && !b.pai) { b.disparo = 0; criarBotao(b); if (b.el.closest('#topo')) entrarRegiao(b); } // passeia já; monta enquanto a pessoa segura
    else if (b.chegada && !b.pai) b.disparo = 0; // de fora: começa sozinho, sem toque
    else if (!b.pai) criarBotao(b);
    for (const f of blocos) if (f.pai === b && f.pendurada) comecar(f);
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
        if (parado || !b || b.amostrado || b.estado !== 'espera') return;
        if (entrando(b.el)) setTimeout(() => ocioso(preparar), 150); else amostrar(b, pincel);
      };
      if (b) ocioso(preparar);
    }
  }, { rootMargin: '0px 0px 100% 0px' });

  // depois das fontes (a pintura precisa delas) e da entrada do topo (que termina ~1,1 s depois de abrir):
  // quem está na metade de cima começa sozinho; quem ficou para trás (página aberta já rolada) aparece pronto;
  // o resto espera aparecer
  void Promise.all([document.fonts?.ready, new Promise((ok) => setTimeout(ok, Math.max(0, 1150 - performance.now())))]).then(() => {
    if (parado) return;
    fontes = true;
    for (const b of blocos) {
      const r = b.el.getBoundingClientRect();
      // escondido pela trava (depois do topo): espera aparecer
      if (!r.width && !r.height) { vista.observe(b.el); perto.observe(b.el); }
      else if (r.bottom <= 0) terminar(b);
      else if (r.top < innerHeight * 0.5 || (travada && travados.includes(b))) comecar(b); // o topo começa já (no celular, por baixo dos panos)
      else { vista.observe(b.el); perto.observe(b.el); }
    }
  });

  const vel = { x: 0, y: 0 };
  let rotulos = 0;
  const passo = (agora: number) => {
    quadro = 0;
    monitorar(agora);
    saindoAntes = saindoAgora;
    saindoAgora = 0;
    // a posição na tela vem de onde o bloco está na página menos a rolagem (ler a rolagem não força o layout);
    // a página é medida de verdade no começo e a cada meio segundo, caso algo acima mude de tamanho
    // na região, a origem do desenho é o canto do quadro do topo (na página); fora dela, a janela
    const rx = regiao.modo ? regiao.px : scrollX;
    const ry = regiao.modo ? regiao.py : scrollY;
    const rets = blocos.map((b) => {
      if (b.estado !== 'montando') return null;
      if (!b.amostrado || b.quadros % 30 === 0) {
        // enquanto espera o toque, confere se o bloco mudou de desenho (aí a pintura é refeita no próximo quadro)
        if (b.amostrado && !Number.isFinite(b.disparo) && assinatura(b.el) !== b.assinatura) { pincel.soltar(b); b.amostrado = false; }
        const r = b.el.getBoundingClientRect();
        // onde o bloco está na PÁGINA (a origem do desenho, janela ou região, sai na hora de desenhar)
        b.px = r.left + scrollX + (b.ox || 0);
        b.py = r.top + scrollY + (b.oy || 0);
      }
      const top = b.py - ry;
      return { left: b.px - rx, top, bottom: top + (b.A || 1) };
    });
    let total = 0;
    let esperando = false;
    for (const [k, b] of blocos.entries()) {
      if (b.estado !== 'montando') continue;
      const r = rets[k]!;
      // fora da tela: o redemoinho que espera fica parado (volta a girar quando o bloco voltar); a montagem
      // que já começou termina de uma vez (ninguém está vendo)
      // (o passeio não: ele vive na tela, e o card pode estar abaixo da dobra no celular)
      if (!b.passeio && (r.bottom < -100 || r.top > innerHeight + 100)) {
        if (Number.isFinite(b.disparo)) terminar(b);
        else b.antes = 0;
        continue;
      }
      if (!b.amostrado) {
        // ainda entrando: espera a entrada acabar (o relógio da montagem nem começa)
        if (entrando(b.el)) { esperando = true; continue; }
        amostrar(b, pincel);
      }
      // o relógio da montagem começa no primeiro quadro de verdade (se a página demorou, nada pula)
      if (!b.inicio) b.inicio = agora;
      if (!b.antes) b.antes = agora;
      const dt = Math.min(1 / 30, (agora - b.antes) / 1000);
      b.antes = agora;
      b.agora = (agora - b.inicio) / 1000;
      if (b.quadros % 30 === 0) { posicionarBotao(b); if (b.passeio && !b.pai) posicionarRegiao(); }
      b.dTelaX = b.quadros ? r.left - b.telaX : 0;
      b.dTelaY = b.quadros ? r.top - b.telaY : 0;
      b.telaX = r.left;
      b.telaY = r.top;
      if (b.passeio && ponteiro.segura && Number.isFinite(b.disparo)) b.relogio += dt * PASSEIO.vel;
      mover(b, b.agora, dt);
      total += b.n;
    }
    pincel.limpar();
    // a região do topo fora da tela (no celular, antes de descer): a simulação segue, mas nada é desenhado
    const naVista = !regiao.modo || (regiao.py - scrollY < innerHeight && regiao.py + regiao.h - scrollY > 0);
    // primeiro a máscara e o card de cada bloco; por cima, as partículas de todos
    let vivos = 0;
    for (const [k, b] of blocos.entries()) {
      if (b.estado !== 'montando' || !b.amostrado || !b.antes) continue;
      const t = (agora - b.inicio) / 1000;
      const tau = Number.isFinite(b.disparo) ? t - b.disparo : -1;
      let corte = 0;
      let depois: number;
      if (b.modo === 'escrita') b.pend = pendura(b, tau);
      if (carimba(b)) {
        if (b.modo === 'pouso' && b.escuro === 'frente') {
          // a maré para na primeira faixa que ainda não encheu; sobe lisa até lá
          let f = 0;
          while (f < b.faixaTotal.length && (!b.faixaTotal[f] || b.faixaPousou[f] >= b.faixaTotal[f] * FAIXA_CHEIA)) f++;
          const alvo = Math.min(1.05, (f * FAIXA) / b.A);
          b.mare += (alvo - b.mare) * 0.18;
        }
        pincel.carimbar(b);
        depois = b.fim < 0 ? -1 : t - b.fim;
      } else if (ePlanta(b)) {
        b.novos.length = 0;
        const v = b.fim < 0 ? -1 : t - b.fim - PLANTA_SEGURA;
        // o quanto já virou card (0 a 1, com folga para a borda macia terminar fora)
        const folga = b.modo === 'planta' ? PLANTA_BORDA : b.modo === 'planta-onda' ? 0.05 : b.modo === 'planta-cresce' ? 0.12 : 0.01;
        corte = v < 0 ? 0 : (b.modo === 'planta-po' ? v / PLANTA_COBRE : suave(v / PLANTA_COBRE)) * (1 + folga);
        depois = v < 0 ? -1 : v - PLANTA_COBRE;
      } else {
        b.novos.length = 0;
        if (b.modo === 'leitura') corte = tau < REUNIR ? 0 : -0.04 + 1.08 * suave((tau - REUNIR) / LEITURA);
        depois = tau < 0 ? -1 : tau - duracao(b);
      }
      if (depois >= FECHAR) mostrar(b); // o de verdade já está embaixo; a pintura sai por cima dele
      if (depois >= FECHAR + TROCAR) { terminar(b); continue; }
      const cheio = depois < 0 ? 0 : Math.min(1, depois / FECHAR);
      const alfa = depois < FECHAR ? 1 : 1 - (depois - FECHAR) / TROCAR;
      b.corte = corte;
      if (naVista) pincel.cartao(b, rets[k]!.left, rets[k]!.top, cheio, alfa, corte, tau - REUNIR);
      vivos++;
    }
    // passeio: o rótulo do botão diz quanto já foi construído (a folha e a etiqueta juntas)
    rotulos++;
    for (const b of blocos) {
      if (!b.passeio || !b.botao || rotulos % 6) continue;
      const grupo = blocos.filter((f) => f === b || f.pai === b);
      const n = grupo.reduce((s, f) => s + (f.amostrado || f.estado === 'feito' ? f.n || 1 : 1), 0);
      // conta quem já foi chamada (responde no instante do toque; o pouso vem logo depois)
      const chamadas = (f: Bloco) => { let c = 0; for (let i = 0; i < f.n; i++) if (f.relogio > 0 && f.relogio >= f.vez[i]) c++; return c; };
      const feitas = grupo.reduce((s, f) => s + (f.estado === 'feito' ? f.n || 1 : f.amostrado && Number.isFinite(f.disparo) ? chamadas(f) : 0), 0);
      const p = Math.min(0.99, feitas / n);
      const rot = b.botao.querySelector('.mv-montar-texto');
      const txt = !p && !ponteiro.segura ? (em ? 'Hold to build' : 'Segure para construir') : ponteiro.segura ? (em ? 'Building' : 'Construindo') : (em ? 'Hold to continue' : 'Segure para continuar');
      if (rot && rot.textContent !== txt) { rot.textContent = txt; b.botao.setAttribute('aria-label', txt); }
      b.botao.querySelector<HTMLElement>('.mv-anel')?.style.setProperty('--p', p.toFixed(3));
    }
    pincel.tracos(total);
    if (naVista) {
      for (const [k, b] of blocos.entries()) {
        if (b.estado === 'montando' && b.amostrado && b.antes) desenharParticulas(b, rets[k]!, (agora - b.inicio) / 1000);
      }
    }
    pincel.desenharTracos();
    tela.classList.toggle('ativa', vivos > 0);
    if (vivos > 0 || esperando) pedir();
  };

  /** Um passo da física. */
  const mover = (b: Bloco, t: number, dt: number) => {
    if (!b.voando) return;
    // passeio: as nuvens nascem na tela que a pessoa está vendo AGORA (a pintura pode ter sido feita antes, rolada)
    if (b.passeio && b.quadros === 0) espalharTela(b, t, { x: regiao.modo ? regiao.px - scrollX : 0, y: regiao.modo ? regiao.py - scrollY : 0, w: regiao.w, h: regiao.h });
    const par = b.quadros++ & 1;
    const u = CORRENTE.unidade();
    const oriX = regiao.modo ? regiao.px - scrollX : 0;
    const oriY = regiao.modo ? regiao.py - scrollY : 0;
    if (b.passeio && (campo.w !== regiao.w || campo.h !== regiao.h || b.quadros - campo.feito >= cadencia || b.quadros < campo.feito)) {
      montarCampo(regiao.w, regiao.h, t);
      campo.feito = b.quadros;
    }
    for (let i = 0; i < b.n; i++) {
      if (b.pousou[i] >= 0) continue;
      let x = b.x[i];
      let y = b.y[i];
      let vx = b.vx[i];
      let vy = b.vy[i];
      let ax: number;
      let ay: number;
      const tarde = b.passeio ? (b.relogio > 0 ? b.relogio - b.vez[i] : -1) : t - b.disparo - b.vez[i]; // passeio: ninguém sai antes do primeiro toque
      const semVaga = b.sorte[i] >= fracao;
      if (b.passeio && b.rumo) {
        // o monitor tirou ou devolveu esta: ninguém some nem aparece do nada
        const e = b.rumo[i];
        if (semVaga) {
          if (e === 2) { if (tarde >= 0) pousar(b, i, t); continue; } // já saiu: na vez de construir, pousa direto
          if (!(tarde >= 0)) b.rumo[i] = 1; // passeando: vai saindo do quadro, com a corrente
        } else if (e === 1) b.rumo[i] = 0; // ganhou a vaga de volta antes de sair: só continua
        else if (e === 2) b.rumo[i] = 3; // volta, entrando por onde saiu
      } else if (semVaga) {
        // fora do orçamento do monitor: não anda nem aparece; na sua vez de construir, pousa direto
        if (tarde >= 0 && (carimba(b) || ePlanta(b))) pousar(b, i, t);
        continue;
      }
      if (!(tarde >= 0) && b.chegada) continue; // espera fora da tela
      if (!(tarde >= 0) && b.passeio) {
        // PASSEIO: a corrente da forja + o atrator (o ponteiro). Preso à TELA: a rolagem não a leva junto
        x -= b.dTelaX;
        y -= b.dTelaY;
        const idade = t - b.nasce[i];
        if (idade < 0) { b.x[i] = x; b.y[i] = y; continue; } // ainda fora, esperando a vez de entrar
        const X = b.telaX + x;
        const Y = b.telaY + y;
        // a corrente vem da grade (refeita a cada 2 quadros; 3 quando o monitor aperta); fora dela, a conta direta
        const W = regiao.w;
        const H = regiao.h;
        if (!correnteCampo(X, Y, vel)) {
          // longe do quadro (entrando, e a corrente mudou no caminho): vem reto para dentro; ninguém vê esse trecho
          const cx = W / 2 - X;
          const cy = H / 2 - Y;
          const cl = Math.hypot(cx, cy) || 1;
          vel.x = (cx / cl) * u;
          vel.y = (cy / cl) * u;
        }
        b.fx[i] = vel.x;
        b.fy[i] = vel.y;
        // contenção suave (saiu do quadro, volta); quem ainda está entrando segue a sua linha
        const dentro = X > 0 && X < W && Y > 0 && Y < H;
        const est = b.rumo[i];
        if (!b.ex[i] && dentro) b.ex[i] = 1;
        if (est === 3 && dentro) b.rumo[i] = 0;
        if (est === 1) {
          saindoAgora++;
          // saiu de vez: fora do jogo até ganhar a vaga de volta
          if (X < -16 || X > W + 16 || Y < -16 || Y > H + 16) { b.rumo[i] = 2; b.ex[i] = 0; b.x[i] = x; b.y[i] = y; continue; }
        }
        const contem = b.ex[i] && est !== 1 ? 1.6 : 0;
        let alvoX = b.fx[i] - (X < 0 ? X : X > W ? X - W : 0) * contem;
        let alvoY = b.fy[i] - (Y < 0 ? Y : Y > H ? Y - H : 0) * contem;
        if (est === 1) {
          // saindo: a corrente segue mandando, com um desvio manso para a borda mais perto
          const m = Math.min(X, W - X, Y, H - Y);
          const ox = m === X ? -1 : m === W - X ? 1 : 0;
          const oy = ox ? 0 : m === Y ? -1 : 1;
          alvoX += ox * 150;
          alvoY += oy * 150;
        } else if (est === 3 || (!b.ex[i] && !dentro)) {
          // voltando, ou entrando pela primeira vez: um empurrão manso para dentro, até cruzar a borda
          const cx = W / 2 - X;
          const cy = H / 2 - Y;
          const cl = Math.hypot(cx, cy) || 1;
          alvoX += (cx / cl) * 110;
          alvoY += (cy / cl) * 110;
        }
        const ativo = ponteiro.segura ? 1 : ponteiro.mouse ? 0.35 : 0;
        let captura = 0;
        if (ativo > 0) {
          const R = CORRENTE.raio * u;
          const dx = ponteiro.x - oriX - X;
          const dy = ponteiro.y - oriY - Y;
          const d = Math.sqrt(dx * dx + dy * dy) + 1e-3;
          const ux = dx / d;
          const uy = dy / d;
          const h = b.ao[i];
          const anel = R * (0.25 + 1.35 * ((h * 7.31) % 1)); // anéis em camadas
          const alcance = R * 2.2;
          const sm = (a: number, c: number, v: number) => { const k = Math.min(1, Math.max(0, (v - a) / (c - a))); return k * k * (3 - 2 * k); };
          captura = ativo * (1 - sm(alcance * 0.55, alcance, d));
          const sentido = (h * 3.7) % 1 < 0.5 ? 1 : -1;
          const giro = 2.2 * Math.sqrt(R / (d + 0.2 * u)) * u * sentido;
          const orbX = -uy * giro + ux * (d - anel) * 4.5;
          const orbY = ux * giro + uy * (d - anel) * 4.5;
          const grav = ativo * 2.6 * u * (1 - sm(alcance, alcance * 1.7, d)) * (1 - captura);
          alvoX = alvoX + ux * grav;
          alvoY = alvoY + uy * grav;
          alvoX += (orbX - alvoX) * captura;
          alvoY += (orbY - alvoY) * captura;
        }
        // a velocidade vai até o alvo com atraso (2,2/s solta; 11/s capturada): a inércia desenha as faixas
        const segue = 1 - Math.exp(-dt * (2.2 + (11 - 2.2) * captura));
        vx += (alvoX - vx) * segue;
        vy += (alvoY - vy) * segue;
        b.x[i] = x + vx * dt;
        b.y[i] = y + vy * dt;
        b.vx[i] = vx;
        b.vy[i] = vy;
        continue;
      }
      if (b.passeio && !b.dur[i]) {
        // chamada agora: sai de onde está, seguindo o embalo que tinha, e chega em menos de um segundo
        const d = Math.hypot(b.tx[i] - x, b.ty[i] - y);
        b.sx[i] = x; b.sy[i] = y;
        b.kx[i] = x + vx * 0.22; b.ky[i] = y + vy * 0.22;
        b.dur[i] = 0.4 + d / 1600 + Math.random() * 0.15;
        b.parte[i] = t;
      }
      if (b.chegada || b.passeio) {
        // VIAGEM: a curva de onde está (ou de fora) até o ponto, rápida na saída e freando na chegada
        const u = Math.min(1, (b.passeio ? t - b.parte[i] : tarde) / b.dur[i]);
        const e = 1 - (1 - u) * (1 - u);
        const a0 = (1 - e) * (1 - e), a1 = 2 * (1 - e) * e, a2 = e * e;
        const nx = a0 * b.sx[i] + a1 * b.kx[i] + a2 * b.tx[i];
        const ny = a0 * b.sy[i] + a1 * b.ky[i] + a2 * b.ty[i];
        if (dt > 0) { b.vx[i] = (nx - b.x[i]) / dt; b.vy[i] = (ny - b.y[i]) / dt; }
        b.x[i] = nx;
        b.y[i] = ny;
        if (u >= 1) {
          b.pousou[i] = t;
          b.novos.push(i);
          b.voando--;
          b.faixaPousou[Math.floor(b.ty[i] / FAIXA)]++;
          if (b.fim < 0 && b.voando <= b.n * 0.02) b.fim = t;
          b.vx[i] = 0;
          b.vy[i] = 0;
        }
        continue;
      }
      if (!(tarde >= 0)) {
        // REDEMOINHO: gira em volta do meio do bloco, cada uma na sua órbita, ondulando com o fluxo; espera o
        // toque (e, depois dele, a sua vez de descer)
        if ((i & 1) === par || b.quadros === 1) { fluxo(x, y, t, vel); b.fx[i] = vel.x; b.fy[i] = vel.y; }
        const ox = x - b.L / 2;
        const oy = y - b.A / 2;
        const r = Math.sqrt(ox * ox + oy * oy) + 0.001;
        const ux = ox / r;
        const uy = oy / r;
        const giro = 70 + 50 * (1 - Math.min(1, r / (b.orb[i] + 60))); // o miolo gira um pouco mais rápido
        const volta = (b.orb[i] - r) * 2.4; // puxa de volta para a órbita
        ax = (-uy * giro + ux * volta + b.fx[i] * 0.35 - vx) * 2.2;
        ay = (ux * giro + uy * volta + b.fy[i] * 0.35 - vy) * 2.2;
      } else if (b.modo === 'leitura' || b.modo === 'tear') {
        // LEITURA e TEAR: a partícula não pousa; ela segue a cabeça do trabalho (a linha que desce, ou a ponta do
        // seu fio) e, quando ele acaba, se solta no fluxo e se apaga
        // o trabalho (a linha ou o fio) começa em REUNIR; antes disso, elas se juntam no ponto de partida
        const tau = t - b.disparo - REUNIR;
        const fio = Math.floor(b.ty[i] / FIO_H);
        const comeca = b.modo === 'leitura' ? 0 : fio * FIO_ATRASO;
        const dur = b.modo === 'leitura' ? LEITURA : FIO_DUR;
        const u = (tau - comeca) / dur;
        const desvio = b.tom[i] - 0.5;
        if ((i & 1) === par) { fluxo(x, y, t, vel); b.fx[i] = vel.x; b.fy[i] = vel.y; }
        if (u > 1) {
          // terminado o seu trecho, se solta no fluxo (a linha segue caindo; o fio, para a direita)
          ax = b.fx[i] * 2 - vx * 1.4 + (b.modo === 'tear' ? 90 : 0);
          ay = b.fy[i] * 2 - vy * 1.4 + (b.modo === 'leitura' ? 110 : 0);
        } else {
          // a cabeça do trabalho e a velocidade dela (suave' = 6u(1 − u))
          const k = Math.max(0, u);
          const dk = u > 0 ? (6 * k * (1 - k)) / dur : 0;
          const alvoX = b.modo === 'leitura' ? b.tx[i] : b.L * suave(k) - 4 + desvio * 16;
          const alvoY = b.modo === 'leitura' ? b.A * (-0.04 + 1.08 * suave(k)) + desvio * 7 : b.ty[i];
          if (u < 0) {
            // REUNIR: mola até o ponto de partida, a tempo de estar lá quando o trabalho começa
            const km = 60;
            const c = 1.8 * Math.sqrt(km);
            ax = (alvoX - x) * km - vx * c + b.fx[i] * 0.5;
            ay = (alvoY - y) * km - vy * c + b.fy[i] * 0.5;
          } else {
            // NO TRABALHO: acompanha a cabeça (com a velocidade dela, para não ficar para trás)
            const qx = (alvoX - x) * SEGUE + (b.modo === 'tear' ? b.L * dk : 0);
            const qy = (alvoY - y) * SEGUE + (b.modo === 'leitura' ? b.A * 1.08 * dk : 0);
            ax = (qx - vx) / dt;
            ay = (qy - vy) / dt;
          }
        }
      } else {
        // FORJA: mola amortecida até o destino; longe dele, o fluxo ainda curva o caminho
        const dx = b.tx[i] - x;
        const dy = b.ty[i] - y;
        const d2 = dx * dx + dy * dy;
        // mola média (chega sem pressa e freando) que endurece com o tempo: ninguém fica rodando para sempre
        // no passeio elas estão espalhadas pela tela: a mola é mais firme, para o card responder ao segurar
        const k = b.passeio ? 110 + tarde * tarde * 60 : 40 + tarde * tarde * 25;
        const c = 1.8 * Math.sqrt(k); // 0,9 do amortecimento crítico: chega deslizando, quase sem balanço
        ax = dx * k - vx * c;
        ay = dy * k - vy * c;
        if (d2 > 25) {
          const longe = (d2 > 19600 ? 3 : (Math.sqrt(d2) / 140) * 3) * (b.passeio ? 0.4 : 1);
          if ((i & 1) === par) { fluxo(x, y, t, vel); b.fx[i] = vel.x; b.fy[i] = vel.y; }
          ax += b.fx[i] * longe;
          ay += b.fy[i] * longe;
        }
      }
      vx += ax * dt;
      vy += ay * dt;
      x += vx * dt;
      y += vy * dt;
      if (tarde > 0 && (carimba(b) || ePlanta(b))) {
        const dx = b.tx[i] - x;
        const dy = b.ty[i] - y;
        if ((dx * dx + dy * dy < 6 && vx * vx + vy * vy < 2500) || tarde > 1.6) {
          b.pousou[i] = t;
          b.novos.push(i);
          b.voando--;
          b.faixaPousou[Math.floor(b.ty[i] / FAIXA)]++;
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

  const desenharParticulas = (b: Bloco, r: { left: number; top: number }, t: number) => {
    const entrada = Math.min(1, t / 0.35); // o halo acende ao começar
    for (let i = 0; i < b.n; i++) {
      const x = r.left + b.x[i];
      const y = r.top + b.y[i];
      const p = b.pousou[i];
      if (ePlanta(b) && p >= 0) {
        // a planta fica acesa (a linha do desenho) até o card cobrir aquele ponto; o pouso ainda dá o brilho
        let coberto: number;
        let passa = 0;
        if (b.modo === 'planta') coberto = suave((b.corte - b.ty[i] / b.A) / 0.06);
        else if (b.modo === 'planta-onda') {
          // o anel acende a linha ao passar por ela, e ela se apaga atrás dele
          const r = Math.hypot(b.tx[i] - b.L / 2, b.ty[i] - b.A / 2) / (0.5 * Math.hypot(b.L, b.A));
          coberto = suave((b.corte - r) / 0.08);
          passa = Math.max(0, 1 - Math.abs(b.corte - r) / 0.05) * 1.6;
        } else coberto = suave(b.corte / 0.8); // cresce e pó: a linha se apaga enquanto o card enche
        const brilho = Math.max(0, 1.2 * (1 - (t - p) / BRILHO));
        const a = (0.85 + brilho + passa) * (1 - coberto) + (b.modo === 'planta-onda' ? passa * coberto * 0.6 : 0);
        if (a > 0.01) pincel.particula(x, y, 0, 0, a, 1, 1, b.tom[i]);
        continue;
      }
      if (p >= 0) {
        // acabou de pousar: um brilho verde que se apaga na cor de verdade do que ela formou
        const brilho = 1.6 * (1 - (t - p) / BRILHO);
        if (brilho > 0) pincel.particula(x, y, 0, 0, brilho, 1, 1, 0.5);
        continue;
      }
      // o rastro vem da velocidade: forte na ponta, sumindo na cauda (a GPU monta o traço); ao ser chamada,
      // acende (a faísca) e vai se apagando até o brilho de viagem
      const tarde = b.passeio ? (b.relogio > 0 ? b.relogio - b.vez[i] : -1) : t - b.disparo - b.vez[i]; // passeio: ninguém sai antes do primeiro toque
      if (!(tarde >= 0) && b.chegada) continue;
      if (b.passeio && b.rumo ? b.rumo[i] === 2 : b.sorte[i] >= fracao) continue;
      const faisca = tarde >= 0 && tarde < FAISCA ? 1 + 2.2 * (1 - tarde / FAISCA) : 1;
      let a = entrada * faisca;
      if (b.passeio && !(tarde >= 0)) {
        // a entrada: ainda fora, não existe; ao entrar, acende forte e se acalma na corrente
        const idade = t - b.nasce[i];
        if (idade < 0) continue;
        a *= Math.min(1, idade / 0.25) * (1 + 1.2 * Math.max(0, 1 - idade / 0.9));
      }
      if (b.modo === 'leitura' || b.modo === 'tear') {
        // terminado o seu trecho, ela se solta e se apaga; enquanto trabalha, brilha mais (é a cabeça da luz)
        const fim = REUNIR + (b.modo === 'leitura' ? LEITURA : Math.floor(b.ty[i] / FIO_H) * FIO_ATRASO + FIO_DUR);
        const solta = t - b.disparo - fim;
        if (solta > 0) a *= 1 - solta / APAGA;
        else if (tarde > 0.25) a *= 1.4;
        if (a <= 0.01) continue;
      }
      if (b.chegada || b.passeio) {
        // na viagem: rastro de no máximo ~70 px (rápida demais, a luz se espalha e some no branco) e mais acesa
        const v = Math.hypot(b.vx[i], b.vy[i]);
        const k = v > 600 ? 600 / v : 1;
        // passeando (ainda não chamada): mais calma, para não tomar a tela; chamada: acesa
        const calma = b.passeio && !(tarde >= 0) ? 0.75 : 1;
        pincel.particula(x, y, b.vx[i] * k, b.vy[i] * k, a * 1.6 * calma, 0.8, 0, b.tom[i]);
        continue;
      }
      pincel.particula(x, y, b.vx[i], b.vy[i], a, 0.65, 0, b.tom[i]);
    }
  };

  addEventListener('scroll', pedir, { passive: true });
  let larguraAntes = innerWidth;
  const aoRedimensionar = () => {
    if (regiao.modo) { regiao.w = -1; posicionarRegiao(); } else medir();
    // no celular a barra de endereço some e volta ao rolar (muda só a altura): isso não mexe no desenho
    if (innerWidth === larguraAntes) return;
    larguraAntes = innerWidth;
    // a forma muda com a largura: o que estava no meio da montagem termina de uma vez; o que espera pinta de novo
    blocos.forEach((b) => {
      if (b.estado === 'montando' && Number.isFinite(b.disparo)) terminar(b);
      else if (b.estado !== 'feito') { pincel.soltar(b); b.amostrado = false; posicionarBotao(b); }
    });
    pedir();
  };
  addEventListener('resize', aoRedimensionar);
  const reverBloco = (b: Bloco) => {
    pincel.soltar(b);
    tirarBotao(b);
    b.estado = 'espera';
    b.amostrado = false;
    b.inicio = 0;
    b.corte = 0;
    b.el.classList.remove('mv-feito');
    const r = b.el.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) comecar(b);
    else { vista.unobserve(b.el); vista.observe(b.el); }
  };
  // ENSAIO (/ensaio/montagem): refaz só os blocos de dentro de um elemento
  const aoReverBloco = (e: Event) => {
    const dentro = (e as CustomEvent<HTMLElement>).detail;
    blocos.forEach((b) => { if (dentro.contains(b.el)) reverBloco(b); });
    pedir();
  };
  document.addEventListener('mv-rever-bloco', aoReverBloco);

  return {
    rever: () => blocos.forEach(reverBloco),
    parar: () => {
      parado = true;
      destravar();
      removeEventListener('wheel', cutucar);
      removeEventListener('touchmove', cutucar);
      removeEventListener('keydown', cutucar);
      document.removeEventListener('click', aoClicarLink, true);
      document.removeEventListener('mv-rever-bloco', aoReverBloco);
      cancelAnimationFrame(quadro);
      vista.disconnect();
      perto.disconnect();
      removeEventListener('scroll', pedir);
      removeEventListener('resize', aoRedimensionar);
      removeEventListener('pointermove', aoMover);
      removeEventListener('pointerup', soltarDedo);
      removeEventListener('pointercancel', soltarDedo);
      removeEventListener('blur', soltarDedo);
      blocos.forEach((b) => { pincel.soltar(b); b.botao?.remove(); });
      pincel.encerrar();
      tela.remove();
    },
  };
}
