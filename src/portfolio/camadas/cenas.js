/*
 * As funções vivas dos projetos em destaque, desenhadas no código com a identidade de cada produto (nada de
 * print). Vieram do ensaio de 05–06/12/2026 (trent-engine/prototipos/portfolio-visual: demos.js e sunvoid.js).
 * A interface de cada produto fica em português, como no app de verdade; só o rótulo "dados fictícios" segue o
 * idioma da página. Cada cena devolve { parar, pausar, retomar } e aceita { aoFim } (sem ele, repete sozinha).
 *
 * MEI Place: textos de cottonproject/src/features/inicio/mensagens.ts e src/features/rumo/rumo.ts; valores
 * fictícios e coerentes entre si (em agosto o ano soma R$ 58,3 mil; em setembro passa de 82% do limite de
 * R$ 81 mil; no ritmo, passa em novembro).
 * Gamifica: a lista escrita à mão vira registro (leitura, CPF, revisão e aprovação).
 * SUNVOID, o que ele tem de mais forte (06/12/2026), lido no código de ~/Documentos/sunvoid:
 *  1. redacao: o painel da equipe. Papéis (src/lib/papeis.ts), editor que só propõe e revisor que aprova
 *     (src/lib/propostas.ts), o aviso de quem mexeu ao mesmo tempo (app/painel/revisao/[id]), o histórico e o
 *     Discord no fim (mensagem direta ao autor e o anúncio do guia novo).
 *  2. bot: um bot próprio para o servidor inteiro, ligado ao site nos dois sentidos: apoio por Pix vira cargo
 *     (apoio.ts), o suporte com Assumir e Resolver vira solicitação no painel (suporte.ts), o Mentor eleito no
 *     Discord vira editor no site (mentor.ts).
 *  3. ofertas: a curadoria que sustenta o projeto. Steam, Epic e Nuuvem entram sozinhas; Mercado Livre e Amazon
 *     pelo favorito da equipe; desconto mínimo de 50% na Steam, selo de menor preço, link de afiliado
 *     (lojas.ts, ofertas.ts); saem para o site, para o canal com aviso por cargo e para o e-mail semanal.
 * Nomes e valores são fictícios; nada de arte ou nome de personagem do jogo.
 */
const calmo = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
let idioma = 'pt';
/** O idioma da página: só muda o rótulo de dados fictícios (a interface do produto é a real, em português). */
export function definirIdioma(i) { idioma = i; }
const FICTICIO = () => `<span class="ficticio">${idioma === 'en' ? 'sample data' : 'dados fictícios'}</span>`;
const real = (v) => 'R$ ' + Math.round(v).toLocaleString('pt-BR');

/**
 * O relógio de cada cena: esperas que podem PAUSAR (a cena saiu da tela ou a aba ficou em segundo plano) e
 * continuar de onde pararam, guardando quanto faltava de cada uma.
 */
function controle() {
  const c = { vivo: true, pausada: false, timers: new Set() };
  const armar = (t) => {
    t.desde = performance.now();
    t.id = setTimeout(() => { c.timers.delete(t); if (c.vivo) t.ok(); else t.nao('parado'); }, t.resta);
  };
  c.espera = (ms) => new Promise((ok, nao) => {
    const t = { ok, nao, resta: ms, desde: 0, id: 0 };
    c.timers.add(t);
    if (!c.pausada) armar(t);
  });
  c.pausar = () => {
    if (c.pausada) return;
    c.pausada = true;
    const agora = performance.now();
    for (const t of c.timers) { clearTimeout(t.id); t.resta = Math.max(0, t.resta - (agora - t.desde)); }
  };
  c.retomar = () => {
    if (!c.pausada) return;
    c.pausada = false;
    for (const t of c.timers) armar(t);
  };
  c.parar = () => { c.vivo = false; for (const t of c.timers) clearTimeout(t.id); c.timers.clear(); };
  return c;
}

async function tocar(c, alvo, card) {
  const dedo = document.createElement('span');
  dedo.className = 'mp-dedo';
  dedo.style.left = alvo.offsetLeft + alvo.offsetWidth / 2 - 17 + 'px';
  dedo.style.top = alvo.offsetTop + alvo.offsetHeight / 2 - 17 + 'px';
  card.append(dedo);
  await c.espera(30); dedo.classList.add('on');
  await c.espera(420); alvo.classList.add('apertado');
  await c.espera(180); alvo.classList.remove('apertado'); dedo.classList.remove('on');
  await c.espera(200); dedo.remove();
}

