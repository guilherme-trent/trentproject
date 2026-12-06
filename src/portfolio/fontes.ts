import { Archivo, Caveat, Instrument_Sans, Martian_Mono, Outfit, Plus_Jakarta_Sans, Schibsted_Grotesk } from 'next/font/google';

/**
 * A fonte do portfólio: Archivo, com o eixo de largura (wdth) para a versão condensada dos títulos.
 * Declarada aqui, e não no layout, para ser baixada só na página principal: a experiência 3D e a cidade
 * não pagam por ela.
 */
export const archivo = Archivo({
  variable: '--font-archivo',
  subsets: ['latin'],
  axes: ['wdth'],
});

/*
 * As fontes dos PRODUTOS, para as cenas vivas e as placas de visual (cada produto desenha com a identidade
 * dele) e para o Midfielder em "Ferramentas que eu criei". Sem preload: o navegador só baixa a que aparece.
 */
// o next/font só aceita objetos escritos por extenso (ele lê o código na compilação): nada de espalhar opções
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], preload: false, display: 'swap', variable: '--f-jakarta', weight: ['400', '600', '700', '800'] });
const schibsted = Schibsted_Grotesk({ subsets: ['latin'], preload: false, display: 'swap', variable: '--f-schibsted', style: ['italic'], weight: ['400', '700'] });
const outfit = Outfit({ subsets: ['latin'], preload: false, display: 'swap', variable: '--f-outfit', weight: ['400', '500', '600', '700', '800'] });
const caveat = Caveat({ subsets: ['latin'], preload: false, display: 'swap', variable: '--f-caveat', weight: ['500', '600'] });
const instrument = Instrument_Sans({ subsets: ['latin'], preload: false, display: 'swap', variable: '--f-instrument', weight: ['400', '600'] });
const martian = Martian_Mono({ subsets: ['latin'], preload: false, display: 'swap', variable: '--f-martian' });
export const fontesProdutos = [jakarta, schibsted, outfit, caveat, instrument, martian].map((f) => f.variable).join(' ');

