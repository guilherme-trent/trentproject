import Link from 'next/link';
import { Carrossel } from './Carrossel';
import { rotaCaso, rotaInicio, type Caso, type Idioma } from './conteudo';
import { Moldura, Numeros, Status, n2 } from './Portfolio';
import { CONTEUDO } from './textos';

/**
 * A camada 3 do portfólio: o caso completo, para o tech lead que quer entender antes da entrevista.
 * Contexto, arquitetura em blocos, as escolhas com o que cada uma custou, um problema real e os números.
 */
export function PaginaCaso({ idioma, caso }: { idioma: Idioma; caso: Caso }) {
  const c = CONTEUDO[idioma];
  const p = c.paginaCaso;
  const k = caso.completo;
  const secoes = [
    { id: 'contexto', titulo: p.contexto },
    { id: 'arquitetura', titulo: p.arquitetura },
    { id: 'escolhas', titulo: p.escolhas },
    { id: 'errado', titulo: p.errado },
    { id: 'numeros', titulo: p.numeros },
  ];
  const outros = c.casos.filter((x) => x.id !== caso.id);
  const titulo = (i: number) => (
    <h2 id={secoes[i].id} className="condensada"><span className="mono">{n2(i)}</span>{secoes[i].titulo}</h2>
  );

  return (
    <Moldura c={c} outroIdioma={rotaCaso(idioma === 'pt' ? 'en' : 'pt', caso.id)} ancora={rotaInicio(idioma)}>
      <article className="pagina-caso secao">
        <Link className="voltar mono" href={`${rotaInicio(idioma)}#casos`}>← {p.voltar}</Link>
        <header className="pc-topo">
          <div>
            <h1 className="condensada">{caso.nome}</h1>
            <Status itens={caso.status} />
            <p className="pc-problema">{caso.problema}</p>
            <p className="stack mono">{caso.stack}</p>
            <div className="caso-links">
              {caso.links.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="botao vazado mono">{l.rotulo} ↗</a>
              ))}
            </div>
          </div>
          <div className="foto chanfro">
            <Carrossel imagens={[caso.imagem, ...caso.galeria]} nome={caso.nome} idioma={idioma} />
          </div>
        </header>

        <div className="pc-corpo">
          <nav className="pc-indice" aria-label={p.indice}>
            <p className="mono">{p.indice}</p>
            {secoes.map((s, i) => <a key={s.id} href={`#${s.id}`}><span className="mono">{n2(i)}</span>{s.titulo}</a>)}
          </nav>

          <div className="pc-texto">
            <section aria-labelledby="contexto">
              {titulo(0)}
              {k.contexto.map((t) => <p key={t}>{t}</p>)}
            </section>

            <section aria-labelledby="arquitetura">
              {titulo(1)}
              <ol className="fluxo">
                {k.arquitetura.blocos.map((b) => (
                  <li key={b.titulo} className={b.escuro ? 'escuro' : undefined}>
                    {b.seta && <span className="fluxo-seta mono" aria-hidden="true"><i />{b.seta}</span>}
                    <div className="fluxo-bloco">
                      <b>{b.titulo}</b>
                      {b.linhas.map((l) => <span key={l}>{l}</span>)}
                    </div>
                  </li>
                ))}
              </ol>
              <p className="fluxo-nota"><span className="q" />{k.arquitetura.nota}</p>
            </section>

            <section aria-labelledby="escolhas">
              {titulo(2)}
              <dl className="escolhas">
                {k.escolhas.map((e) => (
                  <div key={e.titulo}>
                    <dt>{e.titulo}</dt>
                    <dd><span className="mono">{p.ganho}</span>{e.ganho}</dd>
                    <dd><span className="mono">{p.custo}</span>{e.custo}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section aria-labelledby="errado">
              {titulo(3)}
              <dl className="incidente chanfro">
                <div><dt className="mono">{p.sintoma}</dt><dd>{k.incidente.sintoma}</dd></div>
                <div><dt className="mono">{p.causa}</dt><dd>{k.incidente.causa}</dd></div>
                <div><dt className="mono">{p.correcao}</dt><dd>{k.incidente.correcao}</dd></div>
              </dl>
            </section>

            <section aria-labelledby="numeros">
              {titulo(4)}
              <Numeros itens={k.numeros} />
            </section>
          </div>
        </div>

        <nav className="pc-outros" aria-label={p.outros}>
          <p className="mono">{p.outros}</p>
          <div>
            {outros.map((o) => (
              <Link key={o.id} href={rotaCaso(idioma, o.id)} className="pc-outro">
                <span className="condensada">{o.nome}</span>
                <span className="mono">{o.status.join(' · ')}</span>
                <span className="seta mono" aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        </nav>
      </article>
    </Moldura>
  );
}