/* ── 1. Um app que conversa: o mês passa, as mensagens chegam uma por vez e saem quando o assunto se resolve ── */
const MSGS = [
  { dia: 6, n: 'n2', titulo: '1 cliente deve R$ 180', texto: 'A venda é de 12 dias. Quer mandar um lembrete com o seu Pix?', botao: 'Cobrar', ok: 'Lembrete enviado com o seu Pix' },
  { dia: 19, n: 'n1', titulo: 'O DAS de agosto vence amanhã', texto: 'Pagando até o dia 20, não tem multa.', botao: 'Pagar', ok: 'DAS de agosto pago' },
  { dia: 24, n: 'n3', titulo: 'Você já usou 82% do limite do ano', texto: 'Faltam R$ 14,6 mil para o teto do MEI. Veja o que muda se passar.', botao: 'Entender', ok: 'Abrindo a projeção do ano' },
  { dia: 28, n: 'n2', titulo: 'Bruno não compra há 45 dias', texto: 'Costumava comprar todo mês. Que tal mandar uma mensagem?', botao: 'Ver cliente', ok: 'Mensagem pronta para o WhatsApp' },
];
const DIAS = 30;
const POR_DIA = Array.from({ length: DIAS }, (_, i) => [180, 420, 0, 260, 310, 0, 520][i % 7] + (i % 3) * 35);

function conversa(el, { aoFim } = {}) {
  const c = controle();
  el.classList.add('mp', 'mp-conversa');
  el.innerHTML = `
    <div class="mp-topo">
      <p class="mp-saud">Boa tarde, <i>Bianca</i></p>
      <div class="mp-fat"><b data-fat>R$ 0</b><small>faturado em setembro</small></div>
      <div class="mp-regua">${'<i></i>'.repeat(DIAS)}<span class="mp-cursor">1 set</span></div>
    </div>
    <div class="mp-fila">${'<i></i>'.repeat(MSGS.length)}</div>
    <div class="mp-pilha"></div>
    <p class="mp-legenda">Uma mensagem por vez, só quando importa. Cada uma sai sozinha quando o assunto se resolve.</p>
    ${FICTICIO()}`;
  const fat = el.querySelector('[data-fat]'), cursor = el.querySelector('.mp-cursor'), riscos = [...el.querySelectorAll('.mp-regua i')];
  const fila = [...el.querySelectorAll('.mp-fila i')], pilha = el.querySelector('.mp-pilha');
  for (const m of MSGS) riscos[m.dia - 1].dataset.msg = '1';

  function cartao(m) {
    const d = document.createElement('div');
    d.className = 'mp-msg ' + m.n;
    d.innerHTML = `<span class="faixa"></span><div><h4>${m.titulo}</h4><p>${m.texto}</p><div class="linha"><span class="quando">${m.dia} set</span><button class="mp-btn" tabindex="-1">${m.botao}</button></div></div>`;
    return d;
  }
  function calma() { // sem mensagem: o app não inventa assunto
    const d = document.createElement('div'); d.className = 'mp-calma';
    d.innerHTML = '<span></span>Nada pedindo a sua atenção agora.';
    return d;
  }
  function dia(d, soma) {
    const regua = cursor.parentElement;
    const r = riscos[d - 1];
    cursor.style.left = r.offsetLeft + r.offsetWidth / 2 + 'px';
    cursor.textContent = d + ' set';
    riscos.forEach((x, i) => x.classList.toggle('ja', i < d));
    fat.textContent = real(soma);
    regua.dataset.d = d;
  }

  if (calmo) { // movimento reduzido: o mês já passou, a última mensagem está na tela
    dia(DIAS, POR_DIA.reduce((a, b) => a + b));
    pilha.append(cartao(MSGS[2])); fila.forEach((f, i) => f.classList.toggle('feita', i < 2));
    return c;
  }

  (async () => {
    for (;;) {
      pilha.innerHTML = ''; pilha.append(calma()); fila.forEach((f) => f.classList.remove('feita'));
      riscos.forEach((r) => r.classList.remove('marco'));
      let soma = 0, k = 0;
      for (let d = 1; d <= DIAS; d++) {
        soma += POR_DIA[d - 1]; dia(d, soma);
        await c.espera(170);
        const m = MSGS.find((x) => x.dia === d);
        if (!m) continue;
        riscos[d - 1].classList.add('marco');
        const card = cartao(m);
        card.style.transform = 'translateY(18px)'; card.style.opacity = '0';
        pilha.querySelector('.mp-calma')?.remove(); pilha.append(card);
        await c.espera(30); card.style.transform = ''; card.style.opacity = '';
        await c.espera(1900);
        await tocar(c, card.querySelector('.mp-btn'), card);
        card.querySelector('div').innerHTML = `<p class="mp-ok">${m.ok}</p>`;
        await c.espera(1100);
        card.style.transform = 'translateX(-108%)'; card.style.opacity = '0';
        fila[k++].classList.add('feita');
        await c.espera(450); card.remove(); pilha.append(calma());
      }
      await c.espera(1200);
      if (aoFim) { aoFim(); return; }
    }
  })().catch(() => {});
  return c;
}

