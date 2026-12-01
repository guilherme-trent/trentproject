import type { Viewport } from 'next';
import { notFound } from 'next/navigation';
import { acharCaso, idsDosCasos, metadadosCaso } from '@/portfolio/metadados';
import { PaginaCaso } from '@/portfolio/PaginaCaso';

export const viewport: Viewport = {
  themeColor: '#ffffff',
  colorScheme: 'light',
};

/** Só os três casos existem: qualquer outro endereço dá 404. */
export const dynamicParams = false;
export const generateStaticParams = idsDosCasos;

export async function generateMetadata({ params }: PageProps<'/projetos/[id]'>) {
  const { id } = await params;
  return metadadosCaso('pt', id);
}

/** A página do projeto. */
export default async function CasoPt({ params }: PageProps<'/projetos/[id]'>) {
  const { id } = await params;
  const caso = acharCaso('pt', id);
  if (!caso) notFound();
  return <PaginaCaso idioma="pt" caso={caso} />;
}
