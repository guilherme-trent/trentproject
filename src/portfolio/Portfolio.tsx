import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { Animacoes } from './Animacoes';
import { Movimento, SCRIPT_MOVIMENTO } from './Movimento';
import { Carrossel } from './Carrossel';
import { VerNoCelular } from './VerNoCelular';
import { PESSOA, rotaCaso, rotaInicio, type Caso, type Conteudo, type Destaque, type Idioma, type Link as LinkDoProjeto, type Outro } from './conteudo';
import { CONTEUDO } from './textos';
import { Coordenadas } from './Coordenadas';
import { FaviconVivo } from './FaviconVivo';
import { archivo } from './fontes';
import { Barras, Regua } from './Pecas';
import { PreviaCurriculo } from './PreviaCurriculo';
import './portfolio.css';

/**
 * O portfólio: a porta da frente do site, em português (/) e em inglês (/en). Mesma linguagem da capa do
 * LinkedIn: fundo branco, tinta, verde Loki só nos detalhes, títulos condensados e peças pequenas de "sistema".
 *
 * A navegação tem três camadas, cada uma para uma pessoa:
 *  1. o topo (5 segundos, RH): nome, um título e a prova em números na etiqueta;
 *  2. os 3 projetos em destaque (1 minuto): a ideia, o que o produto faz de mais marcante e os números;
 *  3. a página de cada projeto (PaginaCaso): a ideia contada com calma e todos os destaques.
 * Para o recrutador, não para o usuário: o que impressiona, em linguagem de produto. Sem bastidor (erros,
 * custos, limites) e sem detalhe técnico, que fica para a entrevista.
 * O resto (experimentos, trabalho sob sigilo) vira uma lista curta.
 */
export function Portfolio({ idioma }: { idioma: Idioma }) {
  const c = CONTEUDO[idioma];
  return (
    <Moldura c={c} outroIdioma={rotaInicio(idioma === 'pt' ? 'en' : 'pt')} ancora="">
      <Topo c={c} />
      <Casos c={c} />
      <Outros c={c} />
      <Experiencia c={c} />
      <FormacaoEFerramentas c={c} />
      <Contato c={c} />
    </Moldura>
  );
}

/** O que a página inicial e as páginas de caso têm em comum: aba, cabeçalho, rodapé e o movimento. */
export function Moldura({ c, outroIdioma, ancora, children }: { c: Conteudo; outroIdioma: string; ancora: string; children: ReactNode }) {
  return (
    <div className={`inicio ${archivo.variable}`} lang={c.lang}>
      {/* Antes da primeira pintura: avisa o CSS que há JavaScript, para esconder o que ainda vai entrar em cena */}
      <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('com-js')" }} />
      {/* ENSAIO: liga as animações escolhidas no painel antes da primeira pintura */}
      <script dangerouslySetInnerHTML={{ __html: SCRIPT_MOVIMENTO }} />
      <div className="aba mono" aria-hidden="true"><span>{c.aba}</span></div>
      <div className="miolo">
        <Cabecalho c={c} outroIdioma={outroIdioma} ancora={ancora} />
        <main>{children}</main>
        <Rodape c={c} />
      </div>
      <Animacoes />
      <Movimento />
      <FaviconVivo />
    </div>
  );
}

export const n2 = (i: number) => String(i + 1).padStart(2, '0');
export const atraso = (ms: number) => ({ '--atraso': `${ms}ms` }) as CSSProperties;

/** `ancora`: '' na página inicial (links #casos); o endereço da inicial nas páginas de caso. */
function Cabecalho({ c, outroIdioma, ancora }: { c: Conteudo; outroIdioma: string; ancora: string }) {
  const h = c.cabecalho;
  return (
    <header className="cabecalho">
      <nav className="cabecalho-linha" aria-label="Principal">
        <a href={`${ancora}#topo`} className="marca mono"><span className="q" /><span data-cifra>GT — 001</span></a>
        <div className="cabecalho-links mono">
          <a href={`${ancora}#casos`} data-cifra>{h.casos}</a>
          <a href={`${ancora}#outros`} data-cifra>{h.outros}</a>
          <a href={`${ancora}#experiencia`} data-cifra>{h.experiencia}</a>
          <a href={`${ancora}#contato`} data-cifra>{h.contato}</a>
        </div>
        <div className="cabecalho-fim">
          <span className="estado mono"><span className="led" />{h.estado}</span>
          <Link className="idioma mono" href={outroIdioma} hrefLang={c.idioma === 'pt' ? 'en' : 'pt-BR'} aria-label={h.trocarIdioma} title={h.trocarIdioma}>
            <span className={c.idioma === 'pt' ? 'atual' : undefined}>PT</span>
            <span className={c.idioma === 'en' ? 'atual' : undefined}>EN</span>
          </Link>
        </div>
      </nav>
    </header>
  );
}

