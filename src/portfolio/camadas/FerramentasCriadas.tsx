'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import type { Idioma } from '../conteudo';
import './ferramentas-criadas.css';

/** Um texto para quem usa mouse e outro para quem toca (o CSS mostra um só, por @media (hover)). */
const M = ({ mouse, toque }: { mouse: string; toque: string }) => (
  <><span className="so-mouse">{mouse}</span><span className="so-toque">{toque}</span></>
);

const TEXTO = {
  pt: {
    titulo: 'Ferramentas que eu criei', lado: 'Feitas para os meus projetos. Aqui, trabalhando.',
    particulas: {
      rot: '01 · Web · tempo real', nome: 'Motor de partículas',
      texto: 'O motor que monta os cards deste site. Cada partícula sabe para onde ir, e juntas elas viram qualquer forma: um card, um gráfico, um nome, o seu desenho.',
      faca: [
        <><b><M mouse="Clique" toque="Toque" /></b> e uma onda espalha tudo. A forma se refaz sozinha.</>,
        <><b><M mouse="Arraste" toque="Desenhar" /></b> <M mouse="com o mouse" toque="e passe o dedo" />: o seu traço vira a próxima forma.</>,
        <><b>Passe</b> o mouse: elas abrem caminho e voltam.</>,
      ],
      tela: 'Partículas formando figuras. Desenhe para criar uma forma.', formas: 'Formas', desenhar: 'Desenhar', hud: 'Forma 01/06 · Redemoinho',
    },
    motion: {
      rot: '02 · Vídeo · Remotion', nome: 'Motor de motion',
      texto: 'Um roteiro escrito em dados vira vídeo na identidade de cada projeto. A mesma peça sai para Reels, vídeo largo e post, sem refazer nada.',
      faca: [
        <><b>Arraste a agulha</b>: cada quadro é calculado, para frente ou para trás.</>,
        <><b>Troque a marca</b>: o mesmo roteiro com outra identidade.</>,
        <><b>Troque o formato</b>: a cena se recompõe.</>,
      ],
      marca: 'Marca', formato: 'Formato', pausar: 'Pausar', tempo: '00:00,0 · quadro 0/180',
    },
    mapa: {
      rot: '03 · Produto · qualidade', nome: 'Midfielder',
      texto: 'O mapa vivo dos meus apps, lido direto do código. Antes de mexer numa peça, ele mostra quais telas mudam junto e o que testar.',
      faca: [
        <><b>Escolha uma peça</b>: as telas que mudam junto acendem.</>,
        <><b><M mouse="Clique" toque="Toque" /> numa tela</b>: aparecem as portas dela.</>,
        <><b>Arraste as telas</b>: o mapa se reorganiza.</>,
      ],
      num: [['60', 'telas'], ['814', 'ligações'], ['982', 'peças']], fonte: 'MEI Place · mapa de 05/12',
      pecas: 'Peças do código', mexer: 'Mexer em', svg: 'Mapa de telas do MEI Place',
    },
  },
  en: {
    titulo: 'Tools I built', lado: 'Made for my own projects. Here, at work.',
    particulas: {
      rot: '01 · Web · real time', nome: 'Particle engine',
      texto: 'The engine that builds the cards on this site. Each particle knows where to go, and together they become any shape: a card, a chart, a name, your drawing.',
      faca: [
        <><b><M mouse="Click" toque="Tap" /></b> and a wave scatters everything. The shape rebuilds itself.</>,
        <><b><M mouse="Drag" toque="Draw" /></b> <M mouse="with the mouse" toque="and swipe" />: your stroke becomes the next shape.</>,
        <><b>Hover</b>: they make way and come back.</>,
      ],
      tela: 'Particles forming shapes. Draw to create one.', formas: 'Shapes', desenhar: 'Draw', hud: 'Shape 01/06 · Swirl',
    },
    motion: {
      rot: '02 · Video · Remotion', nome: 'Motion engine',
      texto: 'A script written as data becomes a video in each project’s identity. The same piece goes out as a Reel, a wide video and a post, with nothing redone.',
      faca: [
        <><b>Drag the playhead</b>: every frame is computed, forward or backward.</>,
        <><b>Switch the brand</b>: the same script with another identity.</>,
        <><b>Switch the format</b>: the scene recomposes itself.</>,
      ],
      marca: 'Brand', formato: 'Format', pausar: 'Pause', tempo: '00:00,0 · frame 0/180',
    },
    mapa: {
      rot: '03 · Product · quality', nome: 'Midfielder',
      texto: 'The living map of my apps, read straight from the code. Before touching a piece, it shows which screens change with it and what to test.',
      faca: [
        <><b>Pick a piece</b>: the screens that change with it light up.</>,
        <><b><M mouse="Click" toque="Tap" /> a screen</b>: its links appear.</>,
        <><b>Drag the screens</b>: the map rearranges itself.</>,
      ],
      num: [['60', 'screens'], ['814', 'links'], ['982', 'pieces']], fonte: 'MEI Place · map from Dec 5',
      pecas: 'Code pieces', mexer: 'Change', svg: 'MEI Place screen map',
    },
  },
};

