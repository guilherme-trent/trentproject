'use client';

import { useEffect } from 'react';
import { assentar, decifrar } from './leitura';
import './painel.css';

/**
 * O controle do painel de projetos (ENSAIO). O HTML de todas as fichas já veio do servidor; isto só:
 *  - troca a aba (clique, toque, setas, Home/End) seguindo o padrão de abas do WAI-ARIA (ativação automática);
 *  - guarda a aba no endereço (#p-<id>) e abre direto nela quando o link chega assim; #outros abre o primeiro
 *    dos "mais projetos" (é para lá que o cabeçalho do site aponta);
 *  - leva a ficha nova para o topo quando a pessoa já tinha rolado para dentro da anterior;
 *  - no celular, centraliza a aba escolhida na faixa deslizante; no computador, desliza o indicador verde;
 *  - no celular, abre e fecha o "Ler tudo sobre o projeto" (a ficha começa no resumo) e tira a faixa de abas
 *    de cena quando o fim da ficha (o "Próximo") aparece: presa até o fim do painel, ela cobria o botão e
 *    ficava sozinha sobre o vão até a seção seguinte;
 *  - LÊ a ficha nova: uma linha de varredura desce pelo trecho que está na tela e revela a ficha atrás dela,
 *    o nome do projeto e os números se decifram e o "Lido" da barra da ficha acende.
 * Movimento reduzido: sem varredura e sem rolagem suave; o nome e os números ainda se decifram (trocar letras
 * no lugar não desloca nada).
 */