/* ── 2. Rumo ao teto: junta o que já foi vendido e o ritmo dos meses, prevê o ano e entrega bilhetes ── */
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const VENDAS = [5.9, 6.4, 7.8, 6.9, 7.2, 8.1, 7.6, 8.4, 7.4, 7.6, 7.9, 7.0]; // mil; set–dez = projeção
const HOJE = 8, TETO = 81, MAX = 96;

function teto(el, { aoFim } = {}) {
  const c = controle();
  el.classList.add('mp', 'mp-teto');
  el.innerHTML = `
    <div class="mp-grafico">
      <div class="tit"><b>Rumo ao teto</b><span>2026 · acumulado do ano</span></div>
      <svg role="img" aria-label="Faturamento acumulado de 2026 com a projeção até dezembro passando do teto em novembro"></svg>
    </div>
    <div class="mp-bilhetes">
      <div class="mp-bilhete">
        <span class="selo">O ano</span>
        <h4>No seu ritmo, você passa do teto em novembro.</h4>
        <p>O ano deve fechar perto de <em>R$ 88 mil</em>, R$ 7 mil acima do limite de R$ 81 mil.</p>
        <div class="mp-adesivo"><span>Separar R$ 420 para o DAS extra</span><button class="mp-btn" tabindex="-1">Separar</button></div>
      </div>
      <div class="mp-bilhete extra">
        <span class="selo" style="background:#D6E6FF;color:#2C4F86">Clientes</span>
        <h4>Ana Paula responde por 38% do seu ano.</h4>
        <p>Depender muito de um cliente só é um risco: se ele sair, o ano cai junto.</p>
      </div>
    </div>
    ${FICTICIO()}`;
  const svg = el.querySelector('svg');
  const bilhetes = [...el.querySelectorAll('.mp-bilhete')];
  let partes = null;

  function desenhar() {
    const w = svg.clientWidth || 400, h = svg.clientHeight || 160;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const base = h - 20, topo = 8, larg = w / 12;
    const x = (i) => larg * i + larg / 2, y = (v) => base - ((base - topo) * v) / MAX;
    let soma = 0;
    const pts = VENDAS.map((v, i) => [x(i), y((soma += v))]);
    const barras = VENDAS.map((v, i) => `<rect class="barra" x="${x(i) - larg * 0.22}" width="${larg * 0.44}" y="${y(v * 2.2)}" height="${base - y(v * 2.2)}" rx="2" fill="${i < HOJE ? '#2E322E' : 'none'}" stroke="${i < HOJE ? 'none' : '#2E322E'}" stroke-dasharray="3 3"/>`).join('');
    const rotulos = MESES.map((m, i) => `<text x="${x(i)}" y="${h - 2}" text-anchor="middle" ${i === HOJE - 1 ? 'style="fill:#FAFAF7;font-weight:700"' : ''}>${m}</text>`).join('');
    const linhaReal = pts.slice(0, HOJE).map((p) => p.join(',')).join(' ');
    const linhaProj = pts.slice(HOJE - 1).map((p) => p.join(',')).join(' ');
    const cruza = pts[10];
    svg.innerHTML = `
      ${barras}
      <line x1="0" x2="${w}" y1="${y(TETO)}" y2="${y(TETO)}" stroke="#FBBF24" stroke-width="1.5" stroke-dasharray="6 5"/>
      <text x="4" y="${y(TETO) - 7}" style="fill:#FBBF24;font-weight:700">Teto do MEI · R$ 81 mil</text>
      <polyline class="real" points="${linhaReal}" fill="none" stroke="#2AC062" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
      <polyline class="proj" points="${linhaProj}" fill="none" stroke="#7FD9A0" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round"/>
      <circle class="hoje" cx="${pts[HOJE - 1][0]}" cy="${pts[HOJE - 1][1]}" r="5" fill="#2AC062"/>
      <g class="cruza"><circle cx="${cruza[0]}" cy="${cruza[1]}" r="11" fill="none" stroke="#FBBF24" stroke-width="2"/><circle cx="${cruza[0]}" cy="${cruza[1]}" r="4" fill="#FBBF24"/></g>
      ${rotulos}`;
    const real = svg.querySelector('.real'), proj = svg.querySelector('.proj');
    const lr = real.getTotalLength(), lp = proj.getTotalLength();
    partes = { real, proj, lr, lp, barras: [...svg.querySelectorAll('.barra')], cruza: svg.querySelector('.cruza'), hoje: svg.querySelector('.hoje') };
  }
  function estado(f) { // f: 0 = vazio … 1 = tudo
    if (!partes) return;
    const { real, proj, lr, barras, cruza, hoje } = partes;
    const a = Math.min(1, f / 0.45), b = Math.max(0, Math.min(1, (f - 0.5) / 0.35));
    real.style.strokeDasharray = lr; real.style.strokeDashoffset = lr * (1 - a);
    proj.style.opacity = b > 0 ? 1 : 0;
    proj.style.clipPath = `inset(0 ${100 - b * 100}% 0 0)`;
    barras.forEach((r, i) => { r.style.opacity = i < HOJE ? (a * 12 > i ? 1 : 0) : b > (i - HOJE) / 4 ? 1 : 0; });
    hoje.style.opacity = a >= 1 ? 1 : 0;
    cruza.style.opacity = f >= 0.9 ? 1 : 0;
  }
  desenhar(); estado(calmo ? 1 : 0);
  const ro = new ResizeObserver(() => { desenhar(); estado(1); });
  ro.observe(svg);
  c.parar = ((p) => () => { p(); ro.disconnect(); })(c.parar);

  if (calmo) { bilhetes.forEach((b) => b.classList.add('on')); return c; }

  (async () => {
    for (;;) {
      bilhetes.forEach((b) => b.classList.remove('on'));
      const ades = el.querySelector('.mp-adesivo');
      ades.innerHTML = '<span>Separar R$ 420 para o DAS extra</span><button class="mp-btn" tabindex="-1">Separar</button>';
      estado(0); await c.espera(400);
      for (let t = 0; t <= 1.0001; t += 0.025) { estado(t); await c.espera(55); }
      await c.espera(500);
      bilhetes[0].classList.add('on'); await c.espera(1500);
      bilhetes[1].classList.add('on'); await c.espera(1400);
      await tocar(c, ades.querySelector('.mp-btn'), ades);
      ades.innerHTML = '<p class="mp-ok" style="margin:0">R$ 420 guardados no cofre</p>';
      await c.espera(2600);
      if (aoFim) { aoFim(); return; }
    }
  })().catch(() => {});
  return c;
}


