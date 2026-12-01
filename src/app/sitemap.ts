import type { MetadataRoute } from 'next';
import { rotaCaso, rotaInicio } from '@/portfolio/conteudo';
import { CONTEUDO } from '@/portfolio/textos';

const SITE = 'https://guilhermetrent.com.br';

/** As páginas que os buscadores devem conhecer: o portfólio nos dois idiomas, os casos e os dois experimentos. */
export default function sitemap(): MetadataRoute.Sitemap {
  const ids = CONTEUDO.pt.casos.map((c) => c.id);
  const nosDois = (rota: (i: 'pt' | 'en') => string, priority: number): MetadataRoute.Sitemap =>
    (['pt', 'en'] as const).map((i) => ({
      url: `${SITE}${rota(i)}`.replace(/\/$/, ''),
      changeFrequency: 'monthly',
      priority,
      alternates: { languages: { 'pt-BR': `${SITE}${rota('pt')}`.replace(/\/$/, ''), en: `${SITE}${rota('en')}` } },
    }));
  return [
    ...nosDois(rotaInicio, 1),
    ...ids.flatMap((id) => nosDois((i) => rotaCaso(i, id), 0.8)),
    { url: `${SITE}/experiencia`, changeFrequency: 'yearly', priority: 0.6 },
    { url: `${SITE}/cidade`, changeFrequency: 'yearly', priority: 0.5 },
  ];
}
