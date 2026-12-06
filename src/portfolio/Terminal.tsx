import { PESSOA, type Conteudo } from './conteudo';
import { TOPO_ENSAIO } from './Portfolio';
import './terminal.css';

/*
 * O TERMINAL (escolhido em 07/12/2026, no lugar dos cards pretos): perguntas e respostas de linha de comando num
 * quadro claro. Papel branco, fio fino e letra: é o que as partículas montam nítido (o preto liso aparecia em
 * pedaços ao montar).
 */

/** No topo, pendurado sobre a folha de habilidades: os três produtos no ar. */
export function TopoTerminal({ c }: { c: Conteudo }) {
  const e = TOPO_ENSAIO[c.idioma];
  return (
    <div className="term term-topo">
      <p className="term-barra" aria-hidden="true"><i /><i /><i /><span>{c.idioma === 'pt' ? 'em-producao' : 'in-production'}</span></p>
      <div className="term-corpo">
        <p><span className="term-p" aria-hidden="true">$</span> ls produtos/ --no-ar</p>
        <ul>
          {e.produtos.map((p) => (
            <li key={p.nome} className="term-saida"><span className="term-led" aria-hidden="true" />{p.nome}<small>{p.num}</small></li>
          ))}
        </ul>
        <p className="term-saida term-fim">{`3 ${e.produtosEmProducao}`}</p>
      </div>
    </div>
  );
}

/** O contato: quem sou à esquerda; como falar comigo à direita (no celular, um embaixo do outro). */
export function ContatoTerminal({ c, id = 'titulo-contato', particulas = 'pouso' }: { c: Conteudo; id?: string; particulas?: string }) {
  return (
    <div className="term term-contato" data-particulas={particulas}>
      <p className="term-barra"><i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" /><span>{`06 · ${c.contato.titulo.toLowerCase()}.sh`}</span></p>
      <div className="term-corpo">
        <div>
          <p><span className="term-p" aria-hidden="true">$</span> whoami</p>
          <h2 id={id} className="term-saida term-nome condensada">{PESSOA.nome}</h2>
          <p className="term-saida">{c.topo.cargo}</p>
        </div>
        <div>
          <p><span className="term-p" aria-hidden="true">$</span> {c.idioma === 'pt' ? 'contato --email' : 'contact --email'}</p>
          <p className="term-saida"><a className="term-email" href={`mailto:${PESSOA.email}`}>{PESSOA.email} <span aria-hidden="true">→</span></a></p>
          <p><span className="term-p" aria-hidden="true">$</span> ls links/</p>
          <p className="term-saida term-ls">
            <a href={PESSOA.linkedin} target="_blank" rel="noreferrer">linkedin ↗</a>
            <a href={PESSOA.github} target="_blank" rel="noreferrer">github ↗</a>
            <a href={c.curriculo.pdf} download>{c.idioma === 'pt' ? 'curriculo.pdf' : 'resume.pdf'} ↓</a>
          </p>
        </div>
        <p className="term-cursor-linha" aria-hidden="true"><span className="term-p">$</span> <i className="term-cursor" /></p>
      </div>
    </div>
  );
}