/* ── 3. Gamifica: a lista escrita à mão vira registro com uma foto (textos de src/pages/Importar.tsx) ── */
const LISTA = [
  { nome: 'Ana Clara Souza', cpf: '482.731.906-14', est: 'ok' },
  { nome: 'Pedro Henrique Lima', cpf: '105.668.243-70', est: 'ok' },
  { nome: 'Maria Eduarda Alves', cpf: '339.204.817-52', est: 'invalido', certo: '339.204.817-25' },
  { nome: 'João Vitor Rocha', cpf: '', est: 'sem' },
  { nome: 'Larissa Gomes', cpf: '716.052.389-01', est: 'ok' },
];
const ESTADO = { ok: ['ok', 'CPF válido'], invalido: ['erro', 'CPF inválido'], sem: ['sem', 'Receberá código provisório'] };

function lista(el, { aoFim } = {}) {
  const c = controle();
  el.classList.add('gm');
  el.innerHTML = `
    <div class="gm-topo"><span class="gm-chip">Importar por foto</span><span class="gm-ctx">Lab. móvel 2 · Turma B</span></div>
    <div class="gm-corpo">
      <div class="gm-linhas"></div>
      <div class="gm-folha" aria-hidden="true"><p class="gm-tit">Lista de presença · Programação</p>
        ${LISTA.map((l) => `<p><span>${l.nome}</span><span>${l.cpf || '—'}</span></p>`).join('')}<i class="gm-scan"></i></div>
    </div>
    <div class="gm-rodape"><div class="gm-meta"><span>Meta do contrato</span><i><b></b></i></div><button class="gm-btn" tabindex="-1">Enviar para revisão: 5</button></div>
    <div class="gm-aprov"><p class="gm-aprov-t">Revisão da coordenação</p><p class="gm-aprov-l"><b>5 presenças</b> · Lab. móvel 2 · Turma B</p><button class="gm-btn verde" tabindex="-1">Aprovar</button></div>
    ${FICTICIO()}`;
  const folha = el.querySelector('.gm-folha'), linhas = el.querySelector('.gm-linhas'), scan = el.querySelector('.gm-scan');
  const aprov = el.querySelector('.gm-aprov'), meta = el.querySelector('.gm-meta b'), enviar = el.querySelector('.gm-rodape .gm-btn');
  const linha = (l) => {
    const [cls, txt] = ESTADO[l.est];
    const d = document.createElement('div'); d.className = 'gm-l ' + cls;
    d.innerHTML = `<b>${l.nome}</b><span class="gm-cpf">${l.cpf || 'sem CPF'}</span><span class="gm-est">${txt}</span>`;
    return d;
  };
  const tudo = () => { folha.classList.add('fotografada'); linhas.innerHTML = ''; LISTA.forEach((l) => linhas.append(linha(l))); };
  if (calmo) { tudo(); meta.style.width = '64%'; return c; }

  (async () => {
    for (;;) {
      folha.classList.remove('fotografada'); linhas.innerHTML = ''; aprov.classList.remove('on'); enviar.classList.remove('on'); meta.style.width = '61%';
      scan.style.transition = 'none'; scan.style.top = '0%';
      await c.espera(600);
      scan.style.transition = 'top 2.4s linear'; scan.style.top = '100%';
      await c.espera(2600);
      folha.classList.add('fotografada'); await c.espera(700);
      for (const l of LISTA) { const d = linha(l); d.style.opacity = '0'; d.style.transform = 'translateX(14px)'; linhas.append(d); await c.espera(30); d.style.opacity = ''; d.style.transform = ''; await c.espera(420); }
      await c.espera(900);
      const errada = linhas.children[2], cpf = errada.querySelector('.gm-cpf');
      await tocar(c, cpf, errada);
      cpf.textContent = LISTA[2].certo; errada.className = 'gm-l ok'; errada.querySelector('.gm-est').textContent = 'CPF válido';
      await c.espera(900);
      enviar.classList.add('on'); await tocar(c, enviar, enviar.parentElement);
      aprov.classList.add('on'); await c.espera(1300);
      await tocar(c, aprov.querySelector('.gm-btn'), aprov);
      aprov.querySelector('.gm-aprov-l').innerHTML = '<b>Aprovado</b> · +5 atendimentos nos indicadores';
      meta.style.width = '64%';
      await c.espera(2600);
      aprov.querySelector('.gm-aprov-l').innerHTML = '<b>5 presenças</b> · Lab. móvel 2 · Turma B';
      if (aoFim) { aoFim(); return; }
    }
  })().catch(() => {});
  return c;
}

