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
      ideia: 'O app de todo dia do MEI: conversa com ele e acompanha o negócio do primeiro dia até o teto.',
      resumo: 'Para os mais de 13 milhões de MEIs do Brasil, que quase sempre cuidam de tudo sem contador. No celular, é onde a venda acontece; no computador, vira um painel para fechar o mês.',
      destaques: [
        { titulo: 'Um app que conversa e aprende.', texto: 'Conforme a pessoa usa, o app fala com ela, uma mensagem por vez e só quando importa: o DAS que vence amanhã, o cliente devendo, o limite do ano chegando perto, o cliente que comprava todo mês e sumiu. Na assinatura completa, o Rumo ao teto aprende o ritmo das vendas, prevê o ano e deixa as ações prontas para confirmar, como uma secretária de confiança.' },
        { titulo: 'Ensina e já faz.', texto: 'O guia do MEI, em 17 capítulos e sem juridiquês, está ligado às ferramentas: leu sobre o limite, abre a projeção do ano; leu sobre recibo, emite um. A pessoa não precisa sair do app para procurar onde fazer.' },
        { titulo: 'Um produto com modelo de negócio.', texto: 'Gratuito e sem anúncios, com dois planos de assinatura pela Google Play que somam agenda, estoque, orçamentos, documentos, página profissional, planejamento e o Rumo ao teto.' },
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
          'O Brasil tem mais de 13 milhões de MEIs. Quase todos cuidam sozinhos do DAS de todo mês, do limite de faturamento do ano e da declaração, com a informação espalhada entre o app do governo, planilha, caderno e WhatsApp. Os apps que existem resolvem um pedaço: o do governo emite o DAS, os de gestão são sistemas genéricos de empresa, e alguns cobram por serviços que o governo faz de graça.',
          'O MEI Place foi pensado para ser o app principal do MEI, e não um app de consulta: é nele que a venda acontece, o dinheiro é acompanhado e as obrigações ficam em dia. E é ele que puxa a conversa quando algo precisa de atenção.',
        ],
        blocos: [
          {
            titulo: 'Por que ele é diferente',
            tipo: 'destaques',
            itens: [
              { titulo: 'Um app que conversa e aprende.', texto: 'Ele fala com a pessoa conforme ela usa, uma mensagem por vez e só quando importa, e cada mensagem sai sozinha quando o assunto se resolve. No Rumo ao teto, aprende o ritmo do negócio: junta o que já foi vendido, o que já está combinado e o ritmo dos últimos meses, prevê o ano e entrega o resumo como bilhetes, com as ações prontas para um toque.' },
              { titulo: 'Ensina e já faz.', texto: 'O que o guia ensina, o app ajuda a fazer, no mesmo lugar: a aula sobre o limite leva à projeção do ano, a de nota e recibo leva ao recibo pronto, a da declaração leva aos números já calculados.' },
              { titulo: 'Feito para os dois tipos de MEI.', texto: 'Quem tem negócio próprio, com clientes e vendas, e quem presta serviço todo mês para uma empresa. Para esse, o contrato fixo vira faturamento que entra sozinho no dia combinado e soma no limite do ano.' },
              { titulo: 'Um produto com modelo de negócio.', texto: 'Gratuito e sem anúncios. Dois planos de assinatura pela Google Play somam as ferramentas de quem quer crescer, e a assinatura vale também no computador.' },
            ],
          },
          {
            titulo: 'Do primeiro dia até o teto',
            tipo: 'fases',
            texto: 'O MEI passa por fases, e o app acompanha cada uma.',
            itens: [
              { titulo: 'Antes de abrir', texto: 'O guia é aberto para todo mundo, sem criar conta: o que é o MEI, como abrir e os primeiros 30 dias.' },
              { titulo: 'Começar', texto: 'No cadastro, a pessoa conta como trabalha e o que quer alcançar, e o app monta um caminho com as ferramentas certas para aquele objetivo.' },
              { titulo: 'Todo dia', texto: 'A venda em um minuto, com recibo, contrato, Pix e a mensagem pronta para o WhatsApp, e a cobrança de quem está devendo.' },
              { titulo: 'Em dia com o governo', texto: 'DAS, relatório mensal e a declaração anual com os números prontos para copiar.' },
              { titulo: 'Crescer', texto: 'Perto do limite, o app projeta o ano e avisa antes de passar. Se passar, o guia mostra o caminho para virar microempresa.' },
            ],
          },
          {
            titulo: 'Pensado para a rua e para a mesa',
            tipo: 'destaques',
            itens: [
              { titulo: 'No celular, para vender na rua.', texto: 'Uma pergunta por vez, com o recibo se montando no papel enquanto a pessoa responde.' },
              { titulo: 'No computador, um painel de verdade.', texto: 'Barra no topo, tabelas com filtros, busca rápida com Ctrl K e planilha das vendas, com os mesmos dados do celular, até sem internet.' },
              { titulo: 'Para quem não é da tecnologia.', texto: 'Nenhum botão que muda dados age num toque só: ele pede confirmação e sempre dá para desfazer. Um toque no olho esconde os valores quando o celular está à vista de alguém.' },
              { titulo: 'Uma identidade própria.', texto: 'Fundo claro com peças escuras que acendem no que pede atenção, para o app parecer um produto em que dá para confiar o negócio.' },
            ],
          },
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
        { titulo: 'A lista escrita à mão vira registro com uma foto.', texto: 'No fim da aula, a equipe fotografa a lista de presença, a IA lê o nome e o CPF de cada linha, o sistema confere os dígitos e a presença entra na fila de aprovação. Acabou a digitação.' },
        { titulo: 'De iniciativa própria a sistema oficial.', texto: 'Criei a plataforma sem que ninguém pedisse, e ela virou o registro oficial do projeto junto ao governo: 22 mil+ atendimentos de 10 mil+ alunos, usada pela equipe todos os dias.' },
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
      },
    },
    {
      id: 'sunvoid',
      nome: 'SUNVOID',
      status: ['No ar', 'sunvoid.com.br', 'Site e Discord'],
      ideia: 'A casa da comunidade brasileira de Zenless Zone Zero, com o site e o Discord funcionando como uma coisa só.',
      resumo: 'Builds verificadas, tier list, guias, notícias, ofertas e um torneio próprio, para mais de 1.700 membros.',
      destaques: [
        { titulo: 'Um bot que lê o jogo.', texto: 'No Discord, um comando puxa a build de quem pede ajuda direto da vitrine do jogo, pelo UID. Quem ajuda ganha pontos e concorre a Mentor do Clube.' },
        { titulo: 'Um torneio que se organiza sozinho.', texto: 'A cada 14 dias: inscrição pelo site, ligas montadas pelo custo das equipes, para cada um enfrentar contas parecidas, ranking ao vivo e títulos entregues no Discord.' },
        { titulo: 'O perfil do jogador, gerado a partir do jogo.', texto: 'Pelo UID, a vitrine de agentes vira uma imagem pronta para compartilhar, junto com a ficha da pessoa na comunidade.' },
        { titulo: 'Apoio por Pix, cargo na hora.', texto: 'Quem apoia paga por Pix e recebe o cargo de apoiador no Discord no mesmo instante, sem ninguém da equipe conferir.' },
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
