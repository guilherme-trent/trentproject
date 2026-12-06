import type { Metadata, Viewport } from 'next';
import { CartaoContato, Moldura, TopoC } from '@/portfolio/Portfolio';
import { rotaInicio } from '@/portfolio/conteudo';
import { CONTEUDO } from '@/portfolio/textos';
import { ReverMontagem } from '@/portfolio/ReverMontagem';
import '@/portfolio/ensaio-montagem.css';

export const viewport: Viewport = { themeColor: '#ffffff', colorScheme: 'light' };
export const metadata: Metadata = { title: 'Ensaio · Montagem dos cards', robots: { index: false, follow: false } };

/** ENSAIO de 07/12/2026: os jeitos de as partículas construírem os cards, lado a lado, para escolher um. */
const JEITOS = [
  { id: 'pouso', letra: 'A', nome: 'Pouso', linha: 'O de antes. Cada partícula pousa e o card aparece onde ela cai.' },
  { id: 'po2', letra: 'A2', nome: 'Pouso em pó de 2 px', linha: 'O pouso sem os cubinhos. Cada partícula deixa uma nuvem de grãos de 2 px: densa no meio, rala na borda.' },
  { id: 'po1', letra: 'A1', nome: 'Pouso em pó de 1 px', linha: 'O mesmo, com grãos de 1 px: o mais fino que a tela mostra.' },
  { id: 'leitura', letra: 'B', nome: 'Leitura', linha: 'As partículas viram uma linha de luz que desce e imprime o card nítido atrás dela.', recomendada: true },
  { id: 'planta', letra: 'C', nome: 'Planta', linha: 'As partículas desenham o contorno e as letras do card. Depois o card cobre o desenho, de cima para baixo.' },
  { id: 'tear', letra: 'D', nome: 'Tear', linha: 'As partículas correm linha por linha, da esquerda para a direita, tecendo o card.' },
];

export default function EnsaioMontagem() {
  const c = CONTEUDO.pt;
  return (
    <Moldura c={c} outroIdioma={rotaInicio('en')} ancora="/">
      <section className="secao ensaio-montagem" aria-labelledby="titulo-ensaio">
        <p className="mono ensaio-rot"><span className="q" />Ensaio · 07/12</p>
        <h1 id="titulo-ensaio" className="condensada">Como os cards se montam</h1>
        <p className="ensaio-lead">Quatro jeitos de as partículas construírem o mesmo card. Toque em cada um para montar. O botão Rever repete a montagem da linha.</p>
        {JEITOS.map((j) => (
          <article key={j.id} className="ensaio-jeito" aria-labelledby={`jeito-${j.id}`}>
            <header className="ensaio-cab">
              <span className="ensaio-letra condensada" aria-hidden="true">{j.letra}</span>
              <div>
                <h2 id={`jeito-${j.id}`} className="condensada">{j.letra} · {j.nome}{j.recomendada && <span className="ensaio-reco mono">Recomendada</span>}</h2>
                <p>{j.linha}</p>
              </div>
              <ReverMontagem />
            </header>
            <div className="ensaio-cards">
              <TopoC c={c} particulas={j.id} />
              <div className="contato"><CartaoContato c={c} id={`contato-${j.id}`} particulas={j.id} /></div>
            </div>
          </article>
        ))}
      </section>
    </Moldura>
  );
}