const cab = (titulo, lado) => `<div class="sv-canal"><span class="sv-marca chanfro"></span>${titulo}<span class="sv-ed mono">${lado}</span></div>`;

/* ── 1. A redação: várias pessoas editando ao mesmo tempo, revisão, publicação e o Discord ── */
const FASES = [['edita', 'Edição'], ['revisa', 'Revisão'], ['site', 'No site'], ['discord', 'No Discord']];
const EDS = [
  { av: 'L', quem: 'Lia', papel: 'Editora', item: 'Build · Agente de Ataque', campo: 'Subatributos', texto: 'Taxa CRIT = Dano CRIT, ATQ%' },
  { av: 'T', quem: 'Teo', papel: 'Editor', item: 'Guia novo · Chefe da semana', campo: 'Fraquezas', texto: 'Gelo e Éter' },
];
function redacao(el, { aoFim } = {}) {
  const c = controle();
  el.classList.add('sv', 'sv-red');
  el.innerHTML = `${cab('Painel da equipe', '4 papéis')}
    <ol class="rd-fases">${FASES.map(([id, n], i) => `<li data-f="${id}"><span class="mono">0${i + 1}</span>${n}</li>`).join('')}</ol>
    <div class="sv-cena"></div>${FICTICIO()}`;
  const cena = el.querySelector('.sv-cena'), fases = [...el.querySelectorAll('.rd-fases li')];
  const fase = (id) => { const k = FASES.findIndex((f) => f[0] === id); fases.forEach((li, i) => { li.classList.toggle('on', i === k); li.classList.toggle('feito', i < k); }); };
  const edicao = () => {
    fase('edita');
    cena.innerHTML = `
      <p class="sv-passo mono"><span class="led"></span>Editando agora · 2 pessoas</p>
      <div class="rd-eds">${EDS.map((e) => `
        <div class="rd-ed">
          <div class="rd-quem"><span class="sv-av">${e.av}</span><b>${e.quem}</b><span class="rd-papel">${e.papel}</span></div>
          <p class="rd-item">${e.item}</p>
          <div class="rd-campo"><span class="mono">${e.campo}</span><p class="rd-digita"><span></span><i class="rd-cursor"></i></p></div>
          <button class="sv-btn chanfro" tabindex="-1">Enviar para revisão</button>
        </div>`).join('')}</div>
      <p class="rd-regra">Editor propõe; quem publica é revisor ou admin.</p>`;
  };
  const revisao = () => {
    fase('revisa');
    cena.innerHTML = `
      <p class="sv-passo mono">Revisão · 2 propostas na fila</p>
      <div class="rd-fila"><div class="on"><span class="sv-av">L</span>Lia · ${EDS[0].item}</div><div><span class="sv-av">T</span>Teo · ${EDS[1].item}</div></div>
      <div class="rd-diff">
        <p class="mono">${EDS[0].campo}</p>
        <div class="rd-l antes"><span>−</span><s>Dano CRIT, ATQ%, Taxa CRIT</s></div>
        <div class="rd-l depois"><span>+</span><b>${EDS[0].texto}</b></div>
      </div>
      <p class="rd-alerta"><b>Atenção:</b> a equipe alterou a build depois do envio. Aprovar substitui essas mudanças.</p>
      <div class="rd-acoes"><button class="sv-btn chanfro" tabindex="-1">Aprovar e publicar</button><button class="rd-sec" tabindex="-1">Rejeitar com motivo</button></div>`;
  };
  const publicado = () => {
    fase('site');
    cena.innerHTML = `
      <p class="sv-passo mono"><span class="led"></span>No site · em nome de quem propôs</p>
      <div class="rd-pub chanfro"><span class="mono">Build · Agente de Ataque</span><b>Publicada</b><small>por Lia · aprovada por Nina</small></div>
      <div class="rd-hist"><p class="mono">Histórico</p><ul>
        <li><p><b>Nina</b> aprovou a proposta de build “Agente de Ataque”</p><span>agora</span></li>
        <li><p><b>Rafa</b> salvou a build “Agente de Ataque”</p><span>2 min</span></li>
        <li><p><b>Teo</b> enviou para revisão a criação de guia “Chefe da semana”</p><span>3 min</span></li>
        <li><p><b>Lia</b> enviou para revisão uma alteração de build “Agente de Ataque”</p><span>3 min</span></li>
      </ul></div>`;
  };
  const discord = () => {
    fase('discord');
    cena.innerHTML = `
      <p class="sv-passo mono">No Discord · sozinho</p>
      <div class="sv-msg bot"><span class="sv-av"></span><div><p class="sv-quem">SUNVOID<span class="sv-tag">Bot</span><span class="rd-onde mono">#anúncios</span></p>
        <div class="rd-card chanfro"><span class="mono">Guia novo</span><b>Chefe da semana</b><small>Fraquezas: Gelo e Éter · por Teo</small></div></div></div>
      <div class="sv-msg bot rd-dm"><span class="sv-av"></span><div><p class="sv-quem">SUNVOID<span class="sv-tag">Bot</span><span class="rd-onde mono">mensagem para Lia</span></p>
        <p class="rd-dm-t">Proposta aprovada</p><p>Sua proposta de build <b>Agente de Ataque</b> foi aprovada e já está no site. Valeu por ajudar!</p></div></div>`;
  };
  // as duas pessoas digitam ao mesmo tempo, letra a letra
  async function digitar() {
    const alvos = [...cena.querySelectorAll('.rd-digita span')], k = [0, 0];
    while (k[0] < EDS[0].texto.length || k[1] < EDS[1].texto.length) {
      for (let i = 0; i < 2; i++) if (k[i] < EDS[i].texto.length && Math.random() < (i ? 0.55 : 0.8)) alvos[i].textContent = EDS[i].texto.slice(0, ++k[i]);
      await c.espera(70);
    }
  }
  if (calmo) { revisao(); return c; }

  (async () => {
    for (;;) {
      edicao(); await c.espera(700);
      await digitar(); await c.espera(500);
      const eds = [...cena.querySelectorAll('.rd-ed')];
      for (const ed of eds) {
        const b = ed.querySelector('.sv-btn');
        await tocar(c, b, ed);
        b.textContent = 'Enviada · aguardando revisão'; b.classList.add('rd-enviada'); ed.classList.add('enviado');
        await c.espera(500);
      }
      await c.espera(1200);
      revisao(); await c.espera(2600);
      const ap = cena.querySelector('.rd-acoes .sv-btn');
      await tocar(c, ap, cena); await c.espera(300);
      publicado(); await c.espera(3400);
      discord(); await c.espera(1400);
      cena.querySelector('.rd-dm').classList.add('on');
      await c.espera(3200);
      if (aoFim) { aoFim(); return; }
    }
  })().catch(() => {});
  return c;
}

