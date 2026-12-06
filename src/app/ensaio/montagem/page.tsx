import type { Metadata, Viewport } from 'next';
import { CartaoContato, MiniEtiqueta, Moldura, TopoC } from '@/portfolio/Portfolio';
import { rotaInicio } from '@/portfolio/conteudo';
import { CONTEUDO } from '@/portfolio/textos';
import { ReverMontagem } from '@/portfolio/ReverMontagem';
import '@/portfolio/ensaio-montagem.css';

export const viewport: Viewport = { themeColor: '#ffffff', colorScheme: 'light' };
export const metadata: Metadata = { title: 'Ensaio · Montagem dos cards', robots: { index: false, follow: false } };

/** ENSAIO de 07/12/2026: as peças pretas voltam; o preto entra inteiro e as partículas escrevem nele. */
export default function EnsaioMontagem() {
  const c = CONTEUDO.pt;
  return (
    <Moldura c={c} outroIdioma={rotaInicio('en')} ancora="/">
      <section className="secao ensaio-montagem" aria-labelledby="titulo-ensaio">
        <p className="mono ensaio-rot"><span className="q" />Ensaio · 07/12</p>
        <h1 id="titulo-ensaio" className="condensada">Escrita em luz</h1>
        <p className="ensaio-lead">As peças pretas voltaram. O preto não é montado: ele entra inteiro, descendo pelo cordão, e as partículas escrevem o conteúdo nele. A folha branca continua sendo construída como antes. Toque para montar; Rever repete.</p>

        <article className="ensaio-jeito ensaio-escrita" aria-labelledby="jeito-topo">
          <header className="ensaio-cab">
            <span className="ensaio-letra condensada" aria-hidden="true">01</span>
            <div>
              <h2 id="jeito-topo" className="condensada">Topo · prancheta e etiqueta</h2>
              <p>As partículas correm em ondas pela tela (o mouse entorta a onda). Segure o card: as ondas se curvam para o dedo e as partículas constroem a folha; continuando, escrevem a etiqueta. Soltou, para.</p>
            </div>
            <ReverMontagem />
          </header>
          <div className="ensaio-cards ensaio-um">
            <TopoC c={c} particulas="pouso" chegada="segurar" mini={<MiniEtiqueta c={c} particulas="escrita" pendurada chegada="segurar" />} />
          </div>
        </article>

        <article className="ensaio-jeito ensaio-escrita" aria-labelledby="jeito-contato">
          <header className="ensaio-cab">
            <span className="ensaio-letra condensada" aria-hidden="true">06</span>
            <div>
              <h2 id="jeito-contato" className="condensada">Contato · cartão preto</h2>
              <p>Depois do toque, o cartão desce inteiro pelo cordão e as partículas escrevem nome, cargo, e-mail e links.</p>
            </div>
            <ReverMontagem />
          </header>
          <div className="contato ensaio-contato">
            <span className="cordao-contato" aria-hidden="true" />
            <CartaoContato c={c} id="contato-escrita" particulas="escrita" />
          </div>
        </article>
      </section>
    </Moldura>
  );
}
