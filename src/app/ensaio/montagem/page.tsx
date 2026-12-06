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
  { id: 'a1', particulas: 'pouso', escuro: 'esfumado', letra: 'A1', nome: 'Pouso · preto esfumado', linha: 'O atual. O preto aparece em manchas suaves onde as partículas pousam.' },
  { id: 'a2', particulas: 'pouso', escuro: 'nevoa', letra: 'A2', nome: 'Pouso · preto em névoa', linha: 'Manchas bem largas e fracas que se somam: o preto escurece liso, sem mancha nem buraco.' },
  { id: 'a3', particulas: 'pouso', escuro: 'grao', letra: 'A3', nome: 'Pouso · preto em grão', linha: 'O preto aparece em grãos de 1 px sorteados, como areia escura assentando. O branco não muda.' },
  { id: 'a4', particulas: 'pouso', escuro: 'frente', letra: 'A4', nome: 'Pouso · preto em maré', linha: 'O preto sobe liso logo atrás das partículas que já pousaram, de cima para baixo. As letras seguem o pouso.' },
];

export default function EnsaioMontagem() {
  const c = CONTEUDO.pt;
  return (
    <Moldura c={c} outroIdioma={rotaInicio('en')} ancora="/">
      <section className="secao ensaio-montagem" aria-labelledby="titulo-ensaio">
        <p className="mono ensaio-rot"><span className="q" />Ensaio · 07/12</p>
        <h1 id="titulo-ensaio" className="condensada">Como os cards se montam</h1>
        <p className="ensaio-lead">O pouso escolhido, com quatro jeitos de o fundo preto aparecer. O branco é o mesmo em todos. Toque em cada um para montar. O botão Rever repete a montagem da linha.</p>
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
              <TopoC c={c} particulas={j.particulas} escuro={j.escuro} />
              <div className="contato"><CartaoContato c={c} id={`contato-${j.id}`} particulas={j.particulas} escuro={j.escuro} /></div>
            </div>
          </article>
        ))}
      </section>
    </Moldura>
  );
}