/* ── 2. Um bot para o servidor inteiro: o que acontece num lado aparece no outro ── */
const EVENTOS = [
  { de: 'site', site: ['Apoio por Pix', 'Bia · R$ 10,00 aprovado'], dc: ['Cargo entregue', 'Bia agora é Bronze, com mensagem de agradecimento'] },
  { de: 'dc', dc: ['#suporte · Duda', 'Não consigo me inscrever na Liga'], site: ['Solicitações', 'Nova: Duda · inscrição na Liga'], suporte: 1 },
  { de: 'dc', dc: ['Mentor do Clube', 'Votação encerrada: Lia venceu'], site: ['Painel da equipe', 'Lia agora é editora'] },
];
function bot(el, { aoFim } = {}) {
  const c = controle();
  el.classList.add('sv', 'sv-bot');
  el.innerHTML = `${cab('Bot SUNVOID', '1.700+ membros')}
    <div class="sv-cena">
      <div class="bt-lados"><span class="mono">sunvoid.com.br</span><span class="mono">Discord</span></div>
      <div class="bt-linhas"></div>
      <p class="bt-conta">Uma conta só: entra no site com o Discord, sem senha nova.</p>
    </div>${FICTICIO()}`;
  const linhas = el.querySelector('.bt-linhas');
  const caixa = ([t, x], extra = '') => `<p class="mono">${t}</p><p>${x}</p>${extra}`;
  const linha = (ev) => {
    const d = document.createElement('div'); d.className = `bt-ev de-${ev.de}`;
    const botoes = ev.suporte ? '<div class="bt-bts"><button class="sv-btn chanfro" tabindex="-1">Assumir</button><button class="rd-sec" tabindex="-1">Responder pelo bot</button></div>' : '';
    d.innerHTML = `<div class="bt-site">${caixa(ev.site)}</div><i class="bt-fio"><b></b></i><div class="bt-dc">${caixa(ev.dc, botoes)}</div>`;
    return d;
  };
  if (calmo) { EVENTOS.forEach((ev) => { const d = linha(ev); d.classList.add('origem', 'chegou'); linhas.append(d); }); return c; }

  (async () => {
    for (;;) {
      linhas.innerHTML = '';
      await c.espera(500);
      for (const ev of EVENTOS) {
        const d = linha(ev); linhas.append(d);
        await c.espera(60); d.classList.add('origem');      // nasce de um lado
        await c.espera(1100); d.classList.add('viaja');     // o pulso atravessa
        await c.espera(700); d.classList.add('chegou');     // e aparece do outro
        if (ev.suporte) {
          await c.espera(1200);
          const dc = d.querySelector('.bt-dc'), b = dc.querySelector('.sv-btn');
          await tocar(c, b, dc);
          dc.querySelector('.bt-bts').innerHTML = '<span class="bt-status">Teo assumiu</span><button class="sv-btn chanfro" tabindex="-1">Resolver</button>';
          d.querySelector('.bt-site p:last-child').textContent = 'Duda · em atendimento';
          await c.espera(1300);
          await tocar(c, dc.querySelector('.sv-btn'), dc);
          dc.querySelector('.bt-bts').innerHTML = '<span class="bt-status ok">Resolvida · Duda recebeu a resposta por mensagem</span>';
          d.querySelector('.bt-site p:last-child').textContent = 'Duda · resolvida';
        }
        await c.espera(1500);
      }
      await c.espera(2600);
      if (aoFim) { aoFim(); return; }
    }
  })().catch(() => {});
  return c;
}

