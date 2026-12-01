import type { Metadata } from 'next';
import { rotaCaso, rotaInicio, type Caso, type Idioma } from './conteudo';
import { CONTEUDO } from './textos';

/** Título, descrição e as versões em cada idioma (hreflang) de uma página do portfólio. */
function montar(idioma: Idioma, titulo: string, descricao: string, rota: (i: Idioma) => string): Metadata {
  return {
    title: { absolute: titulo },
    description: descricao,
    alternates: { canonical: rota(idioma), languages: { 'pt-BR': rota('pt'), en: rota('en') } },
    openGraph: {
      type: 'website',
      locale: idioma === 'pt' ? 'pt_BR' : 'en_US',
      siteName: 'Guilherme Trent',
      title: titulo,
      description: descricao,
      url: rota(idioma),
    },
    twitter: { card: 'summary_large_image', title: titulo, description: descricao },
  };
}

export const metadadosInicio = (idioma: Idioma) => {
  const { meta } = CONTEUDO[idioma];
  return montar(idioma, meta.titulo, meta.descricao, rotaInicio);
};

export function metadadosCaso(idioma: Idioma, id: string) {
  const caso = acharCaso(idioma, id);
  if (!caso) return {};
  return montar(idioma, `${caso.nome} · Guilherme Trent`, caso.problema, (i) => rotaCaso(i, id));
}

export const acharCaso = (idioma: Idioma, id: string): Caso | undefined => CONTEUDO[idioma].casos.find((c) => c.id === id);
export const idsDosCasos = () => CONTEUDO.pt.casos.map((c) => ({ id: c.id }));
