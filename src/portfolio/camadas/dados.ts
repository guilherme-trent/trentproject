import type { CSSProperties } from 'react';
import type { Caso, Idioma } from '../conteudo';

/**
 * As camadas de cada projeto em destaque (o produto desmontado): em cima a FUNÇÃO viva, no meio o VISUAL do
 * produto, embaixo as FERRAMENTAS de que ele é feito. Identidades lidas na fonte em 05/12/2026:
 * cottonproject/src/theme/theme.ts, gamifica/eyesofsun/src/index.css (+ cores do Tailwind das telas),
 * sunvoid/identidade/LEIAME.md. As cenas vivas estão em cenas.js; a interface de cada produto fica em
 * português, como no app de verdade.
 */
export type Cena = 'conversa' | 'teto' | 'lista' | 'redacao' | 'bot' | 'ofertas';

export interface DadosCamadas {
  cenas: Cena[];
  /** O texto ao lado da placa da função (o que a cena mostra). */
  funcao: string;
  visual: {
    titulo: string;
    paleta: { nome: string; cor: string; escura?: boolean }[];
    tipos: { amostra: string; rotulo: string; estilo: CSSProperties }[];
    /** A peça pequena do produto, ao lado do princípio. */
    peca: { tipo: 'mp' | 'gm' | 'sv'; rotulo: string; valor: string };
    principio: string;
  };
  ferramentasTxt: string;
  ferramentas: { nome: string; texto: string }[];
}

const JAKARTA: CSSProperties = { fontFamily: 'var(--f-jakarta), sans-serif', fontWeight: 800, letterSpacing: '-0.02em' };
const SCHIBSTED: CSSProperties = { fontFamily: 'var(--f-schibsted), sans-serif', fontStyle: 'italic' };
const OUTFIT_NUM: CSSProperties = { fontFamily: 'var(--f-outfit), sans-serif', fontWeight: 800, letterSpacing: '-0.01em' };
const OUTFIT: CSSProperties = { fontFamily: 'var(--f-outfit), sans-serif', fontWeight: 500 };
const ARCHIVO: CSSProperties = { fontFamily: 'var(--font-archivo), sans-serif', fontStretch: '68%', fontWeight: 850, textTransform: 'uppercase', letterSpacing: '0.01em' };
const GEIST: CSSProperties = { fontFamily: 'var(--font-geist-mono), monospace', fontSize: 18, letterSpacing: '0.22em', textTransform: 'uppercase', paddingTop: 8 };

const PALETA = {
  'mei-place': [['#EFF1EB'], ['#FFFFFF'], ['#0F1110', 1], ['#2AC062'], ['#D2FFE0'], ['#F5A524']],
  gamifica: [['#F4F7FE'], ['#0B0E14', 1], ['#2563EB', 1], ['#059669', 1], ['#D97706', 1], ['#FDA4AF']],
  sunvoid: [['#FFC43D'], ['#0C0C0E', 1], ['#FFFFFF'], ['#F3F3F0'], ['#0D0D10', 1], ['#16161A', 1]],
} as const;
const paleta = (id: Caso['id'], nomes: string[]) => PALETA[id].map(([cor, escura], i) => ({ nome: nomes[i], cor, escura: !!escura }));