/**
 * "Ferramentas que eu criei": cada ferramenta trabalhando, com uma interação própria. O HTML vem do servidor;
 * o comportamento (ferramentas-criadas.js) liga quando a seção chega perto da tela, para não pesar a entrada.
 */
export function FerramentasCriadas({ idioma, cabecalho }: { idioma: Idioma; cabecalho: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const t = TEXTO[idioma];
  useEffect(() => {
    const raiz = ref.current!;
    let ligado = false;
    let desligar: (() => void) | null = null;
    let saiu = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || ligado) return;
      ligado = true; io.disconnect();
      import('./ferramentas-criadas.js').then((m) => { if (!saiu) desligar = m.ligarFerramentas(raiz, idioma); });
    }, { rootMargin: '1200px 0px' });
    io.observe(raiz);
    // ao sair da página (um projeto, outro idioma), os laços param: na volta, liga de novo uma vez só
    return () => { saiu = true; io.disconnect(); desligar?.(); };
  }, [idioma]);

  return (
    <section id="ferramentas" className="arsenal secao escura" aria-labelledby="titulo-arsenal" ref={ref}>
      {cabecalho}

      <article className="ars" data-ars="particulas">
        <div className="ars-texto">
          <p className="mono">{t.particulas.rot}</p>
          <h3 className="condensada">{t.particulas.nome}</h3>
          <p>{t.particulas.texto}</p>
          <ul className="ars-faca">{t.particulas.faca.map((f, i) => <li key={i} className={i === 2 ? 'so-mouse' : undefined}>{f}</li>)}</ul>
        </div>
        <div className="ars-palco p-palco">
          <canvas aria-label={t.particulas.tela} />
          <p className="p-hud mono"><span className="led" /><span className="p-qual">{t.particulas.hud}</span></p>
          <p className="p-conta mono" />
          <div className="p-baixo">
            <div className="p-formas" role="group" aria-label={t.particulas.formas} />
            <button type="button" className="p-desenhar" aria-pressed="false">{t.particulas.desenhar}</button>
          </div>
          <i className="p-ciclo" />
        </div>
      </article>

      <article className="ars" data-ars="motion">
        <div className="ars-texto">
          <p className="mono">{t.motion.rot}</p>
          <h3 className="condensada">{t.motion.nome}</h3>
          <p>{t.motion.texto}</p>
          <ul className="ars-faca">{t.motion.faca.map((f, i) => <li key={i}>{f}</li>)}</ul>
        </div>
        <div className="ars-palco m-palco">
          <div className="m-topo">
            <div className="m-grupo" role="group" aria-label={t.motion.marca}><span className="mono">{t.motion.marca}</span></div>
            <div className="m-grupo" role="group" aria-label={t.motion.formato}><span className="mono">{t.motion.formato}</span></div>
          </div>
          <div className="m-area"><div className="m-video" /></div>
          <div className="m-linha">
            <div className="m-cab"><button type="button" className="m-play" aria-label={t.motion.pausar}>❚❚</button><span className="m-tempo mono">{t.motion.tempo}</span></div>
            <div className="m-trilhas" />
          </div>
        </div>
      </article>

      <article className="ars" data-ars="mapa">
        <div className="ars-texto">
          <p className="mono">{t.mapa.rot}</p>
          <h3 className="condensada">{t.mapa.nome}</h3>
          <p>{t.mapa.texto}</p>
          <ul className="ars-faca">{t.mapa.faca.map((f, i) => <li key={i}>{f}</li>)}</ul>
          <div className="ars-num">{t.mapa.num.map(([n, r]) => <div key={r}><b>{n}</b><span>{r}</span></div>)}</div>
          <p className="ars-fonte mono">{t.mapa.fonte}</p>
        </div>
        <div className="ars-palco f-palco">
          <div className="f-pecas" role="group" aria-label={t.mapa.pecas}><span className="f-rot">{t.mapa.mexer}</span></div>
          <svg className="f-svg" aria-label={t.mapa.svg} />
          <p className="f-info" />
        </div>
      </article>
    </section>
  );
}