function Topo({ c }: { c: Conteudo }) {
  const t = c.topo;
  return (
    <section id="topo" className="topo listras" aria-labelledby="nome">
      <span className="corte ce" /><span className="corte cd" /><span className="corte be" /><span className="corte bd" />
      <Coordenadas />

      <div className="apresenta">
        <p className="entra id mono" style={atraso(100)}><span className="q" /><span data-cifra="200">{t.local}</span></p>
        <h1 id="nome" className="condensada entra" style={atraso(220)}>Guilherme<br />Trent</h1>
        <p className="cargo-faixa condensada chanfro entra" style={atraso(340)}><span className="q" />{t.cargo}</p>
        <p className="prova entra" style={atraso(440)}>{t.prova} <strong>{t.provaForte}</strong></p>
        <div className="acoes entra" style={atraso(560)}>
          <a className="botao chanfro mono" href="#casos" data-cifra="700">{t.verCasos} <span className="seta" aria-hidden="true">↓</span></a>
          <PreviaCurriculo className="botao vazado mono" rotulo={t.curriculo} idioma={c.idioma} pdf={c.curriculo.pdf} folhas={c.curriculo.folhas} />
          <span className="redes mono">
            <a href={PESSOA.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
            <a href={PESSOA.github} target="_blank" rel="noreferrer">GitHub ↗</a>
          </span>
        </div>
      </div>

      <div className="pendurada entra" style={atraso(300)}>
        <span className="pontilhado" aria-hidden="true" />
        <span className="cordao" aria-hidden="true" />
        <div className="sombra">
          <div className="etiqueta chanfro">
            <div className="canhoto" aria-hidden="true"><span className="furo" /><span className="n mono">Nº 001</span></div>
            <div className="corpo">
              <p className="cab mono"><span data-cifra="500">{t.ficha.titulo}</span><span>{t.ficha.serie}</span></p>
              <dl className="linhas">
                {t.ficha.linhas.map((l) => (
                  <div key={l.rotulo} className="linha">
                    <dt className="condensada">{l.num}</dt>
                    <dd>{l.rotulo}<small>{l.nota}</small></dd>
                  </div>
                ))}
              </dl>
              <div className="pe mono"><span>{t.ficha.pe}</span><Barras barras={22} altura={16} semente={11} className="claras" /></div>
            </div>
          </div>
        </div>
      </div>

      <Regua tracos={60} passo={8} altura={10} className="regua-topo" />
    </section>
  );
}

export function CabecalhoSecao({ numero, titulo, id, lado }: { numero: number; titulo: string; id: string; lado?: string }) {
  return (
    <div className="cabecalho-secao">
      <div>
        <p className="num mono" data-cifra>{`// ${String(numero).padStart(2, '0')} · ${titulo}`}</p>
        <h2 id={id} className="condensada">{titulo}</h2>
      </div>
      {lado && <p className="lado mono">{lado}</p>}
    </div>
  );
}

function Casos({ c }: { c: Conteudo }) {
  return (
    <section id="casos" className="casos secao" aria-labelledby="titulo-casos">
      <CabecalhoSecao numero={1} titulo={c.secoes.casos.titulo} id="titulo-casos" lado={c.secoes.casos.lado} />
      {c.casos.map((caso, i) => <CasoBloco key={caso.id} c={c} caso={caso} indice={i} />)}
    </section>
  );
}

/** Um projeto em destaque: as telas de um lado (presas ao rolar) e, do outro, a ideia, os destaques e os números. */
function CasoBloco({ c, caso, indice }: { c: Conteudo; caso: Caso; indice: number }) {
  const r = c.rotulosCaso;
  return (
    <article className={`caso${indice % 2 ? ' inverte' : ''}`} aria-labelledby={`caso-${caso.id}`}>
      <div className="caso-fotos" data-revelar>
        <div className="foto chanfro">
          <Carrossel imagens={[caso.imagem, ...caso.galeria]} nome={caso.nome} idioma={c.idioma} />
          {(caso.celular || caso.celularAoVivo) && <VerNoCelular telas={caso.celular} aoVivo={caso.celularAoVivo} nome={caso.nome} idioma={c.idioma} />}
        </div>
        <p className="stack mono">{caso.stack}</p>
      </div>
      <div className="caso-texto" data-revelar style={atraso(110)}>
        <p className="caso-num mono"><span className="q" />{r.caso} {n2(indice)}</p>
        <h3 id={`caso-${caso.id}`} className="condensada">{caso.nome}</h3>
        <Status itens={caso.status} />
        <p className="ideia">{caso.ideia}</p>
        <p className="resumo">{caso.resumo}</p>
        <div className="bloco">
          <p className="rot mono">{r.destaques}</p>
          <Destaques itens={caso.destaques} />
        </div>
        <div className="bloco"><p className="rot mono">{r.provas}</p><Numeros itens={caso.provas} /></div>
        <p className="papel"><span className="mono">{r.papel}</span><span>{caso.papel}</span></p>
        <div className="caso-links">
          <Link className="botao chanfro mono" href={rotaCaso(c.idioma, caso.id)}>{r.conhecer} <span className="seta" aria-hidden="true">→</span></Link>
          {caso.links.map((l) => <LinkExterno key={l.href} link={l} className="botao vazado mono" />)}
        </div>
      </div>
    </article>
  );
}

export function Destaques({ itens, inicio = 0 }: { itens: Destaque[]; inicio?: number }) {
  return (
    <ol className="destaques">
      {itens.map((d, j) => (
        <li key={d.titulo}>
          <span className="mono">{n2(inicio + j)}</span>
          <span><b>{d.titulo}</b> <span className="d-texto">{d.texto}</span></span>
        </li>
      ))}
    </ol>
  );
}

export function Status({ itens }: { itens: string[] }) {
  const [primeiro, ...resto] = itens;
  return (
    <p className="status mono">
      <span className="vivo"><span className="led" />{primeiro}</span>
      {resto.map((s) => <span key={s}>{s}</span>)}
    </p>
  );
}

export function Numeros({ itens }: { itens: { num: string; rotulo: string }[] }) {
  return (
    <dl className="numeros">
      {itens.map((n) => (
        <div key={n.rotulo}><dt className="condensada">{n.num}</dt><dd>{n.rotulo}</dd></div>
      ))}
    </dl>
  );
}

function LinkExterno({ link: l, className }: { link: LinkDoProjeto; className: string }) {
  if (l.interno) return <Link href={l.href} className={className}>{l.rotulo} →</Link>;
  return <a href={l.href} target="_blank" rel="noreferrer" className={className}>{l.rotulo} ↗</a>;
}

/** Símbolos de sistema, sempre os mesmos para a mesma semente (o HTML do servidor e o do navegador batem). */
function cifraFixa(tamanho: number, semente: number) {
  const simbolos = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789/<>#*+=';
  let s = semente;
  return Array.from({ length: tamanho }, () => simbolos[(s = (s * 9301 + 49297) % 233280) % simbolos.length]).join('');
}

function Outros({ c }: { c: Conteudo }) {
  return (
    <section id="outros" className="outros secao" aria-labelledby="titulo-outros">
      <CabecalhoSecao numero={2} titulo={c.secoes.outros.titulo} id="titulo-outros" lado={c.secoes.outros.lado} />
      <ul className="lista">
        {c.outros.map((o, i) => <ItemOutro key={o.id} o={o} indice={i} />)}
      </ul>
    </section>
  );
}

/**
 * Um projeto na lista curta. A Atomtech (sob acordo de confidencialidade) não tem foto: a miniatura vira um
 * painel de cifra viva ([data-sigilo], que o Animacoes embaralha sem parar) e o fim do texto vem tarjado.
 */
function ItemOutro({ o, indice }: { o: Outro; indice: number }) {
  return (
    <li className="item" data-revelar style={atraso((indice % 3) * 70)}>
      <div className="miniatura chanfro">
        {o.imagem
          ? <Image src={o.imagem.src} alt={o.imagem.alt} fill sizes="168px" />
          : <span className="sigilo" aria-hidden="true"><pre className="mono" data-sigilo>{Array.from({ length: 6 }, (_, i) => cifraFixa(18, 101 + i * 7)).join('\n')}</pre><span className="cadeado" /></span>}
      </div>
      <div className="item-texto">
        <h3 className="condensada">{o.nome}</h3>
        <p>{o.texto}{o.sigilo && <> <span className="tarja mono" data-sigilo aria-hidden="true">{cifraFixa(16, 57)}</span></>}</p>
      </div>
      <p className="item-stack mono">{o.stack}</p>
      <div className="item-fim">
        {o.estado && <span className="mono">{o.estado}</span>}
        {o.links.map((l) => <LinkExterno key={l.href} link={l} className="link" />)}
      </div>
    </li>
  );
}

function Experiencia({ c }: { c: Conteudo }) {
  return (
    <section id="experiencia" className="exp secao" aria-labelledby="titulo-exp">
      <CabecalhoSecao numero={3} titulo={c.secoes.experiencia.titulo} id="titulo-exp" lado={c.secoes.experiencia.lado} />
      <ol>
        {c.experiencia.map((x) => (
          <li key={x.cargo} className={`linha${x.atual ? ' atual' : ''}`} data-revelar>
            <span className="quando mono">{x.quando}{x.atual && <span className="ativo"><span className="led" />{c.ativo}</span>}</span>
            <div><h3 className="condensada">{x.cargo}</h3><p className="onde">{x.onde}</p></div>
            <ul className="itens">{x.itens.map((t) => <li key={t}>{t}</li>)}</ul>
          </li>
        ))}
      </ol>
    </section>
  );
}

function FormacaoEFerramentas({ c }: { c: Conteudo }) {
  return (
    <section className="duas secao escura" aria-label={`${c.secoes.formacao} · ${c.secoes.ferramentas}`}>
      <span className="listras-claras" aria-hidden="true" />
      <div>
        <CabecalhoSecao numero={4} titulo={c.secoes.formacao} id="titulo-formacao" />
        <ul className="formacao">
          {c.formacao.map((f) => (
            <li key={f.curso} data-revelar><span><b>{f.curso}</b><span>{f.onde}</span></span><span className="mono">{f.quando}</span></li>
          ))}
        </ul>
      </div>
      <div>
        <CabecalhoSecao numero={5} titulo={c.secoes.ferramentas} id="titulo-ferramentas" />
        <ul className="chips mono" data-revelar>
          {c.ferramentas.map((f) => <li key={f}>{f}</li>)}
        </ul>
        <Regua tracos={50} passo={8} altura={10} className="regua-ferramentas" />
      </div>
    </section>
  );
}

function Contato({ c }: { c: Conteudo }) {
  return (
    <section id="contato" className="contato secao listras" aria-labelledby="titulo-contato">
      <span className="cordao-contato" aria-hidden="true" />
      <div className="contato-etiqueta chanfro" data-revelar>
        <div className="canhoto" aria-hidden="true"><span className="furo" /><span className="n mono">Nº 006</span></div>
        <div className="corpo">
          <div>
            <p className="num mono" data-cifra>{`// 06 · ${c.contato.titulo}`}</p>
            <h2 id="titulo-contato" className="condensada">{PESSOA.nome}</h2>
            <p className="contato-cargo mono">{c.topo.cargo}</p>
            <a className="email" href={`mailto:${PESSOA.email}`}>{PESSOA.email} <span aria-hidden="true">→</span></a>
          </div>
          <div className="links mono">
            <a href={PESSOA.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
            <a href={PESSOA.github} target="_blank" rel="noreferrer">GitHub ↗</a>
            <a href={c.curriculo.pdf} download>{c.contato.baixar} ↓</a>
            <Barras barras={26} altura={18} semente={31} className="claras" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Rodape({ c }: { c: Conteudo }) {
  return (
    <footer className="rodape mono">
      <p>© {new Date().getFullYear()} {PESSOA.nome} · {c.rodape.direitos}</p>
      <p><Link href="/experiencia">{c.rodape.experiencia}</Link> {c.rodape.motor}</p>
    </footer>
  );
}
