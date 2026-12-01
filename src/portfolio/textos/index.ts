import type { Conteudo, Idioma } from '../conteudo';
import { EN } from './en';
import { PT } from './pt';

export const CONTEUDO: Record<Idioma, Conteudo> = { pt: PT, en: EN };
