import Link from 'next/link';
import { Carrossel } from './Carrossel';
import { rotaCaso, rotaInicio, type Bloco, type Caso, type Idioma } from './conteudo';
import { Destaques, Moldura, Numeros, Status, n2 } from './Portfolio';
import { CONTEUDO } from './textos';

/**
 * A página de um projeto em destaque: a ideia contada com calma, os blocos próprios do projeto (o que o
 * torna diferente, as fases que acompanha, como foi pensado) e os números. É a vitrine do projeto para o
 * recrutador; o detalhe técnico fica para a entrevista.
 */
export function PaginaCaso({ idioma, caso }: { idioma: Idioma; caso: Caso }) {
  const c = CONTEUDO[idioma];
  const p = c.paginaCaso;
  // sem blocos próprios, a página mostra os destaques da inicial
  const blocos: Bloco[] = caso.pagina.blocos ?? [{ titulo: p.destaques, tipo: 'destaques', itens: caso.destaques }];
  const secoes = [
    { id: 'ideia', titulo: p.ideia },
    ...blocos.map((b, i) => ({ id: `bloco-${i + 1}`, titulo: b.titulo })),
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
            <p className="ideia">{caso.ideia}</p>
            <p className="pc-problema">{caso.resumo}</p>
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
            <section aria-labelledby="ideia">
              {titulo(0)}
              {caso.pagina.ideia.map((t) => <p key={t}>{t}</p>)}
              <p className="papel"><span className="mono">{c.rotulosCaso.papel}</span><span>{caso.papel}</span></p>
            </section>

            {blocos.map((b, i) => (
              <section key={b.titulo} aria-labelledby={`bloco-${i + 1}`}>
                {titulo(i + 1)}
                {b.texto && <p>{b.texto}</p>}
                {b.tipo === 'fases'
                  ? (
                    <ol className="fases">
                      {b.itens.map((f, j) => (
                        <li key={f.titulo}><span className="mono">{n2(j)}</span><b className="condensada">{f.titulo}</b><span>{f.texto}</span></li>
                      ))}
                    </ol>
                  )
                  : <Destaques itens={b.itens} />}
              </section>
            ))}

            <section aria-labelledby="numeros">
              {titulo(secoes.length - 1)}
              <Numeros itens={caso.provas} />
            </section>
          </div>
        </div>

        <nav className="pc-outros" aria-label={p.outros}>
          <p className="mono">{p.outros}</p>
          <div>
            {outros.map((o) => (
              <Link key={o.id} href={rotaCaso(idioma, o.id)} className="pc-outro">
                <span className="condensada">{o.nome}</span>
                <span>{o.ideia}</span>
                <span className="seta mono" aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        </nav>
      </article>
    </Moldura>
  );
}
