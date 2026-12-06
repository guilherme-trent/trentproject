import { PESSOA, type Conteudo } from '../conteudo';
import { TOPO_ENSAIO } from '../Portfolio';
import './conceitos.css';

/*
 * ENSAIO de 07/12/2026: outras formas para os dois lugares que eram cards pretos (a etiqueta "3 produtos" do topo
 * e o cartão do contato), com as mesmas informações. Feitas para as partículas: letra grande, fio fino e papel
 * claro (o motor pinta cor lisa, borda, fio e texto).
 */

const linkedinCurto = PESSOA.linkedin.replace(/^https:\/\/www\.linkedin\.com|\/$/g, '');
const githubCurto = PESSOA.github.replace(/^https:\/\/github\.com\//, '');

/* ── 1 · Tipografia: o tamanho da letra é o desenho ── */
export function TopoTipo({ c }: { c: Conteudo }) {
  const e = TOPO_ENSAIO[c.idioma];
  return (
    <div className="cx-topo cx-tipo">
      <span className="cx-tipo-num condensada" aria-hidden="true">3</span>
      <div>
        <b className="cx-tipo-tit">{e.produtosEmProducao}</b>
        <ul>
          {e.produtos.map((p) => (
            <li key={p.nome}><span className="q" /><span className="condensada">{p.nome}</span><small>{p.num}</small></li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ContatoTipo({ c, id }: { c: Conteudo; id: string }) {
  return (
    <div className="cx-contato cx-assina" data-particulas="pouso">
      <p className="mono cx-rot"><span className="q" />{`06 · ${c.contato.titulo}`}</p>
      <h2 id={id} className="condensada">{PESSOA.nome}</h2>
      <p className="mono cx-cargo">{c.topo.cargo}</p>
      <a className="cx-email" href={`mailto:${PESSOA.email}`}>{PESSOA.email}<span aria-hidden="true">→</span></a>
      <p className="mono cx-links">
        <a href={PESSOA.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
        <a href={PESSOA.github} target="_blank" rel="noreferrer">GitHub ↗</a>
        <a href={c.curriculo.pdf} download>{c.contato.baixar} ↓</a>
      </p>
    </div>
  );
}

/* ── 2 · Linha: um trilho com estações, como um mapa de metrô ── */
export function TopoLinha({ c }: { c: Conteudo }) {
  const e = TOPO_ENSAIO[c.idioma];
  return (
    <div className="cx-topo cx-linha-topo">
      <p className="mono cx-rot"><span className="q" />{`3 ${e.produtosEmProducao}`}</p>
      <div className="cx-trilho-caixa">
        <span className="cx-trilho" aria-hidden="true" />
        <ol>
          {e.produtos.map((p) => (
            <li key={p.nome}><i className="cx-ponto" aria-hidden="true" /><b className="condensada">{p.nome}</b><small>{p.num}</small></li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export function ContatoLinha({ c, id }: { c: Conteudo; id: string }) {
  // o e-mail é a ação principal: fica grande, acima do trilho; as paradas são os outros caminhos
  const paradas = [
    { rot: 'LinkedIn', valor: linkedinCurto, href: PESSOA.linkedin, fora: true },
    { rot: 'GitHub', valor: githubCurto, href: PESSOA.github, fora: true },
    { rot: c.idioma === 'pt' ? 'Currículo' : 'Résumé', valor: 'PDF ↓', href: c.curriculo.pdf, baixar: true },
  ];
  return (
    <div className="cx-contato cx-linha" data-particulas="pouso">
      <div className="cx-linha-cab">
        <p className="mono cx-rot"><span className="q" />{`06 · ${c.contato.titulo}`}</p>
        <h2 id={id} className="condensada">{PESSOA.nome}</h2>
        <p className="mono cx-cargo">{c.topo.cargo}</p>
        <a className="cx-email" href={`mailto:${PESSOA.email}`}>{PESSOA.email}<span aria-hidden="true">→</span></a>
      </div>
      <div className="cx-trilho-caixa">
        <span className="cx-trilho" aria-hidden="true" />
        <ol>
          {paradas.map((p) => (
            <li key={p.rot}>
              <a href={p.href} {...(p.fora ? { target: '_blank', rel: 'noreferrer' } : {})} {...(p.baixar ? { download: true } : {})}>
                <i className="cx-ponto" aria-hidden="true" /><small className="mono">{p.rot}</small><b>{p.valor}</b>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/* ── 3 · Terminal: perguntas e respostas, como na linha de comando ── */
export function TopoTerminal({ c }: { c: Conteudo }) {
  const e = TOPO_ENSAIO[c.idioma];
  return (
    <div className="cx-topo cx-term cx-term-topo">
      <p className="cx-term-barra"><i /><i /><i /><span>{c.idioma === 'pt' ? 'em-producao' : 'in-production'}</span></p>
      <div className="cx-term-corpo">
        <p><span className="cx-p">$</span> ls produtos/ --no-ar</p>
        {e.produtos.map((p) => (
          <p key={p.nome} className="cx-saida"><span className="cx-led" />{p.nome}<small>{p.num}</small></p>
        ))}
        <p className="cx-saida cx-fim">{`3 ${e.produtosEmProducao}`}</p>
      </div>
    </div>
  );
}

export function ContatoTerminal({ c, id }: { c: Conteudo; id: string }) {
  return (
    <div className="cx-contato cx-term" data-particulas="pouso">
      <p className="cx-term-barra"><i /><i /><i /><span>contato.sh</span></p>
      <div className="cx-term-corpo">
        <p><span className="cx-p">$</span> whoami</p>
        <h2 id={id} className="cx-saida cx-nome condensada">{PESSOA.nome}</h2>
        <p className="cx-saida">{c.topo.cargo}</p>
        <p><span className="cx-p">$</span> contato --email</p>
        <p className="cx-saida"><a className="cx-email-term" href={`mailto:${PESSOA.email}`}>{PESSOA.email} →</a></p>
        <p><span className="cx-p">$</span> ls links/</p>
        <p className="cx-saida cx-ls">
          <a href={PESSOA.linkedin} target="_blank" rel="noreferrer">linkedin ↗</a>
          <a href={PESSOA.github} target="_blank" rel="noreferrer">github ↗</a>
          <a href={c.curriculo.pdf} download>curriculo.pdf ↓</a>
        </p>
        <p><span className="cx-p">$</span> <i className="cx-cursor" aria-hidden="true" /></p>
      </div>
    </div>
  );
}
