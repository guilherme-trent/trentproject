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
  cabecalho: { casos: 'Casos', outros: 'Outros projetos', experiencia: 'Experiência', contato: 'Contato', estado: 'Aberto a propostas', trocarIdioma: 'Read in English' },
  topo: {
    local: 'Brasília, DF · remoto, híbrido ou presencial',
    cargo: 'Engenheiro de Software e Produto',
    prova: 'Três produtos no ar, feitos do banco de dados à tela.',
    provaForte: 'Um deles virou o registro oficial de um projeto de educação pública do DF.',
    verCasos: 'Ver os casos',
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
    casos: { titulo: 'Casos', lado: '3 produtos em uso real' },
    outros: { titulo: 'Outros projetos', lado: 'Experimentos e trabalho sob sigilo' },
    experiencia: { titulo: 'Experiência', lado: 'Desde 2020' },
    formacao: 'Formação',
    ferramentas: 'Ferramentas',
  },
  rotulosCaso: { caso: 'Caso', problema: 'Problema', decisoes: 'Decisões', provas: 'Provas', papel: 'Meu papel', lerCompleto: 'Ler o caso completo' },
  casos: [
    {
      id: 'mei-place',
      nome: 'MEI Place',
      status: ['No ar', 'meiplace.com.br', 'Web e Android'],
      problema:
        'O MEI cuida sozinho de DAS, limite anual e declaração, quase sempre sem contador, e se vira entre o portal do governo, planilha e WhatsApp. Um limite estourado ou um DAS esquecido vira multa.',
      decisoes: [
        { titulo: 'Os dados vivem no aparelho; a nuvem é a cópia.', texto: 'O app grava local e sincroniza em segundo plano.', resultado: 'Funciona sem internet, e nada espera a rede.' },
        { titulo: 'Dois aparelhos, nenhum registro perdido.', texto: 'Junção em três vias contra a última versão que os dois conheciam: entra o que cada lado mudou de verdade.', resultado: 'Nada que alguém registrou some.' },
        { titulo: 'Assinatura pela Google Play, conferida no servidor.', texto: 'Cada compra é validada com a conta de serviço do Google antes de liberar.', resultado: 'Nada se libera só porque o app pediu.' },
      ],
      provas: [
        { num: '242', rotulo: 'testes automatizados' },
        { num: '17', rotulo: 'capítulos do guia do MEI' },
        { num: '471', rotulo: 'ocupações mapeadas' },
        { num: '1', rotulo: 'código para web e Android' },
      ],
      papel: 'Tudo: produto, design, código, publicação na Google Play e suporte.',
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
        { rotulo: 'Ver o projeto', href: 'https://github.com/guilherme-trent/mei-place' },
      ],
      completo: {
        contexto: [
          'A maior parte dos MEIs não tem contador. Cuida sozinha do DAS de todo mês, do limite de faturamento do ano e da declaração anual, com a informação espalhada entre o portal do governo, planilhas e conversas no WhatsApp.',
          'O MEI Place junta tudo num lugar: um guia do MEI em 17 capítulos, vendas com Pix, recibo e contrato, DAS e limite do ano sob controle, e a ficha da empresa consultada na Receita, que avisa se o CNPJ ficar inapto. É gratuito; a assinatura soma agenda, estoque, orçamentos e planejamento.',
        ],
        arquitetura: {
          blocos: [
            { titulo: 'Aparelho', linhas: ['Android ou navegador', 'dados gravados no próprio aparelho', 'funciona sem internet'] },
            { seta: 'sincroniza', titulo: 'API', linhas: ['Hono numa função da Vercel', 'login com Better Auth', 'confere cada assinatura'], escuro: true },
            { seta: 'grava', titulo: 'Neon · PostgreSQL', linhas: ['a cópia na nuvem, por conta', 'consultas para os relatórios'] },
          ],
          nota: 'As compras feitas na Google Play chegam à API, que confere cada uma com a conta de serviço do Google antes de liberar a assinatura.',
        },
        escolhas: [
          { titulo: 'Local primeiro', porque: 'o MEI registra a venda na hora, no balcão ou na rua, com ou sem sinal. O app responde na hora e sincroniza depois.' },
          { titulo: 'Um código para Android e web', porque: 'a mesma regra de negócio no celular e no computador: o que muda no cálculo do DAS muda nos dois de uma vez.' },
          { titulo: 'PostgreSQL', porque: 'os relatórios do mês e do ano pedem consultas de verdade sobre o histórico do negócio.' },
          { titulo: 'Assinatura pela Google Play', porque: 'cobrança, renovação e cancelamento pelo canal que a pessoa já usa e em que já confia.' },
        ],
        confianca: [
          { titulo: 'Nenhum registro perdido.', texto: 'Quando dois aparelhos mudam os dados ao mesmo tempo, a junção em três vias guarda o que cada um fez. O que alguém registrou não some.' },
          { titulo: 'Nada se libera sem conferência.', texto: 'Cada assinatura é validada no servidor, com a conta de serviço do Google, antes de liberar qualquer ferramenta.' },
          { titulo: 'Os dados são da pessoa.', texto: 'Ela pode excluir a conta e tudo o que está nela pelo próprio app, a qualquer momento.' },
        ],
        numeros: [
          { num: '242', rotulo: 'testes em 40 arquivos' },
          { num: '14', rotulo: 'tipos de registro sincronizados' },
          { num: '17', rotulo: 'capítulos do guia' },
          { num: '471', rotulo: 'ocupações mapeadas' },
        ],
      },
    },
    {
      id: 'gamifica',
      nome: 'Gamifica',
      status: ['Em produção', 'Registro oficial do projeto', 'Uso diário'],
      problema:
        'O Gamifica leva cursos de tecnologia a escolas públicas do DF, com laboratórios móveis em 7 trilhas. A presença chegava em listas de papel e planilhas, e os números precisavam valer na prestação de contas ao governo, sem expor dados de alunos, muitos deles menores de idade.',
      decisoes: [
        { titulo: 'A equipe fotografa a lista; a IA lê.', texto: 'Cada CPF passa pela validação dos dígitos antes de seguir.', resultado: 'Acabou a digitação de lista.' },
        { titulo: 'Permissão no banco, não na tela.', texto: 'As regras vivem no PostgreSQL (RLS) e valem até para quem chama a API direto.', resultado: 'Dados de menores protegidos, como pede a LGPD.' },
        { titulo: 'Nada conta sem revisão.', texto: 'O que a equipe envia espera aprovação antes de entrar nos indicadores.', resultado: 'O número da prestação de contas é conferido.' },
      ],
      provas: [
        { num: '22 mil+', rotulo: 'atendimentos registrados' },
        { num: '10 mil+', rotulo: 'alunos' },
        { num: '7', rotulo: 'trilhas acompanhadas' },
        { num: '53', rotulo: 'testes automatizados' },
      ],
      papel: 'Criei por iniciativa própria, do banco à interface, e sou o administrador. Virou o sistema oficial do projeto.',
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
      links: [{ rotulo: 'Ver o projeto', href: 'https://github.com/guilherme-trent/dashboard-gamifica' }],
      completo: {
        contexto: [
          'O Gamifica Tecnologia em Jogos leva cursos de programação, jogos, design e marketing a escolas públicas do DF, com laboratórios móveis em 7 trilhas, em parceria com a Secretaria de Ciência, Tecnologia e Inovação.',
          'A operação precisava de um registro único de inscrições e atendimentos, alimentado por listas de presença em papel e planilhas, com números confiáveis para a prestação de contas. Criei a plataforma por iniciativa própria, e ela virou o registro oficial do projeto.',
        ],
        arquitetura: {
          blocos: [
            { titulo: 'Equipe no celular', linhas: ['fotografa a lista em papel', 'ou importa a planilha'] },
            { seta: 'foto', titulo: 'Função na Vercel', linhas: ['chama a IA (Claude Haiku)', 'a chave nunca vai ao navegador'], escuro: true },
            { seta: 'linhas', titulo: 'Fila de revisão', linhas: ['CPF validado pelos dígitos', 'linhas suspeitas marcadas'] },
            { seta: 'aprovado', titulo: 'Supabase · PostgreSQL', linhas: ['permissões no banco (RLS)', '3 perfis de acesso'] },
          ],
          nota: 'O painel web (React) lê o mesmo banco. A visão pública mostra só totais por região, sem nenhum nome ou CPF.',
        },
        escolhas: [
          { titulo: 'Leitura por foto com IA', porque: 'a presença chega em papel, e fotografar a lista é o que a equipe já faz no fim da aula.' },
          { titulo: 'Permissões no banco (RLS)', porque: 'são dados de alunos, muitos menores de idade: a regra vale para a tela e para qualquer acesso à API.' },
          { titulo: 'Fluxo de aprovação', porque: 'os números vão para a prestação de contas ao governo e precisam ser conferidos antes de contar.' },
          { titulo: 'Filtros no próprio link', porque: 'a equipe compartilha uma lista já filtrada por região, local ou turma, e quem abre vê o mesmo recorte.' },
        ],
        confianca: [
          { titulo: 'CPF conferido pelos dígitos.', texto: 'Toda leitura da IA passa pela validação dos dígitos verificadores; linha suspeita fica marcada para conferência.' },
          { titulo: 'Dados pessoais ocultos.', texto: 'Só aparecem quando um administrador pede. A visão pública mostra apenas totais por região.' },
          { titulo: 'A chave da IA nunca vai ao navegador.', texto: 'A leitura das fotos roda numa função no servidor.' },
        ],
        numeros: [
          { num: '22 mil+', rotulo: 'atendimentos' },
          { num: '10 mil+', rotulo: 'alunos' },
          { num: '3', rotulo: 'perfis de acesso no banco' },
          { num: '53', rotulo: 'testes, inclusive do banco' },
        ],
      },
    },
    {
      id: 'sunvoid',
      nome: 'SUNVOID',
      status: ['No ar', 'sunvoid.com.br', 'Site e Discord'],
      problema:
        'A comunidade cresceu no Discord, e o que ela mais usa (builds, notícias, cargos e o torneio) precisava de um lugar fixo, ligado ao servidor e mantido por uma equipe com papéis definidos.',
      decisoes: [
        { titulo: 'Login só pelo Discord.', texto: 'Quem entra no site já é reconhecido no servidor: cargos, avisos e notícias andam juntos.', resultado: 'Ninguém precisa de senha nova.' },
        { titulo: 'Pix confirmado por dois caminhos.', texto: 'O aviso assinado do Mercado Pago é conferido e, ao mesmo tempo, a página consulta o pedido.', resultado: 'O cargo de apoiador sai na hora, mesmo se o aviso atrasar.' },
        { titulo: 'O que se publica é uma foto.', texto: 'A equipe edita no painel, revisa a prévia e só então publica, com histórico de cada alteração.', resultado: 'O site nunca mostra conteúdo pela metade.' },
      ],
      provas: [
        { num: '1.700+', rotulo: 'membros no Discord' },
        { num: '4', rotulo: 'papéis no painel da equipe' },
        { num: '14 dias', rotulo: 'entre cada edição do torneio' },
        { num: '5', rotulo: 'critérios abertos em cada nota da tier list' },
      ],
      papel: 'Criei a comunidade no lançamento do jogo e fiz a plataforma inteira, da identidade visual à integração com o Discord.',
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
        { rotulo: 'Ver o projeto', href: 'https://github.com/guilherme-trent/sunvoid' },
      ],
      completo: {
        contexto: [
          'SUNVOID é a comunidade brasileira de Zenless Zone Zero. Nasceu como servidor no Discord, no lançamento do jogo, e virou plataforma: o site e o servidor funcionam como uma coisa só.',
          'A plataforma nova junta o site e o servidor: builds verificadas, tier list com o cálculo aberto, guias, notícias, ofertas, um torneio a cada 14 dias e apoio com Pix, com um painel para a equipe com papéis, revisão e histórico de cada alteração.',
        ],
        arquitetura: {
          blocos: [
            { titulo: 'Discord', linhas: ['login de todo mundo', 'bot próprio e webhooks', 'cargos e notícias'] },
            { seta: 'login e eventos', titulo: 'Next.js na Vercel', linhas: ['site e painel da equipe', 'região de São Paulo'], escuro: true },
            { seta: 'dados', titulo: 'Neon · Cloudflare R2', linhas: ['PostgreSQL com Drizzle', 'imagens no R2'] },
          ],
          nota: 'Pix pelo Mercado Pago: o aviso de pagamento chega assinado e é conferido; o cargo de apoiador volta para o Discord.',
        },
        escolhas: [
          { titulo: 'Login só pelo Discord', porque: 'a comunidade já vive lá: ninguém cria conta nova, e cargos e permissões andam juntos.' },
          { titulo: 'Site em São Paulo, imagens no R2', porque: 'perto de quem usa: as páginas saem da região de São Paulo e as imagens, de uma rede global.' },
          { titulo: 'Tier list com o cálculo aberto', porque: 'cada nota de 0 a 100 mostra de onde veio, e a conversa passa a ser sobre critérios, não opinião.' },
          { titulo: 'Conteúdo oficial por botão', porque: 'retratos, vozes e ícones vêm das fontes oficiais, já no tamanho certo.' },
        ],
        confianca: [
          { titulo: 'Pagamento conferido.', texto: 'O aviso do Mercado Pago chega assinado e é verificado antes de valer.' },
          { titulo: 'Papéis e histórico.', texto: 'Comunidade, editor, revisor e administrador, cada um com o que pode fazer; toda alteração fica registrada com quem fez e quando.' },
          { titulo: 'Nenhuma senha guardada.', texto: 'O login é pelo Discord, e o site não guarda a senha de ninguém.' },
        ],
        numeros: [
          { num: '1.700+', rotulo: 'membros no Discord' },
          { num: '4', rotulo: 'papéis com histórico de alterações' },
          { num: '2', rotulo: 'caminhos de confirmação do Pix' },
          { num: '14 dias', rotulo: 'entre cada edição do torneio' },
        ],
      },
    },
  ],
  outros: [
    {
      id: 'forja', nome: 'Forja',
      texto: 'Minha plataforma de estudos: repetição espaçada, código rodando no navegador e simulados de entrevista com IA, com teto mensal de gasto.',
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
  paginaCaso: {
    voltar: 'Casos', indice: 'Neste caso', contexto: 'Contexto', arquitetura: 'Arquitetura', escolhas: 'Decisões de arquitetura',
    confianca: 'Segurança e confiabilidade', numeros: 'Números',
    outros: 'Outros casos',
  },
  curriculo: { pdf: '/curriculo-guilherme-trent.pdf', folhas: ['/portfolio/curriculo-1.webp', '/portfolio/curriculo-2.webp'] },
};
