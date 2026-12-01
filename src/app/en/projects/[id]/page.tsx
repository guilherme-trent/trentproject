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

export async function generateMetadata({ params }: PageProps<'/en/projects/[id]'>) {
  const { id } = await params;
  return metadadosCaso('en', id);
}

/** A página do projeto, em inglês. */
export default async function CasoEn({ params }: PageProps<'/en/projects/[id]'>) {
  const { id } = await params;
  const caso = acharCaso('en', id);
  if (!caso) notFound();
  return <PaginaCaso idioma="en" caso={caso} />;
}
