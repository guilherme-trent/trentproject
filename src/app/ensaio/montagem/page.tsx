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
  { id: 'planta', letra: 'C1', nome: 'Planta · cobre', linha: 'As partículas desenham o contorno e as letras. Depois o card cobre o desenho, de cima para baixo.' },
  { id: 'planta-cresce', letra: 'C2', nome: 'Planta · cresce', linha: 'O mesmo desenho. O card brota das linhas para dentro, enquanto elas se apagam.' },
  { id: 'planta-onda', letra: 'C3', nome: 'Planta · onda', linha: 'Um anel sai do meio do card. Cada linha acende quando ele passa e vira card atrás dele.' },
  { id: 'planta-po', letra: 'C4', nome: 'Planta · pó', linha: 'O card aparece em grãos finos sorteados, primeiro junto das linhas, até fechar.' },
  { id: 'leitura', letra: 'B', nome: 'Leitura', linha: 'As partículas se juntam numa linha de luz que desce e imprime o card nítido atrás dela.' },
  { id: 'tear', letra: 'D', nome: 'Tear', linha: 'As partículas correm linha por linha, da esquerda para a direita, tecendo o card.' },
];

export default function EnsaioMontagem() {
  const c = CONTEUDO.pt;
  return (
    <Moldura c={c} outroIdioma={rotaInicio('en')} ancora="/">
      <section className="secao ensaio-montagem" aria-labelledby="titulo-ensaio">
        <p className="mono ensaio-rot"><span className="q" />Ensaio · 07/12</p>
        <h1 id="titulo-ensaio" className="condensada">Como os cards se montam</h1>
        <p className="ensaio-lead">Jeitos de as partículas construírem o mesmo card. Em foco: o A e as quatro transições da planta (C1 a C4). Toque em cada um para montar. O botão Rever repete a montagem da linha.</p>
        {JEITOS.map((j) => (
          <article key={j.id} className="ensaio-jeito" aria-labelledby={`jeito-${j.id}`}>
            <header className="ensaio-cab">
              <span className="ensaio-letra condensada" aria-hidden="true">{j.letra}</span>
              <div>
                <h2 id={`jeito-${j.id}`} className="condensada">{j.letra} · {j.nome}</h2>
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
