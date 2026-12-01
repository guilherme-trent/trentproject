import type { Conteudo } from '../conteudo';

/** O portfólio em português (a raiz do site). A versão em inglês, en.ts, tem a mesma forma. */
export const PT: Conteudo = {
  idioma: 'pt',
  lang: 'pt-BR',
  meta: {
    titulo: 'Guilherme Trent · Engenheiro de Software e Produto',
    descricao:
      'Engenheiro de Software e Produto em Brasília. Três produtos no ar, feitos do banco de dados à tela: MEI Place, o registro oficial do Gamifica e SUNVOID.',
  },
  aba: 'Software // Produto',
  cabecalho: { casos: 'Projetos', outros: 'Mais projetos', experiencia: 'Experiência', contato: 'Contato', estado: 'Aberto a propostas', trocarIdioma: 'Read in English' },
  topo: {
    local: 'Brasília, DF · remoto, híbrido ou presencial',
    cargo: 'Engenheiro de Software e Produto',
    prova: 'Três produtos no ar, feitos do banco de dados à tela.',
    provaForte: 'Um deles virou o registro oficial de um projeto de educação pública do DF.',
    verCasos: 'Ver os projetos',
    curriculo: 'Ver currículo',
    ficha: {
      titulo: 'Ficha técnica',
      serie: 'GT-001 · 2026',
      linhas: [
        { num: '3', rotulo: 'produtos em produção', nota: 'MEI Place · Gamifica · SUNVOID' },
        { num: '22 mil+', rotulo: 'atendimentos registrados', nota: 'no sistema que criei para o Gamifica' },
        { num: '1.700+', rotulo: 'membros na comunidade', nota: 'de SUNVOID, com site e bot próprios' },
      ],
      pe: 'TS · React · Next · Postgres',
    },
  },
  secoes: {
    casos: { titulo: 'Projetos', lado: '3 produtos em uso real' },
    outros: { titulo: 'Mais projetos', lado: 'Experimentos e trabalho sob sigilo' },
    experiencia: { titulo: 'Experiência', lado: 'Desde 2020' },
    formacao: 'Formação',
    ferramentas: 'Ferramentas',
  },
  rotulosCaso: { caso: 'Projeto', destaques: 'Destaques', provas: 'Números', papel: 'Meu papel', conhecer: 'Conhecer o projeto' },
  casos: [
    {
      id: 'mei-place',
      nome: 'MEI Place',
      status: ['No ar', 'meiplace.com.br', 'Web e Android'],
      ideia: 'O app que acompanha o negócio do MEI e conversa com ele.',
      resumo: 'Para o microempreendedor que cuida de tudo sozinho, quase sempre sem contador: vendas, DAS, limite do ano e a ficha da empresa num só lugar, no celular e no computador.',
      destaques: [
        { titulo: 'O app conversa com a pessoa.', texto: 'Conforme ela registra vendas e contas, o Início traz uma mensagem por vez, na ordem do que mais importa: um DAS vencendo, um cliente devendo, o limite do ano chegando perto, um cliente que sumiu. Quando o assunto se resolve, a mensagem sai sozinha.' },
        { titulo: 'Aprende com o ritmo do negócio.', texto: 'Na assinatura completa, o Rumo ao teto prevê o ano juntando o que já foi vendido, o que já está combinado e o ritmo dos últimos meses, e entrega tudo como bilhetes de uma secretária, com as ações prontas para confirmar.' },
        { titulo: 'Fica de olho na Receita.', texto: 'Com o CNPJ, o app busca sozinho a ficha da empresa e avisa se ela ficar inapta, for baixada ou deixar de ser MEI.' },
      ],
      provas: [
        { num: '242', rotulo: 'testes automatizados' },
        { num: '17', rotulo: 'capítulos do guia do MEI' },
        { num: '471', rotulo: 'ocupações mapeadas' },
        { num: '2', rotulo: 'plataformas: web e Android' },
      ],
      papel: 'Idealizei, desenhei e desenvolvi do zero.',
      stack: 'React Native (Expo) · TypeScript · Hono · Neon / PostgreSQL · Better Auth · Vercel',
      imagem: { src: '/portfolio/cotton.webp', alt: 'O Início do MEI Place no computador: faturado no ano, uso do limite, próximas datas e atalhos (dados fictícios)', legenda: 'Início' },
      galeria: [
        { src: '/portfolio/cotton/vendas.webp', alt: 'Vendas: quanto falta receber, por tempo de atraso, e a cobrança pronta para o WhatsApp (dados fictícios)', legenda: 'Vendas' },
        { src: '/portfolio/cotton/dinheiro.webp', alt: 'Dinheiro: lucro do mês, entradas, saídas e para onde foi o dinheiro (dados fictícios)', legenda: 'Dinheiro' },
        { src: '/portfolio/cotton/meumei.webp', alt: 'Meu MEI: DAS, relatório mensal, declaração anual, limite do ano e documentos (dados fictícios)', legenda: 'Meu MEI' },
        { src: '/portfolio/cotton/guia.webp', alt: 'O guia do MEI em 17 capítulos e três níveis', legenda: 'Guia do MEI' },
      ],
      celularAoVivo: { endereco: 'https://meiplace.com.br/painel?demo', nota: 'o app de verdade, com um negócio fictício' },
      links: [
        { rotulo: 'Usar o app', href: 'https://meiplace.com.br' },
        { rotulo: 'Vitrine no GitHub', href: 'https://github.com/guilherme-trent/mei-place' },
      ],
      pagina: {
        ideia: [
          'A maior parte dos MEIs não tem contador e cuida sozinha do DAS de todo mês, do limite de faturamento do ano e da declaração anual. O MEI Place nasceu para ser o lugar onde o negócio inteiro mora, e para acompanhar a pessoa em vez de esperar que ela lembre de tudo.',
          'É gratuito, com uma assinatura que soma agenda, estoque, orçamentos, documentos, página profissional, planejamento e o Rumo ao teto.',
        ],
        maisDestaques: [
          { titulo: 'Funciona sem internet.', texto: 'Tudo fica registrado no próprio aparelho e é sincronizado depois, entre o celular e o computador.' },
          { titulo: 'Venda numa conversa.', texto: 'Uma pergunta por vez, com o recibo se montando no papel enquanto a pessoa responde, e a cobrança por Pix pronta para mandar no WhatsApp.' },
          { titulo: 'Ensina o caminho.', texto: 'Guia do MEI em 17 capítulos, com as 471 ocupações permitidas, e tutoriais em vídeo de cada ferramenta.' },
        ],
      },
    },
    {
      id: 'gamifica',
      nome: 'Gamifica',
      status: ['Em produção', 'Registro oficial do projeto', 'Uso diário'],
      ideia: 'O sistema que virou o registro oficial de um projeto de educação pública do DF.',
      resumo: 'Inscrições e presença de milhares de alunos de escolas públicas e laboratórios móveis, com os números que vão para a prestação de contas ao governo.',
      destaques: [
        { titulo: 'A lista de papel vira registro com uma foto.', texto: 'A equipe fotografa a lista de presença no fim da aula, a IA lê o nome e o CPF de cada linha, e o sistema confere os dígitos antes de seguir.' },
        { titulo: 'Indicadores em tempo real.', texto: 'Alunos, atendimentos, o avanço da meta do contrato, o volume por trilha e o mapa de atendimentos por região, atualizados a cada aprovação.' },
        { titulo: 'Revisão antes de contar.', texto: 'Tudo o que a equipe envia, por foto, planilha ou cadastro, espera a aprovação de um administrador antes de entrar nos números.' },
      ],
      provas: [
        { num: '22 mil+', rotulo: 'atendimentos registrados' },
        { num: '10 mil+', rotulo: 'alunos' },
        { num: '7', rotulo: 'trilhas acompanhadas' },
        { num: '53', rotulo: 'testes automatizados' },
      ],
      papel: 'Criei por iniciativa própria, do banco à interface. Virou o sistema oficial do projeto.',
      stack: 'React · TypeScript · Vite · Supabase / PostgreSQL (RLS) · Vercel · API da Anthropic',
      imagem: { src: '/portfolio/gamifica.webp', alt: 'Visão geral do Dashboard do Gamifica: alunos, atendimentos, volume por trilha e atendimentos por região (dados fictícios)', legenda: 'Visão geral' },
      galeria: [
        { src: '/portfolio/gamifica/05.webp', alt: 'Importação por foto: a equipe escolhe região, local e turma e fotografa a lista de presença', legenda: 'Importação por foto' },
        { src: '/portfolio/gamifica/04.webp', alt: 'Envio da equipe em revisão, com aprovar, mudar local e rejeitar (dados fictícios)', legenda: 'Revisão e aprovação' },
        { src: '/portfolio/gamifica/02.webp', alt: 'Lista de alunos com as 7 trilhas de cada um (dados fictícios)', legenda: 'Alunos' },
        { src: '/portfolio/gamifica/03.webp', alt: 'Ficha do aluno com a presença nas trilhas e os dados pessoais ocultos (dados fictícios)', legenda: 'Ficha do aluno' },
      ],
      celular: [
        { src: '/portfolio/gamifica/celular/visao.webp', alt: 'Visão geral no celular: alunos, atendimentos e a meta (dados fictícios)', legenda: 'Visão geral' },
        { src: '/portfolio/gamifica/celular/importar.webp', alt: 'Importação por foto no celular: região, local e turma antes de fotografar a lista', legenda: 'Importação por foto' },
        { src: '/portfolio/gamifica/celular/revisao-envio.webp', alt: 'Envio da equipe em revisão no celular (dados fictícios)', legenda: 'Revisão' },
        { src: '/portfolio/gamifica/celular/alunos.webp', alt: 'Lista de alunos no celular, com busca, filtros e trilhas (dados fictícios)', legenda: 'Alunos' },
        { src: '/portfolio/gamifica/celular/aluno.webp', alt: 'Ficha do aluno no celular, com a presença em cada trilha (dados fictícios)', legenda: 'Registrar presença' },
      ],
      links: [{ rotulo: 'Vitrine no GitHub', href: 'https://github.com/guilherme-trent/dashboard-gamifica' }],
      pagina: {
        ideia: [
          'O Gamifica Tecnologia em Jogos leva cursos de programação, jogos, design e marketing a escolas públicas do DF, com laboratórios móveis em 7 trilhas, em parceria com a Secretaria de Ciência, Tecnologia e Inovação.',
          'A presença chegava em listas de papel e planilhas, e os números precisavam valer na prestação de contas. Criei a plataforma por iniciativa própria, e ela virou o registro oficial do projeto, usado pela equipe todos os dias.',
        ],
        maisDestaques: [
          { titulo: 'Listas para compartilhar.', texto: 'Os filtros ficam no próprio link: quem abre vê a mesma lista, já filtrada por região, local ou turma.' },
          { titulo: 'Uma visão pública.', texto: 'Só com os totais por região, para escolas e parceiros acompanharem, sem nenhum nome ou CPF.' },
          { titulo: 'Feito para o campo.', texto: 'A equipe registra presença e fotografa listas direto do celular, nas escolas e nos laboratórios.' },
        ],
      },
    },
    {
      id: 'sunvoid',
      nome: 'SUNVOID',
      status: ['No ar', 'sunvoid.com.br', 'Site e Discord'],
      ideia: 'A casa da comunidade brasileira de Zenless Zone Zero, com o site e o Discord funcionando como uma coisa só.',
      resumo: 'Builds verificadas, tier list, guias, notícias, ofertas e um torneio próprio, para mais de 1.700 membros.',
      destaques: [
        { titulo: 'Um bot que ajuda e reconhece quem ajuda.', texto: 'No Discord, um comando mostra a build de quem pede ajuda, direto da vitrine do jogo. Quem ajuda ganha pontos e concorre a Mentor do Clube.' },
        { titulo: 'Um torneio a cada 14 dias.', texto: 'Inscrição pelo site, ligas montadas pelo custo das equipes para cada um disputar com contas parecidas com a sua, ranking ao vivo e títulos entregues sozinhos no Discord.' },
        { titulo: 'O site e o servidor conversam.', texto: 'Entrou com o Discord, já é reconhecido: cargos, avisos e notícias andam juntos, e quem apoia por Pix recebe o cargo de apoiador na hora.' },
      ],
      provas: [
        { num: '1.700+', rotulo: 'membros no Discord' },
        { num: '14 dias', rotulo: 'entre cada edição do torneio' },
        { num: '4', rotulo: 'papéis no painel da equipe' },
        { num: '0–100', rotulo: 'nota da tier list com o cálculo aberto' },
      ],
      papel: 'Criei a comunidade no lançamento do jogo e a plataforma inteira, da identidade visual ao bot.',
      stack: 'Next.js · TypeScript · Neon / PostgreSQL · Drizzle · Better Auth · Cloudflare R2 · Vercel',
      imagem: { src: '/portfolio/sunvoid/noticias.webp', alt: 'Notícias do jogo reunidas num lugar só, e os criadores parceiros numa aba', legenda: 'Notícias' },
      galeria: [
        { src: '/portfolio/sunvoid/ofertas.webp', alt: 'Ofertas de jogos: grátis para resgatar e promoções escolhidas pela equipe', legenda: 'Ofertas' },
        { src: '/portfolio/sunvoid/apoie.webp', alt: 'Página de apoio: Pix pelo Mercado Pago, com cargos no Discord entregues sozinhos', legenda: 'Apoio com Pix' },
        { src: '/portfolio/sunvoid/builds.webp', alt: 'Build verificada do Lighter: discos, motores-W e atributos principais', legenda: 'Builds verificadas' },
        { src: '/portfolio/sunvoid/selecao.webp', alt: 'A seleção de agentes de SUNVOID no tema escuro', legenda: 'Seleção de agentes' },
      ],
      celularAoVivo: { endereco: 'https://sunvoid.com.br/', nota: 'o site no ar' },
      links: [
        { rotulo: 'Ver o site', href: 'https://sunvoid.com.br' },
        { rotulo: 'Vitrine no GitHub', href: 'https://github.com/guilherme-trent/sunvoid' },
      ],
      pagina: {
        ideia: [
          'SUNVOID é a comunidade brasileira de Zenless Zone Zero. Nasceu como servidor no Discord, no lançamento do jogo, e virou plataforma.',
          'A ideia é que tudo o que a comunidade faz no Discord, como pedir ajuda, disputar o torneio e apoiar, continue no site, e que o que acontece no site volte sozinho para o Discord.',
        ],
        maisDestaques: [
          { titulo: 'O perfil do jogador.', texto: 'Pelo UID do jogo, a vitrine de agentes vira uma imagem pronta para compartilhar, ao lado da ficha da pessoa na comunidade: chegada, selos, ajudas dadas e o histórico no torneio.' },
          { titulo: 'Ofertas que chegam sozinhas.', texto: 'Jogos grátis e promoções grandes entram no site automaticamente, e quem quiser recebe um resumo semanal por e-mail.' },
          { titulo: 'Tier list com o cálculo aberto.', texto: 'Cada nota de 0 a 100 mostra de onde veio. A equipe ajusta no painel, vê a prévia ao vivo e só então publica.' },
        ],
      },
    },
  ],
  outros: [
    {
      id: 'forja', nome: 'Forja',
      texto: 'Minha plataforma de estudos: simulados de entrevista em que a IA faz o papel do entrevistador, repetição espaçada e código rodando no navegador.',
      stack: 'Next.js · Supabase · Pyodide · API da Anthropic',
      imagem: { src: '/portfolio/forja/licao.webp', alt: 'Uma lição da Forja sobre Context e hooks no React' },
      estado: 'Uso pessoal · código privado', links: [],
    },
    {
      id: 'orchestrator', nome: 'The Orchestrator',
      texto: 'Experiência em 3D no navegador com motor próprio, o Regente. A qualidade se ajusta em tempo real e roda até em placa de vídeo integrada.',
      stack: 'Three.js · React Three Fiber · GLSL · Web Workers',
      imagem: { src: '/portfolio/arvore-capa.webp', alt: 'A árvore de fios de luz da experiência The Orchestrator' },
      links: [{ rotulo: 'Entrar', href: '/experiencia', interno: true }, { rotulo: 'Código', href: 'https://github.com/guilherme-trent/trentproject' }],
    },
    {
      id: 'cidade', nome: 'Cidade Neon',
      texto: 'Parallax em canvas 2D com descarte de oclusão: de 40 para cerca de 55 quadros por segundo numa placa de vídeo integrada.',
      stack: 'Canvas 2D · TypeScript · sem bibliotecas',
      imagem: { src: '/portfolio/cidade.webp', alt: 'A Cidade Neon, desenhada em canvas 2D' },
      links: [{ rotulo: 'Descer', href: '/cidade', interno: true }],
    },
    {
      id: 'atomtech', nome: 'Atomtech',
      texto: 'Produto e desenvolvimento de um app mobile com backend em nuvem, do zero aos testes finais.',
      stack: 'Sob acordo de confidencialidade',
      estado: 'Pré-lançamento', links: [], sigilo: true,
    },
    {
      id: 'vault', nome: 'Vault Project',
      texto: 'Estúdio de personagens com IA para criadores de conteúdo, com consentimento e direito de imagem embutidos no fluxo.',
      stack: 'Node.js · Fastify · PostgreSQL · AWS · Pix',
      imagem: { src: '/portfolio/vault.webp', alt: 'Tela de novo vídeo do Vault Project' },
      estado: 'Em desenvolvimento', links: [{ rotulo: 'Projeto', href: 'https://github.com/guilherme-trent/vault-project' }],
    },
    {
      id: 'duelo', nome: 'Duelo AFK',
      texto: 'Duelo por turnos em Python puro, equilibrado por um simulador próprio. Foi o jogo que me levou a dar aulas de desenvolvimento de jogos.',
      stack: 'Python · Pyodide · JavaScript',
      imagem: { src: '/portfolio/duelo.webp', alt: 'O Duelo AFK no navegador' },
      links: [{ rotulo: 'Código', href: 'https://github.com/guilherme-trent/Game-PVP' }],
    },
  ],
  experiencia: [
    {
      cargo: 'Coordenador', onde: 'Gamifica Tecnologia em Jogos · IBRES e Secretaria de Ciência, Tecnologia e Inovação do DF', quando: 'dez/2025 até hoje', atual: true,
      itens: [
        'Criei o sistema que virou o registro oficial do projeto: 22 mil+ atendimentos de 10 mil+ alunos.',
        'Contratei e capacitei mais de 50 professores, instrutores, mentores e monitores, numa capacitação de 2 semanas que planejei e conduzi.',
        'Operação de escolas, polos e laboratórios móveis: logística, transporte, eventos e campeonatos de esports.',
      ],
    },
    {
      cargo: 'Produto e desenvolvimento', onde: 'Atomtech Energia Solar e Tecnologia', quando: 'mar/2026 até hoje', atual: true,
      itens: ['App mobile e backend em nuvem, do zero aos testes finais: escrevo o código central e estruturei o time de desenvolvimento. Sob acordo de confidencialidade.'],
    },
    {
      cargo: 'Professor de Desenvolvimento de Jogos', onde: 'Gamifica', quando: 'jan/2025 a nov/2025', atual: false,
      itens: [
        'Curso completo de Unity 2D com C#, com planos de aula, materiais e videoaulas próprios.',
        'Conversão de mais de 3.000 TV Boxes apreendidas pela Receita Federal em computadores Linux para escolas públicas.',
      ],
    },
    {
      cargo: 'Engenheiro de Software', onde: 'Autônomo (MEI)', quando: '2022 até hoje', atual: false,
      itens: ['Sites, plataformas e aplicativos para clientes, entre eles o portal de compras, vendas, trocas e estornos de uma importadora.'],
    },
    {
      cargo: 'Jovem Aprendiz e Estagiário', onde: 'BRB – Banco de Brasília', quando: '2020 a 2022', atual: false,
      itens: ['Atendimento a Pessoa Jurídica: cadastros corporativos, balanços e sistemas bancários internos.'],
    },
  ],
  ativo: 'Ativo',
  formacao: [
    { curso: 'Tecnólogo em Análise e Desenvolvimento de Sistemas', onde: 'IESB', quando: '2023' },
    { curso: 'Pós em Arquitetura e Projetos de Cloud Computing', onde: 'Gran Faculdade', quando: 'em andamento' },
    { curso: 'Pós em Governança de TI', onde: 'Gran Faculdade', quando: 'em andamento' },
    { curso: 'Google Project Management', onde: 'Coursera', quando: 'em andamento' },
  ],
  ferramentas: [
    'TypeScript', 'JavaScript', 'Python', 'C#',
    'React', 'Next.js', 'React Native', 'Node.js',
    'PostgreSQL', 'Supabase', 'Firebase',
    'Three.js e shaders', 'Vercel', 'GitHub Actions', 'APIs de IA',
  ],
  contato: { titulo: 'Contato', baixar: 'Baixar currículo (PDF)' },
  rodape: { direitos: 'Todos os direitos reservados', experiencia: 'A experiência 3D', motor: 'roda no Regente, o meu motor próprio.' },
  paginaCaso: { voltar: 'Projetos', indice: 'Nesta página', ideia: 'A ideia', destaques: 'O que ele faz', numeros: 'Números', outros: 'Outros projetos em destaque' },
  curriculo: { pdf: '/curriculo-guilherme-trent.pdf', folhas: ['/portfolio/curriculo-1.webp', '/portfolio/curriculo-2.webp'] },
};
