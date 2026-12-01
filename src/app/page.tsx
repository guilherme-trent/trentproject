import type { Viewport } from 'next';
import { metadadosInicio } from '@/portfolio/metadados';
import { Portfolio } from '@/portfolio/Portfolio';

/** O portfólio é claro; o resto do site (a experiência 3D, a cidade) continua escuro, como no layout. */
export const viewport: Viewport = {
  themeColor: '#ffffff',
  colorScheme: 'light',
};

export const metadata = metadadosInicio('pt');

/** A página principal é o portfólio em português; em inglês ele mora em /en. A experiência 3D, em /experiencia. */
export default function Home() {
  return <Portfolio idioma="pt" />;
}