export function ControlePainel() {
  useEffect(() => {
    const painel = document.querySelector<HTMLElement>('.inicio .painel');
    if (!painel) return;
    const lista = painel.querySelector<HTMLElement>('.painel-abas')!;
    const indicador = painel.querySelector<HTMLElement>('.painel-indicador');
    const menu = painel.querySelector<HTMLElement>('.painel-menu')!;
    const caixa = painel.querySelector<HTMLElement>('.painel-fichas')!;
    const abas = [...lista.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    const fichas = new Map(abas.map((a) => [a.dataset.id!, document.getElementById(`ficha-${a.dataset.id}`)!]));
    const ids = abas.map((a) => a.dataset.id!);
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const estreito = matchMedia('(max-width: 980px)');
    const celular = matchMedia('(max-width: 680px)');
    const cabecalho = document.querySelector<HTMLElement>('.inicio .cabecalho');
    const curva = 'cubic-bezier(.45,0,.25,1)';
    let atual = abas.find((a) => a.getAttribute('aria-selected') === 'true')?.dataset.id ?? ids[0];

    // a faixa de abas do celular sai de cena quando o "Próximo" da ficha aparece, e volta quando ele some por baixo
    const conferirFim = () => {
      const fim = fichas.get(atual)?.querySelector('.ficha-proximo');
      painel.classList.toggle('menu-fora', !!fim && fim.getBoundingClientRect().top < innerHeight);
    };

    // a faixa de abas do celular fica presa logo abaixo do cabeçalho, que muda de altura com a fonte
    const medirCabecalho = () => painel.style.setProperty('--topo-painel', `${cabecalho?.offsetHeight ?? 72}px`);
    medirCabecalho();
    /** Quanto do alto da tela está coberto (cabeçalho e, no celular, a faixa de abas). */
    const coberto = () => (cabecalho?.getBoundingClientRect().bottom ?? 0) + (estreito.matches ? menu.offsetHeight : 0);

    const posicionar = (suave: boolean) => {
      const aba = abas.find((a) => a.dataset.id === atual)!;
      if (indicador) {
        indicador.style.transition = suave && !calmo ? '' : 'none';
        indicador.style.transform = `translateY(${aba.offsetTop}px)`;
        indicador.style.height = `${aba.offsetHeight}px`;
      }
      if (lista.scrollWidth > lista.clientWidth + 1) {
        lista.scrollTo({ left: aba.offsetLeft - (lista.clientWidth - aba.offsetWidth) / 2, behavior: suave && !calmo ? 'smooth' : 'auto' });
      }
    };

    // as telas das fichas escondidas não carregam sozinhas (imagem preguiçosa dentro de display: none):
    // a primeira tela de cada ficha é pedida quando o navegador fica livre, e a ficha é lida com a tela já pronta
    const primeiraTela = (ficha: HTMLElement) => {
      // no celular a foto é o carrossel das telas do celular; o do computador fica escondido e nem carrega
      const img = (celular.matches && ficha.querySelector<HTMLImageElement>('.carrossel-cel img')) || ficha.querySelector<HTMLImageElement>('.carrossel-pc img, .foto img');
      if (img && img.loading !== 'eager') img.loading = 'eager';
      return img;
    };
    const telaPronta = (ficha: HTMLElement) => {
      const img = primeiraTela(ficha);
      if (!img || (img.complete && img.naturalWidth)) return Promise.resolve();
      return Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 400))]);
    };
    const pedirTelas = () => fichas.forEach((f) => primeiraTela(f));
    const ocioso = typeof requestIdleCallback === 'function' ? requestIdleCallback(pedirTelas, { timeout: 2500 }) : setTimeout(pedirTelas, 1500);

    const vivas: Animation[] = [];
    let leitura = 0;
    const ler = async (ficha: HTMLElement) => {
      const minha = ++leitura;
      const nome = ficha.querySelector<HTMLElement>('[data-ler]');
      if (nome) decifrar(nome, { duracao: 560, tudo: true });
      ficha.querySelectorAll<HTMLElement>('.numeros dt').forEach((dt, i) => decifrar(dt, { duracao: 650, espera: 180 + i * 110 }));
      const lido = ficha.querySelector('.ficha-lido');
      lido?.classList.remove('aceso');
      void (lido as HTMLElement | null)?.offsetWidth; // recomeça a animação do "Lido"
      lido?.classList.add('aceso');
      if (calmo) return;
      // a varredura só passa pelo trecho que a pessoa está vendo (a ficha pode ter três telas de altura)
      const r = ficha.getBoundingClientRect();
      const H = r.height;
      const de = Math.min(H, Math.max(0, coberto() - r.top));
      const ate = Math.min(H, Math.max(0, innerHeight - r.top));
      if (ate - de < 40) return;
      vivas.splice(0).forEach((a) => a.cancel());
      // fecha o que ainda não foi lido enquanto a tela termina de chegar (quase sempre já chegou)
      ficha.style.clipPath = `inset(0 0 ${H - de}px 0)`;
      await telaPronta(ficha);
      ficha.style.clipPath = '';
      if (minha !== leitura) return;
      ficha.querySelectorAll(':scope > .ficha-varredura').forEach((l) => l.remove());
      const linha = document.createElement('span');
      linha.className = 'ficha-varredura';
      linha.setAttribute('aria-hidden', 'true');
      ficha.append(linha);
      const duracao = 520 + Math.min(260, (ate - de) / 4);
      vivas.push(
        ficha.animate([{ clipPath: `inset(0 0 ${H - de}px 0)` }, { clipPath: `inset(0 0 ${H - ate}px 0)` }], { duration: duracao, easing: curva }),
        linha.animate([
          { transform: `translateY(${de}px)`, opacity: 1 },
          { transform: `translateY(${ate - 2}px)`, opacity: 1, offset: 0.9 },
          { transform: `translateY(${ate - 2}px)`, opacity: 0 },
        ], { duration: duracao, easing: curva }),
      );
      vivas[vivas.length - 1].finished.then(() => linha.remove(), () => linha.remove());
    };

    const selecionar = (id: string, { foco = false, rolar = true, animar = true, endereco = true } = {}) => {
      const ficha = fichas.get(id);
      if (!ficha) return;
      const mudou = id !== atual;
      atual = id;
      abas.forEach((a) => {
        const sim = a.dataset.id === id;
        a.setAttribute('aria-selected', String(sim));
        a.tabIndex = sim ? 0 : -1;
      });
      fichas.forEach((f, k) => {
        f.hidden = k !== id;
        if (k !== id) f.querySelectorAll<HTMLElement>('[data-final]').forEach(assentar);
      });
      posicionar(true);
      if (foco) abas.find((a) => a.dataset.id === id)!.focus();
      if (endereco) history.replaceState(null, '', `#p-${id}`);
      // quem já tinha rolado para dentro da ficha anterior vê a nova desde o começo
      if (rolar) {
        const topo = caixa.getBoundingClientRect().top;
        if (topo < coberto() - 1) scrollBy({ top: topo - coberto() - 12, behavior: 'auto' });
      }
      if (animar && mudou) void ler(ficha);
      conferirFim();
    };

    const aoClicar = (e: MouseEvent) => {
      const aba = (e.target as Element).closest<HTMLButtonElement>('[role="tab"]');
      if (aba) selecionar(aba.dataset.id!);
    };
    const aoTeclar = (e: KeyboardEvent) => {
      const i = ids.indexOf(atual);
      const destino = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: ids.length - 1 }[e.key];
      if (destino === undefined) return;
      e.preventDefault();
      selecionar(ids[(destino + ids.length) % ids.length], { foco: true, rolar: false });
    };
    const aoProximo = (e: MouseEvent) => {
      const lerMais = (e.target as Element).closest<HTMLElement>('[data-ler-mais]');
      if (lerMais) {
        const ficha = lerMais.closest<HTMLElement>('.ficha')!;
        const aberta = ficha.classList.toggle('completa');
        lerMais.setAttribute('aria-expanded', String(aberta));
        lerMais.firstElementChild!.textContent = (aberta ? lerMais.dataset.fechar : lerMais.dataset.abrir) ?? '';
        // fechando, o botão volta para perto de onde estava (o texto que some fica acima dele)
        if (!aberta) lerMais.scrollIntoView({ block: 'center', behavior: 'auto' });
        return;
      }
      const botao = (e.target as Element).closest<HTMLElement>('[data-proximo]');
      if (!botao) return;
      selecionar(botao.dataset.proximo!);
      fichas.get(botao.dataset.proximo!)!.focus({ preventScroll: true });
    };
    const aoMirar = (e: Event) => {
      const aba = (e.target as Element).closest<HTMLButtonElement>('[role="tab"]');
      const f = aba && fichas.get(aba.dataset.id!);
      if (f) primeiraTela(f);
    };
    lista.addEventListener('pointerover', aoMirar);
    lista.addEventListener('focusin', aoMirar);
    lista.addEventListener('click', aoClicar);
    lista.addEventListener('keydown', aoTeclar);
    caixa.addEventListener('click', aoProximo);

    // o endereço: #p-<id> abre a aba; #outros (link do cabeçalho do site) abre o primeiro dos mais projetos
    const daEndereco = (primeiraVez: boolean) => {
      const h = decodeURIComponent(location.hash);
      const id = h.startsWith('#p-') ? h.slice(3) : h === '#outros' ? abas.find((a) => !a.classList.contains('destaque'))?.dataset.id : undefined;
      if (!id || !fichas.has(id)) return;
      selecionar(id, { animar: !primeiraVez, rolar: false, endereco: h !== '#outros' });
      painel.scrollIntoView({ behavior: primeiraVez || calmo ? 'auto' : 'smooth' });
    };
    daEndereco(true);
    const aoMudarEndereco = () => daEndereco(false);
    addEventListener('hashchange', aoMudarEndereco);

    // a primeira ficha é lida quando o painel aparece
    const vista = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      vista.disconnect();
      void ler(fichas.get(atual)!);
    }, { threshold: 0.25 });
    vista.observe(caixa);

    const fins = new IntersectionObserver(conferirFim);
    caixa.querySelectorAll('.ficha-proximo').forEach((b) => fins.observe(b));

    const aoRedimensionar = () => { medirCabecalho(); posicionar(false); };
    addEventListener('resize', aoRedimensionar);
    document.fonts?.ready.then(() => posicionar(false));
    posicionar(false);
    painel.classList.add('pronto');

    return () => {
      lista.removeEventListener('pointerover', aoMirar);
      lista.removeEventListener('focusin', aoMirar);
      lista.removeEventListener('click', aoClicar);
      lista.removeEventListener('keydown', aoTeclar);
      caixa.removeEventListener('click', aoProximo);
      removeEventListener('hashchange', aoMudarEndereco);
      removeEventListener('resize', aoRedimensionar);
      vista.disconnect();
      fins.disconnect();
      vivas.forEach((a) => a.cancel());
      if (typeof cancelIdleCallback === 'function') cancelIdleCallback(ocioso as number); else clearTimeout(ocioso);
    };
  }, []);
  return null;
}
