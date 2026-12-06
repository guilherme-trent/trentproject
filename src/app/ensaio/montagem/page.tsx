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
  { id: 'e1', estilo: 'estilo-claro', letra: 'E1', nome: 'Etiqueta clara', linha: 'O mesmo desenho, em negativo: papel branco, contorno de tinta e o verde nos detalhes. Recomendado: é o card branco que você já aprovou, com o desenho de etiqueta.', reco: true },
  { id: 'e2', estilo: 'estilo-ficha', letra: 'E2', nome: 'Ficha técnica', linha: 'Cada dado na sua linha, separada por fio fino, como a folha de habilidades do topo. O nome grande abre a ficha.' },
  { id: 'e3', estilo: 'estilo-painel', letra: 'E3', nome: 'Papel cinza com lombada', linha: 'Papel levemente cinza sobre o branco da página e uma lombada fina de tinta à esquerda. O preto vira só uma linha.' },
  { id: 'hoje', estilo: '', letra: 'H', nome: 'Hoje (preto)', linha: 'Para comparar: o card preto atual, com o preto em maré.', escuro: 'frente' },
];

export default function EnsaioMontagem() {
  const c = CONTEUDO.pt;
  return (
    <Moldura c={c} outroIdioma={rotaInicio('en')} ancora="/">
      <section className="secao ensaio-montagem" aria-labelledby="titulo-ensaio">
        <p className="mono ensaio-rot"><span className="q" />Ensaio · 07/12</p>
        <h1 id="titulo-ensaio" className="condensada">Estilos de card para as partículas</h1>
        <p className="ensaio-lead">Estilos para os dois cards que hoje são pretos (o contato e a etiqueta do topo), feitos para as partículas: papel claro, linhas e texto. Todos montam com o pouso. Toque em cada um para montar. O botão Rever repete a montagem da linha.</p>
        {JEITOS.map((j) => (
          <article key={j.id} className={`ensaio-jeito ${j.estilo}`} aria-labelledby={`jeito-${j.id}`}>
            <header className="ensaio-cab">
              <span className="ensaio-letra condensada" aria-hidden="true">{j.letra}</span>
              <div>
                <h2 id={`jeito-${j.id}`} className="condensada">{j.letra} · {j.nome}{j.reco && <span className="ensaio-reco mono">Recomendado</span>}</h2>
                <p>{j.linha}</p>
              </div>
              <ReverMontagem />
            </header>
            <div className="ensaio-cards">
              <TopoC c={c} particulas="pouso" escuro={j.escuro} />
              <div className="contato"><CartaoContato c={c} id={`contato-${j.id}`} particulas="pouso" escuro={j.escuro} /></div>
            </div>
          </article>
        ))}
      </section>
    </Moldura>
  );
}
