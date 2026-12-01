import type { Viewport } from 'next';
import { metadadosInicio } from '@/portfolio/metadados';
import { Portfolio } from '@/portfolio/Portfolio';

export const viewport: Viewport = {
  themeColor: '#ffffff',
  colorScheme: 'light',
};

export const metadata = metadadosInicio('en');

/** O portfólio em inglês. */
export default function HomeEn() {
  return <Portfolio idioma="en" />;
}
