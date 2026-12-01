/**
 * O formato do conteúdo do portfólio e o que é igual nos dois idiomas. Os textos ficam em
 * textos/pt.ts e textos/en.ts; os componentes só desenham.
 * Fonte de verdade dos fatos: ~/Documentos/trent-engine/perfil/ (fatos.md e as vitrines do GitHub).
 *
 * Cada projeto em destaque é contado para o recrutador (01/12/2026): a ideia, o que o produto faz de mais
 * marcante e os números. Sem bastidor (erros, custos, limites) e sem detalhe técnico, que fica para a entrevista.
 */

export type Idioma = 'pt' | 'en';

/** Endereço da página inicial e de cada caso em cada idioma: o português fica na raiz, o inglês em /en. */
export const rotaInicio = (idioma: Idioma) => (idioma === 'pt' ? '/' : '/en');
export const rotaCaso = (idioma: Idioma, id: string) => (idioma === 'pt' ? `/projetos/${id}` : `/en/projects/${id}`);

export const PESSOA = {
  nome: 'Guilherme Trent',
  email: 'trent.guilherme@gmail.com',
  linkedin: 'https://www.linkedin.com/in/guilhermetrent/',
  github: 'https://github.com/guilherme-trent',
};

export interface Link {
  rotulo: string;
  href: string;
  /** Link interno do próprio site (abre na mesma aba). */
  interno?: boolean;
}

export interface Imagem {
  src: string;
  alt: string;
  legenda?: string;
}

export interface Numero {
  num: string;
  rotulo: string;
}

/** Um bloco da página do projeto: uma lista de destaques ou uma linha do tempo de fases. */
export interface Bloco {
  titulo: string;
  tipo: 'destaques' | 'fases';
  texto?: string;
  itens: Destaque[];
}

export interface Destaque {
  titulo: string;
  texto: string;
}

/**
 * Um projeto em destaque, contado para o recrutador: a ideia, o que o produto faz de mais marcante (em
 * linguagem de produto, não de bastidor) e os números de uso. Detalhe técnico fica para a entrevista.
 */
export interface Caso {
  /** Também é o endereço da página do projeto (/projetos/<id>). */
  id: 'mei-place' | 'gamifica' | 'sunvoid';
  nome: string;
  /** A linha de estado: o primeiro item ganha o LED verde. */
  status: string[];
  /** A ideia em uma frase. */
  ideia: string;
  /** Para quem é e o que reúne, em uma ou duas frases. */
  resumo: string;
  /** Os três destaques da página inicial. */
  destaques: Destaque[];
  provas: Numero[];
  papel: string;
  stack: string;
  /** A capa; `galeria` são as telas seguintes do carrossel. */
  imagem: Imagem;
  galeria: Imagem[];
  /** Telas do celular (390×844 em 2x) para o botão "Ver no celular". */
  celular?: Imagem[];
  /** O app de verdade dentro do aparelho (iframe), no lugar das telas. */
  celularAoVivo?: { endereco: string; nota: string };
  links: Link[];
  /**
   * A página do projeto: a ideia contada com mais calma e, se houver, blocos próprios (o que o torna
   * diferente, as fases que ele acompanha, como foi pensado). Sem blocos, a página mostra os destaques.
   */
  pagina: { ideia: string[]; blocos?: Bloco[] };
}

export interface Outro {
  id: string;
  nome: string;
  texto: string;
  stack: string;
  /** Sem imagem: a miniatura vira o painel "confidencial". */
  imagem?: Imagem;
  estado?: string;
  links: Link[];
  /** Trecho tarjado no fim do texto (o produto sob acordo de confidencialidade). */
  sigilo?: boolean;
}

export interface Conteudo {
  idioma: Idioma;
  lang: string;
  meta: { titulo: string; descricao: string };
  aba: string;
  cabecalho: { casos: string; outros: string; experiencia: string; contato: string; estado: string; trocarIdioma: string };
  topo: {
    local: string;
    cargo: string;
    prova: string;
    provaForte: string;
    verCasos: string;
    curriculo: string;
    ficha: { titulo: string; serie: string; linhas: (Numero & { nota: string })[]; pe: string };
  };
  secoes: {
    casos: { titulo: string; lado: string };
    outros: { titulo: string; lado: string };
    experiencia: { titulo: string; lado: string };
    formacao: string;
    ferramentas: string;
  };
  rotulosCaso: { caso: string; destaques: string; provas: string; papel: string; conhecer: string };
  casos: Caso[];
  outros: Outro[];
  experiencia: { cargo: string; onde: string; quando: string; atual: boolean; itens: string[] }[];
  ativo: string;
  formacao: { curso: string; onde: string; quando: string }[];
  ferramentas: string[];
  contato: { titulo: string; baixar: string };
  rodape: { direitos: string; experiencia: string; motor: string };
  paginaCaso: { voltar: string; indice: string; ideia: string; destaques: string; numeros: string; outros: string };

  /** O currículo deste idioma: o PDF e as folhas em imagem da prévia. */
  curriculo: { pdf: string; folhas: [string, string] };
}

/** O laboratório: experimentos que moram no site, fora da lista de projetos (a página /cidade usa). */
export const LABORATORIO = {
  cidade: {
    nome: 'Cidade Neon',
    selo: 'experimento · parallax em canvas 2D',
    proposta:
      'Uma cidade viva, desenhada só com canvas 2D: role a página e a câmera desce das nuvens até perto da rua, com sete camadas de prédios em profundidade.',
    stack: 'Canvas 2D · TypeScript · React · sem bibliotecas',
    href: '/cidade',
    /** O "como foi feita", no fim da descida. */
    bastidores: [
      {
        titulo: 'Sete camadas, uma câmera.',
        texto: 'Cada camada sobe numa velocidade proporcional à sua proximidade, a mesma conta de uma câmera de verdade. Ao rolar, a câmera desce 300 m; os anéis da torre passam a ser vistos por baixo.',
      },
      {
        titulo: 'Desenhada uma vez, carimbada sempre.',
        texto: 'Prédios, janelas e letreiros são desenhados uma única vez, fora da tela. A cada quadro, só se desenha o que vive: 33 veículos, o trem, a chuva, os letreiros que falham.',
      },
      {
        titulo: 'Descarte de oclusão.',
        texto: 'Como nos motores de jogo: antes de pintar, a cidade calcula da frente para trás o que cada camada esconde, e as de trás só são pintadas onde aparecem. Numa placa de vídeo integrada, a taxa subiu de 40 para cerca de 55 quadros por segundo.',
      },
      {
        titulo: 'Rede de segurança.',
        texto: 'Se o aparelho não segura 48 quadros por segundo, a cidade tira primeiro o que menos se nota e, se ainda precisar, desenha com menos pixels. Fora da tela, ela para.',
      },
    ],
  },
};
