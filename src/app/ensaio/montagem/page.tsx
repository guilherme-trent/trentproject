import type { Metadata, Viewport } from 'next';
import { Moldura, TopoC } from '@/portfolio/Portfolio';
import { rotaInicio } from '@/portfolio/conteudo';
import { CONTEUDO } from '@/portfolio/textos';
import { ReverMontagem } from '@/portfolio/ReverMontagem';
import { ContatoLinha, ContatoTerminal, ContatoTipo, TopoLinha, TopoTerminal, TopoTipo } from '@/portfolio/ensaio/Conceitos';
import '@/portfolio/ensaio-montagem.css';

export const viewport: Viewport = { themeColor: '#ffffff', colorScheme: 'light' };
export const metadata: Metadata = { title: 'Ensaio · Montagem dos cards', robots: { index: false, follow: false } };

/** ENSAIO de 07/12/2026: outras formas para os lugares dos cards pretos (a etiqueta do topo e o contato). */
const IDEIAS = [
  { id: 'tipo', letra: '1', nome: 'Tipografia', linha: 'Sem caixa: o tamanho da letra é o desenho. Um 3 enorme ao lado dos produtos; no contato, o nome em letra gigante e o e-mail como a frase principal.', Topo: TopoTipo, Contato: ContatoTipo },
  { id: 'linha', letra: '2', nome: 'Linha', linha: 'Um trilho com estações, como um mapa de metrô. Os três produtos são paradas; no contato, cada parada é um jeito de falar comigo.', Topo: TopoLinha, Contato: ContatoLinha },
  { id: 'term', letra: '3', nome: 'Terminal', linha: 'Perguntas e respostas, como na linha de comando: quem sou, como falar comigo, onde estão os links.', Topo: TopoTerminal, Contato: ContatoTerminal },
];

export default function EnsaioMontagem() {
  const c = CONTEUDO.pt;
  return (
    <Moldura c={c} outroIdioma={rotaInicio('en')} ancora="/">
      <section className="secao ensaio-montagem" aria-labelledby="titulo-ensaio">
        <p className="mono ensaio-rot"><span className="q" />Ensaio · 07/12</p>
        <h1 id="titulo-ensaio" className="condensada">No lugar dos cards pretos</h1>
        <p className="ensaio-lead">Três ideias para a etiqueta do topo e para o contato, com as mesmas informações. Nenhuma é um card preto: letra grande, fio fino e papel claro, que é o que as partículas montam bem. Toque para montar; Rever repete.</p>
        {IDEIAS.map(({ id, letra, nome, linha, Topo, Contato }) => (
          <article key={id} className="ensaio-jeito ensaio-conceito" aria-labelledby={`jeito-${id}`}>
            <header className="ensaio-cab">
              <span className="ensaio-letra condensada" aria-hidden="true">{letra}</span>
              <div>
                <h2 id={`jeito-${id}`} className="condensada">{letra} · {nome}</h2>
                <p>{linha}</p>
              </div>
              <ReverMontagem />
            </header>
            <div className="ensaio-cards">
              <TopoC c={c} particulas="pouso" mini={<Topo c={c} />} />
              <Contato c={c} id={`contato-${id}`} />
            </div>
          </article>
        ))}
      </section>
    </Moldura>
  );
}