/* ── 3. Ofertas: a curadoria que se faz sozinha e sustenta o projeto ── */
const FONTES = [['steam', 'Steam', 1], ['epic', 'Epic', 1], ['nuuvem', 'Nuuvem', 1], ['ml', 'Mercado Livre', 0], ['amazon', 'Amazon', 0]];
const CANDIDATAS = [
  { f: 'steam', t: 'Jogo de estratégia', p: 'R$ 59,99', d: '−35%', fica: 0, por: 'Desconto abaixo de 50%' },
  { f: 'steam', t: 'RPG de ação', p: 'R$ 39,99', d: '−80%', fica: 1, selo: 'Menor preço da história' },
  { f: 'epic', t: 'Jogo de corrida', p: 'Grátis', d: 'para resgatar', fica: 1 },
  { f: 'ml', t: 'SSD de 1 TB', p: 'R$ 389,90', d: '−22%', fica: 1, afiliado: 1, hw: 1 },
];
function ofertas(el, { aoFim } = {}) {
  const c = controle();
  el.classList.add('sv', 'sv-of');
  el.innerHTML = `${cab('Ofertas', 'jogos e hardware')}
    <div class="sv-cena">
      <p class="sv-passo mono"><span class="led"></span>Curadoria · lendo as lojas</p>
      <ul class="of-lista"></ul>
      <div class="of-saidas">
        <div data-s="site"><p class="mono">Site</p><b>Ofertas no ar</b></div>
        <div data-s="dc"><p class="mono">#ofertas</p><b>Aviso por cargo</b></div>
        <div data-s="mail"><p class="mono">E-mail</p><b>Resumo semanal</b></div>
      </div>
    </div>${FICTICIO()}`;
  const lista = el.querySelector('.of-lista'), saidas = [...el.querySelectorAll('.of-saidas div')];
  const LOJA = Object.fromEntries(FONTES.map(([id, n, auto]) => [id, `${n} · ${auto ? 'sozinha' : 'favorito'}`]));
  const item = (o) => `<li class="${o.fica ? 'fica' : 'sai'} of-${o.f}"><span class="of-loja mono">${LOJA[o.f]}</span><b class="of-t">${o.t}</b><span class="of-p"><b>${o.p}</b><small>${o.d}</small></span>
    <span class="of-veredito">${o.fica ? (o.selo ? `<em class="chanfro">${o.selo}</em>` : '') + (o.afiliado ? '<em class="af">Link de afiliado</em>' : '') + (!o.selo && !o.afiliado ? '<em>Entra</em>' : '') : `Fica de fora: ${o.por.toLowerCase()}`}</span></li>`;
  if (calmo) { lista.innerHTML = CANDIDATAS.map(item).join(''); lista.querySelectorAll('li').forEach((li) => li.classList.add('on', 'julgado')); saidas.forEach((s) => s.classList.add('on')); return c; }

  (async () => {
    for (;;) {
      lista.innerHTML = ''; saidas.forEach((s) => s.classList.remove('on'));
      await c.espera(600);
      for (const o of CANDIDATAS) {
        lista.insertAdjacentHTML('beforeend', item(o));
        const li = lista.lastElementChild;
        await c.espera(40); li.classList.add('on');
        await c.espera(900); li.classList.add('julgado');
        await c.espera(o.fica ? 1100 : 1500);
        if (!o.fica) { li.classList.add('some'); await c.espera(500); } // a recusada sai e abre lugar
      }
      await c.espera(300);
      for (const s of saidas) { s.classList.add('on'); await c.espera(550); }
      await c.espera(3200);
      if (aoFim) { aoFim(); return; }
    }
  })().catch(() => {});
  return c;
}

export const CENAS = { conversa, teto, lista, redacao, bot, ofertas };
export { calmo, controle, tocar };
