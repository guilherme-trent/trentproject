/**
 * A "leitura" de um texto: ele vira símbolos e se decifra da esquerda para a direita. A mesma linguagem dos
 * rótulos cifrados do Animacoes, para os textos que o painel lê de novo a cada troca de aba (nome do projeto
 * e números). O texto certo fica guardado em data-final e no aria-label (o leitor de tela nunca ouve cifra).
 *  - `tudo`: troca letras e números (nomes); sem ele, só os dígitos giram (números: "22 mil+" mantém a forma).
 * As trocas acontecem a cada 50 ms, não a cada quadro: a cada quadro fica nervoso demais.
 */
const SIMBOLOS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789/<>#*+=';
const rodando = new WeakMap<HTMLElement, number>();

export function decifrar(el: HTMLElement, { duracao = 650, espera = 0, tudo = false }: { duracao?: number; espera?: number; tudo?: boolean } = {}) {
  cancelAnimationFrame(rodando.get(el) ?? 0);
  const final = (el.dataset.final ??= el.textContent ?? '');
  if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', final);
  const troca = (c: string) => (tudo ? (/\s|[·.,]/.test(c) ? c : SIMBOLOS[Math.floor(Math.random() * SIMBOLOS.length)]) : /\d/.test(c) ? String(Math.floor(Math.random() * 10)) : c);
  const sorteio = (certos: number) => [...final].map((c, i) => (i < certos ? c : troca(c))).join('');
  el.textContent = sorteio(0);
  const inicio = performance.now() + espera;
  let antes = 0;
  const passo = (agora: number) => {
    const t = (agora - inicio) / duracao;
    if (t >= 1) { el.textContent = final; rodando.delete(el); return; }
    if (agora - antes > 50) { antes = agora; el.textContent = sorteio(Math.max(0, Math.floor(t * final.length))); }
    rodando.set(el, requestAnimationFrame(passo));
  };
  rodando.set(el, requestAnimationFrame(passo));
}

/** Para a leitura e devolve o texto certo. */
export function assentar(el: HTMLElement) {
  cancelAnimationFrame(rodando.get(el) ?? 0);
  rodando.delete(el);
  if (el.dataset.final !== undefined) el.textContent = el.dataset.final;
}
