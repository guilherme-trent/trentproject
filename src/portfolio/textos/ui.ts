import type { Idioma } from '../conteudo';

/**
 * Os textos dos componentes interativos (carrossel, celular, prévia do currículo). Ficam à parte do resto do
 * conteúdo porque esses componentes rodam no navegador: importam só isto, e não o portfólio inteiro.
 */
export interface TextosUi {
  telasDe: (nome: string) => string;
  telaAnterior: string;
  proximaTela: string;
  irParaTela: (n: number) => string;
  deTotal: (n: number, total: number) => string;
  usarNoCelular: string;
  verNoCelular: string;
  noCelular: string;
  aoVivo: string;
  abrindo: string;
  abrirNumaAba: string;
  fechar: string;
  curriculo: string;
  baixarPdf: string;
  fecharPrevia: string;
  previaCurriculo: string;
  folhas: [string, string];
}

export const UI: Record<Idioma, TextosUi> = {
  pt: {
    telasDe: (nome) => `Telas de ${nome}`,
    telaAnterior: 'Tela anterior',
    proximaTela: 'Próxima tela',
    irParaTela: (n) => `Ir para a tela ${n}`,
    deTotal: (n, total) => `${n} de ${total}`,
    usarNoCelular: 'Usar no celular',
    verNoCelular: 'Ver no celular',
    noCelular: 'no celular',
    aoVivo: 'ao vivo',
    abrindo: 'Abrindo o app…',
    abrirNumaAba: 'abrir numa aba',
    fechar: 'Fechar',
    curriculo: 'Currículo',
    baixarPdf: 'Baixar PDF',
    fecharPrevia: 'Fechar a prévia',
    previaCurriculo: 'Prévia do currículo',
    folhas: [
      'Currículo de Guilherme Trent, página 1: resumo, experiência e projetos',
      'Currículo de Guilherme Trent, página 2: projetos, competências e formação',
    ],
  },
  en: {
    telasDe: (nome) => `${nome} screens`,
    telaAnterior: 'Previous screen',
    proximaTela: 'Next screen',
    irParaTela: (n) => `Go to screen ${n}`,
    deTotal: (n, total) => `${n} of ${total}`,
    usarNoCelular: 'Try it on mobile',
    verNoCelular: 'See on mobile',
    noCelular: 'on mobile',
    aoVivo: 'live',
    abrindo: 'Opening the app…',
    abrirNumaAba: 'open in a new tab',
    fechar: 'Close',
    curriculo: 'Résumé',
    baixarPdf: 'Download PDF',
    fecharPrevia: 'Close the preview',
    previaCurriculo: 'Résumé preview',
    folhas: [
      'Guilherme Trent’s résumé, page 1: summary, experience and projects',
      'Guilherme Trent’s résumé, page 2: projects, skills and education',
    ],
  },
};