export const CAMADAS: Record<Idioma, Record<Caso['id'], DadosCamadas>> = {
  pt: {
    'mei-place': {
      cenas: ['conversa', 'teto'],
      funcao: 'O app conversa com a pessoa e prevê o ano. Uma mensagem por vez, só quando importa.',
      visual: {
        titulo: 'Um app em que dá para confiar o negócio',
        paleta: paleta('mei-place', ['Fundo', 'Peça', 'Tinta', 'Brilho', 'Miolo', 'Atenção']),
        tipos: [
          { amostra: 'R$ 16,4 mil', rotulo: 'Plus Jakarta Sans · valores e texto', estilo: JAKARTA },
          { amostra: 'Boa noite, Bianca', rotulo: 'Schibsted itálica · o nome de quem usa', estilo: SCHIBSTED },
        ],
        peca: { tipo: 'mp', rotulo: 'Faturado no mês', valor: 'R$ 16,4 mil' },
        principio: 'Fundo claro com peças escuras que acendem no que pede atenção, para o app parecer um lugar em que dá para confiar o negócio.',
      },
      ferramentasTxt: 'Um código só para Android e web, com a API e os dados de cada negócio.',
      ferramentas: [
        { nome: 'React Native (Expo)', texto: 'Um código só para o Android e para a web.' },
        { nome: 'TypeScript', texto: 'O app inteiro tipado, da tela à API.' },
        { nome: 'Hono', texto: 'A API que guarda e calcula tudo do negócio.' },
        { nome: 'Neon / PostgreSQL', texto: 'Os dados de cada MEI, separados e seguros.' },
        { nome: 'Better Auth', texto: 'Contas e login.' },
        { nome: 'Vercel', texto: 'O site e a API no ar.' },
      ],
    },
    gamifica: {
      cenas: ['lista'],
      funcao: 'A lista escrita à mão vira registro com uma foto: a IA lê, o sistema confere o CPF e a coordenação aprova.',
      visual: {
        titulo: 'Clara para quem está em campo',
        paleta: paleta('gamifica', ['Fundo', 'Noite', 'Azul', 'Válido', 'Revisar', 'Problema']),
        tipos: [
          { amostra: '22 mil+', rotulo: 'Outfit · números', estilo: OUTFIT_NUM },
          { amostra: 'Presença aprovada', rotulo: 'Outfit · interface inteira', estilo: OUTFIT },
        ],
        peca: { tipo: 'gm', rotulo: 'Atendimentos', valor: '22 mil+' },
        principio: 'Fundo azul-claro, uma fonte só e uma cor para cada estado: verde para o que está certo, âmbar para o que precisa de revisão.',
      },
      ferramentasTxt: 'A interface da equipe, os dados com permissão no próprio banco e a IA que lê a lista.',
      ferramentas: [
        { nome: 'React + TypeScript', texto: 'A interface da equipe em campo e da coordenação.' },
        { nome: 'Vite', texto: 'O site leve, rápido no celular da escola.' },
        { nome: 'Supabase / PostgreSQL', texto: 'Os dados, com as permissões no próprio banco: coordenação, equipe e público.' },
        { nome: 'API da Anthropic', texto: 'A IA que lê a lista de presença escrita à mão.' },
        { nome: 'Vercel', texto: 'O site e a função que recebe a foto.' },
      ],
    },
    sunvoid: {
      cenas: ['redacao', 'bot', 'ofertas'],
      funcao: 'Uma redação de verdade: cada um com o seu papel, várias pessoas editando ao mesmo tempo e nada vai ao ar sem revisão. Um bot próprio atende o servidor inteiro, e as ofertas escolhidas sustentam o projeto. O que acontece no site aparece no Discord.',
      visual: {
        titulo: 'Amarelo com preto dentro',
        paleta: paleta('sunvoid', ['Amarelo', 'Tinta', 'Fundo', 'Painel', 'Escuro', 'Painel escuro']),
        tipos: [
          { amostra: 'Liga SUNVOID', rotulo: 'Archivo condensada · títulos', estilo: ARCHIVO },
          { amostra: 'Agente 14 / 48', rotulo: 'Geist Mono · rótulos de sistema', estilo: GEIST },
        ],
        peca: { tipo: 'sv', rotulo: 'Torneio', valor: 'Liga 2' },
        principio: 'O amarelo leva sempre preto dentro, e os cantos cortados na diagonal são a assinatura das formas, do site ao bot.',
      },
      ferramentasTxt: 'Um site e um bot com a mesma conta, o mesmo banco e as imagens geradas na hora.',
      ferramentas: [
        { nome: 'Next.js + TypeScript', texto: 'O site e a API que o bot do Discord chama.' },
        { nome: 'Neon / PostgreSQL', texto: 'Membros, builds, torneio e apoios.' },
        { nome: 'Drizzle', texto: 'O acesso ao banco, tipado.' },
        { nome: 'Better Auth', texto: 'Entrar no site com a conta do Discord, sem senha nova.' },
        { nome: 'Cloudflare R2', texto: 'As imagens geradas: perfis e cards.' },
        { nome: 'Vercel', texto: 'O site e o bot no ar.' },
      ],
    },
  },
  en: {
    'mei-place': {
      cenas: ['conversa', 'teto'],
      funcao: 'The app talks to the user and forecasts the year. One message at a time, only when it matters.',
      visual: {
        titulo: 'An app you can trust your business to',
        paleta: paleta('mei-place', ['Background', 'Piece', 'Ink', 'Glow', 'Core', 'Warning']),
        tipos: [
          { amostra: 'R$ 16,4 mil', rotulo: 'Plus Jakarta Sans · values and text', estilo: JAKARTA },
          { amostra: 'Boa noite, Bianca', rotulo: 'Schibsted italic · the user’s name', estilo: SCHIBSTED },
        ],
        peca: { tipo: 'mp', rotulo: 'Faturado no mês', valor: 'R$ 16,4 mil' },
        principio: 'A light background with dark pieces that light up on what needs attention, so the app feels like a place you can trust your business to.',
      },
      ferramentasTxt: 'One codebase for Android and the web, with the API and each business’s data.',
      ferramentas: [
        { nome: 'React Native (Expo)', texto: 'One codebase for Android and the web.' },
        { nome: 'TypeScript', texto: 'The whole app typed, from the screen to the API.' },
        { nome: 'Hono', texto: 'The API that stores and calculates everything about the business.' },
        { nome: 'Neon / PostgreSQL', texto: 'Each MEI’s data, isolated and secure.' },
        { nome: 'Better Auth', texto: 'Accounts and sign-in.' },
        { nome: 'Vercel', texto: 'The site and the API, live.' },
      ],
    },
    gamifica: {
      cenas: ['lista'],
      funcao: 'A handwritten attendance list becomes a record with one photo: AI reads it, the system checks each CPF and the coordinators approve.',
      visual: {
        titulo: 'Clear for the team in the field',
        paleta: paleta('gamifica', ['Background', 'Night', 'Blue', 'Valid', 'Review', 'Problem']),
        tipos: [
          { amostra: '22 mil+', rotulo: 'Outfit · numbers', estilo: OUTFIT_NUM },
          { amostra: 'Presença aprovada', rotulo: 'Outfit · the whole interface', estilo: OUTFIT },
        ],
        peca: { tipo: 'gm', rotulo: 'Atendimentos', valor: '22 mil+' },
        principio: 'A light blue background, a single typeface and one color per state: green for what is right, amber for what needs review.',
      },
      ferramentasTxt: 'The team’s interface, data with permissions in the database itself, and the AI that reads the list.',
      ferramentas: [
        { nome: 'React + TypeScript', texto: 'The interface for the field team and the coordinators.' },
        { nome: 'Vite', texto: 'A light site, fast on a school’s phone.' },
        { nome: 'Supabase / PostgreSQL', texto: 'The data, with permissions in the database itself: coordinators, team and public.' },
        { nome: 'Anthropic API', texto: 'The AI that reads the handwritten attendance list.' },
        { nome: 'Vercel', texto: 'The site and the function that receives the photo.' },
      ],
    },
    sunvoid: {
      cenas: ['redacao', 'bot', 'ofertas'],
      funcao: 'A real newsroom: everyone has a role, several people edit at the same time and nothing goes live without review. Its own bot serves the whole server, and curated deals keep the project running. What happens on the site shows up on Discord.',
      visual: {
        titulo: 'Yellow with black inside',
        paleta: paleta('sunvoid', ['Yellow', 'Ink', 'Background', 'Panel', 'Dark', 'Dark panel']),
        tipos: [
          { amostra: 'Liga SUNVOID', rotulo: 'Archivo condensed · titles', estilo: ARCHIVO },
          { amostra: 'Agente 14 / 48', rotulo: 'Geist Mono · system labels', estilo: GEIST },
        ],
        peca: { tipo: 'sv', rotulo: 'Torneio', valor: 'Liga 2' },
        principio: 'Yellow always carries black inside, and diagonally cut corners are the signature of every shape, from the site to the bot.',
      },
      ferramentasTxt: 'A site and a bot sharing one account, one database and images generated on the fly.',
      ferramentas: [
        { nome: 'Next.js + TypeScript', texto: 'The site and the API the Discord bot calls.' },
        { nome: 'Neon / PostgreSQL', texto: 'Members, builds, tournament and supporters.' },
        { nome: 'Drizzle', texto: 'Typed database access.' },
        { nome: 'Better Auth', texto: 'Sign in with Discord, no new password.' },
        { nome: 'Cloudflare R2', texto: 'Generated images: profiles and cards.' },
        { nome: 'Vercel', texto: 'The site and the bot, live.' },
      ],
    },
  },
};

/** Os rótulos fixos das camadas. */
export const TEXTO_CAMADAS = {
  pt: {
    grupo: 'Camadas do projeto', funcao: 'Função', visual: 'Visual', ferramentas: 'Ferramentas', feitoDe: 'Do que é feito',
    nada: ['O produto desmontado', 'Em cima, o que ele faz. No meio, como ele se apresenta. Embaixo, do que ele é feito.'],
    paletaDe: (nome: string) => `Paleta de ${nome}`,
  },
  en: {
    grupo: 'Project layers', funcao: 'Function', visual: 'Visual', ferramentas: 'Tools', feitoDe: 'What it’s made of',
    nada: ['The product, taken apart', 'On top, what it does. In the middle, how it looks. Underneath, what it’s made of.'],
    paletaDe: (nome: string) => `${nome} palette`,
  },
};

/** O cabeçalho da seção "Ferramentas que eu criei" (fica no servidor; o resto da seção é o FerramentasCriadas). */
export const TITULO_FERRAMENTAS = { pt: ['Ferramentas que eu criei', 'Feitas para os meus projetos. Aqui, trabalhando.'], en: ['Tools I built', 'Made for my own projects. Here, at work.'] } as const;
