import type { Conteudo } from '../conteudo';

/** The portfolio in English (/en). Same shape as pt.ts. */
export const EN: Conteudo = {
  idioma: 'en',
  lang: 'en',
  meta: {
    titulo: 'Guilherme Trent · Software & Product Engineer',
    descricao:
      'Software & Product Engineer in Brasília, Brazil. Three products in production, built from the database to the screen: MEI Place, the official record of Gamifica and SUNVOID.',
  },
  aba: 'Software // Product',
  cabecalho: { casos: 'Projects', outros: 'More projects', experiencia: 'Experience', contato: 'Contact', estado: 'Open to offers', trocarIdioma: 'Ler em português' },
  topo: {
    local: 'Brasília, Brazil · remote, hybrid or on-site',
    cargo: 'Software & Product Engineer',
    prova: 'Three products in production, built from the database to the screen.',
    provaForte: 'One of them became the official record of a public education program in Brasília.',
    verCasos: 'See the projects',
    curriculo: 'View résumé',
    ficha: {
      titulo: 'Spec sheet',
      serie: 'GT-001 · 2026',
      linhas: [
        { num: '3', rotulo: 'products in production', nota: 'MEI Place · Gamifica · SUNVOID' },
        { num: '22k+', rotulo: 'sessions recorded', nota: 'in the system I built for Gamifica' },
        { num: '1,700+', rotulo: 'community members', nota: 'in SUNVOID, with its own site and bot' },
      ],
      pe: 'TS · React · Next · Postgres',
    },
  },
  secoes: {
    casos: { titulo: 'Projects', lado: '3 products in real use' },
    outros: { titulo: 'More projects', lado: 'Experiments and work under NDA' },
    experiencia: { titulo: 'Experience', lado: 'Since 2020' },
    formacao: 'Education',
    ferramentas: 'Tools',
  },
  rotulosCaso: { caso: 'Project', destaques: 'Highlights', provas: 'Numbers', papel: 'My role', conhecer: 'Explore the project' },
  casos: [
    {
      id: 'mei-place',
      nome: 'MEI Place',
      status: ['Live', 'meiplace.com.br', 'Web and Android'],
      ideia: 'The app that keeps track of a micro-business and talks to its owner.',
      resumo: 'For Brazilian micro-entrepreneurs (MEI) who run everything on their own, usually without an accountant: sales, monthly tax, the yearly revenue cap and the company record in one place, on phone and desktop.',
      destaques: [
        { titulo: 'The app talks to its user.', texto: 'As people log sales and expenses, the home screen brings one message at a time, ordered by what matters most: a tax payment coming due, a client who owes money, the yearly cap getting close, a regular client who stopped buying. Once the issue is solved, the message goes away on its own.' },
        { titulo: 'It learns the rhythm of the business.', texto: 'In the full subscription, Rumo ao teto forecasts the year from what was already sold, what is already agreed and the pace of recent months, and delivers it as notes from a trusted assistant, with the actions ready to confirm.' },
        { titulo: 'It keeps an eye on the government record.', texto: 'With the company ID, the app fetches the official record on its own and warns if the business becomes inactive, is closed or stops qualifying as MEI.' },
      ],
      provas: [
        { num: '242', rotulo: 'automated tests' },
        { num: '17', rotulo: 'guide chapters' },
        { num: '471', rotulo: 'occupations mapped' },
        { num: '2', rotulo: 'platforms: web and Android' },
      ],
      papel: 'I conceived, designed and built it from scratch.',
      stack: 'React Native (Expo) · TypeScript · Hono · Neon / PostgreSQL · Better Auth · Vercel',
      imagem: { src: '/portfolio/cotton.webp', alt: 'MEI Place home on desktop: yearly revenue, cap usage, upcoming dates and shortcuts (sample data)', legenda: 'Home' },
      galeria: [
        { src: '/portfolio/cotton/vendas.webp', alt: 'Sales: what is still owed, by how late, and the payment request ready for WhatsApp (sample data)', legenda: 'Sales' },
        { src: '/portfolio/cotton/dinheiro.webp', alt: 'Money: monthly profit, income, expenses and where the money went (sample data)', legenda: 'Money' },
        { src: '/portfolio/cotton/meumei.webp', alt: 'My MEI: monthly tax, monthly report, annual return, yearly cap and documents (sample data)', legenda: 'My MEI' },
        { src: '/portfolio/cotton/guia.webp', alt: 'The MEI guide in 17 chapters and three levels', legenda: 'MEI guide' },
      ],
      celularAoVivo: { endereco: 'https://meiplace.com.br/painel?demo', nota: 'the real app, with a sample business (in Portuguese)' },
      links: [
        { rotulo: 'Use the app', href: 'https://meiplace.com.br' },
        { rotulo: 'GitHub showcase', href: 'https://github.com/guilherme-trent/mei-place' },
      ],
      pagina: {
        ideia: [
          'Most Brazilian micro-entrepreneurs have no accountant and handle the monthly tax, the yearly revenue cap and the annual return on their own. MEI Place was born to be the place where the whole business lives, and to keep track of things for people instead of expecting them to remember everything.',
          'It is free, with a subscription that adds scheduling, inventory, quotes, documents, a professional page, planning and Rumo ao teto.',
        ],
        maisDestaques: [
          { titulo: 'Works offline.', texto: 'Everything is stored on the device and synced later between phone and desktop.' },
          { titulo: 'A sale as a conversation.', texto: 'One question at a time, with the receipt building itself on paper as the person answers, and a Pix payment request ready to send on WhatsApp.' },
          { titulo: 'Shows the way.', texto: 'A 17-chapter MEI guide with the 471 permitted occupations, plus video tutorials for every tool.' },
        ],
      },
    },
    {
      id: 'gamifica',
      nome: 'Gamifica',
      status: ['In production', 'Official program record', 'Used daily'],
      ideia: 'The system that became the official record of a public education program in Brasília.',
      resumo: 'Enrollment and attendance for thousands of students in public schools and mobile labs, with the numbers that go into reports to the government.',
      destaques: [
        { titulo: 'A paper list becomes a record with one photo.', texto: 'The team photographs the attendance list at the end of class, AI reads each row’s name and national ID, and the system checks the digits before moving on.' },
        { titulo: 'Real-time dashboards.', texto: 'Students, sessions, progress toward the contract target, volume per track and a map of sessions per region, updated with every approval.' },
        { titulo: 'Reviewed before it counts.', texto: 'Everything the team submits, by photo, spreadsheet or form, waits for an administrator’s approval before it reaches the numbers.' },
      ],
      provas: [
        { num: '22k+', rotulo: 'sessions recorded' },
        { num: '10k+', rotulo: 'students' },
        { num: '7', rotulo: 'tracks followed' },
        { num: '53', rotulo: 'automated tests' },
      ],
      papel: 'I built it on my own initiative, from the database to the UI. It became the program’s official system.',
      stack: 'React · TypeScript · Vite · Supabase / PostgreSQL (RLS) · Vercel · Anthropic API',
      imagem: { src: '/portfolio/gamifica.webp', alt: 'Gamifica dashboard overview: students, sessions, volume per track and sessions per region (sample data)', legenda: 'Overview' },
      galeria: [
        { src: '/portfolio/gamifica/05.webp', alt: 'Photo import: the team picks region, site and class, then photographs the attendance list', legenda: 'Photo import' },
        { src: '/portfolio/gamifica/04.webp', alt: 'A team submission under review, with approve, change site and reject (sample data)', legenda: 'Review and approval' },
        { src: '/portfolio/gamifica/02.webp', alt: 'Student list with each student’s 7 tracks (sample data)', legenda: 'Students' },
        { src: '/portfolio/gamifica/03.webp', alt: 'Student record with attendance per track and personal data hidden (sample data)', legenda: 'Student record' },
      ],
      celular: [
        { src: '/portfolio/gamifica/celular/visao.webp', alt: 'Overview on mobile: students, sessions and the target (sample data)', legenda: 'Overview' },
        { src: '/portfolio/gamifica/celular/importar.webp', alt: 'Photo import on mobile: region, site and class before photographing the list', legenda: 'Photo import' },
        { src: '/portfolio/gamifica/celular/revisao-envio.webp', alt: 'A team submission under review on mobile (sample data)', legenda: 'Review' },
        { src: '/portfolio/gamifica/celular/alunos.webp', alt: 'Student list on mobile, with search, filters and tracks (sample data)', legenda: 'Students' },
        { src: '/portfolio/gamifica/celular/aluno.webp', alt: 'Student record on mobile, with attendance per track (sample data)', legenda: 'Attendance' },
      ],
      links: [{ rotulo: 'GitHub showcase', href: 'https://github.com/guilherme-trent/dashboard-gamifica' }],
      pagina: {
        ideia: [
          'Gamifica brings programming, game development, design and marketing courses to public schools in Brasília, with mobile labs across 7 tracks, in partnership with the Federal District’s Department of Science, Technology and Innovation.',
          'Attendance arrived on paper lists and spreadsheets, and the numbers had to hold up in government reports. I built the platform on my own initiative, and it became the program’s official record, used by the team every day.',
        ],
        maisDestaques: [
          { titulo: 'Shareable lists.', texto: 'Filters live in the link itself: whoever opens it sees the same list, already filtered by region, site or class.' },
          { titulo: 'A public view.', texto: 'Totals per region only, so schools and partners can follow along, with no names or IDs.' },
          { titulo: 'Built for the field.', texto: 'The team records attendance and photographs lists straight from their phones, at schools and in the mobile labs.' },
        ],
      },
    },
    {
      id: 'sunvoid',
      nome: 'SUNVOID',
      status: ['Live', 'sunvoid.com.br', 'Site and Discord'],
      ideia: 'The home of the Brazilian Zenless Zone Zero community, with the site and Discord working as one.',
      resumo: 'Verified builds, a tier list, guides, news, deals and its own tournament, for more than 1,700 members.',
      destaques: [
        { titulo: 'A bot that helps, and rewards those who help.', texto: 'On Discord, one command shows the build of whoever asks for help, straight from the in-game showcase. Helpers earn points and compete for Club Mentor.' },
        { titulo: 'A tournament every 14 days.', texto: 'Sign-up on the site, leagues balanced by team cost so everyone plays against similar accounts, a live leaderboard and titles granted on Discord automatically.' },
        { titulo: 'Site and server talk to each other.', texto: 'Sign in with Discord and you are already known: roles, announcements and news move together, and Pix supporters get their role instantly.' },
      ],
      provas: [
        { num: '1,700+', rotulo: 'Discord members' },
        { num: '14 days', rotulo: 'between tournament editions' },
        { num: '4', rotulo: 'staff panel roles' },
        { num: '0–100', rotulo: 'tier list score with an open formula' },
      ],
      papel: 'I founded the community at the game’s launch and built the whole platform, from the visual identity to the bot.',
      stack: 'Next.js · TypeScript · Neon / PostgreSQL · Drizzle · Better Auth · Cloudflare R2 · Vercel',
      imagem: { src: '/portfolio/sunvoid/noticias.webp', alt: 'Official game news gathered in one place, with partner creators in a tab', legenda: 'News' },
      galeria: [
        { src: '/portfolio/sunvoid/ofertas.webp', alt: 'Game deals: free games to claim and sales picked by the team', legenda: 'Deals' },
        { src: '/portfolio/sunvoid/apoie.webp', alt: 'Support page: Pix through Mercado Pago, with Discord roles granted automatically', legenda: 'Support with Pix' },
        { src: '/portfolio/sunvoid/builds.webp', alt: 'Verified Lighter build: discs, W-engines and main stats', legenda: 'Verified builds' },
        { src: '/portfolio/sunvoid/selecao.webp', alt: 'SUNVOID agent select in dark mode', legenda: 'Agent select' },
      ],
      celularAoVivo: { endereco: 'https://sunvoid.com.br/', nota: 'the live site (in Portuguese)' },
      links: [
        { rotulo: 'Visit the site', href: 'https://sunvoid.com.br' },
        { rotulo: 'GitHub showcase', href: 'https://github.com/guilherme-trent/sunvoid' },
      ],
      pagina: {
        ideia: [
          'SUNVOID is the Brazilian community for Zenless Zone Zero. It started as a Discord server at the game’s launch and grew into a platform.',
          'The idea is that everything the community does on Discord, like asking for help, playing the tournament and supporting, carries over to the site, and that what happens on the site flows back to Discord on its own.',
        ],
        maisDestaques: [
          { titulo: 'Player profiles.', texto: 'From the in-game UID, the agent showcase becomes an image ready to share, next to the player’s community record: join date, badges, help given and tournament history.' },
          { titulo: 'Deals that arrive on their own.', texto: 'Free games and big sales land on the site automatically, and anyone can get a weekly summary by email.' },
          { titulo: 'A tier list with an open formula.', texto: 'Every 0–100 score shows where it came from. The team tunes it in the panel, sees a live preview and only then publishes.' },
        ],
      },
    },
  ],
  outros: [
    {
      id: 'forja', nome: 'Forja',
      texto: 'My study platform: mock interviews where AI plays the interviewer, spaced repetition and code running in the browser.',
      stack: 'Next.js · Supabase · Pyodide · Anthropic API',
      imagem: { src: '/portfolio/forja/licao.webp', alt: 'A Forja lesson on React Context and hooks' },
      estado: 'Personal use · private code', links: [],
    },
    {
      id: 'orchestrator', nome: 'The Orchestrator',
      texto: 'A 3D experience in the browser with my own engine, Regente. Quality adapts in real time and it runs even on integrated graphics.',
      stack: 'Three.js · React Three Fiber · GLSL · Web Workers',
      imagem: { src: '/portfolio/arvore-capa.webp', alt: 'The tree of light threads from The Orchestrator' },
      links: [{ rotulo: 'Enter', href: '/experiencia', interno: true }, { rotulo: 'Code', href: 'https://github.com/guilherme-trent/trentproject' }],
    },
    {
      id: 'cidade', nome: 'Neon City',
      texto: 'Canvas 2D parallax with occlusion culling: from 40 to about 55 frames per second on integrated graphics.',
      stack: 'Canvas 2D · TypeScript · no libraries',
      imagem: { src: '/portfolio/cidade.webp', alt: 'The Neon City, drawn in canvas 2D' },
      links: [{ rotulo: 'Descend', href: '/cidade', interno: true }],
    },
    {
      id: 'atomtech', nome: 'Atomtech',
      texto: 'Product and development of a mobile app with a cloud backend, from zero to final testing.',
      stack: 'Under a non-disclosure agreement',
      estado: 'Pre-launch', links: [], sigilo: true,
    },
    {
      id: 'vault', nome: 'Vault Project',
      texto: 'An AI character studio for content creators, with consent and image rights built into the flow.',
      stack: 'Node.js · Fastify · PostgreSQL · AWS · Pix',
      imagem: { src: '/portfolio/vault.webp', alt: 'Vault Project new video screen' },
      estado: 'In development', links: [{ rotulo: 'Project', href: 'https://github.com/guilherme-trent/vault-project' }],
    },
    {
      id: 'duelo', nome: 'Duelo AFK',
      texto: 'A turn-based duel in pure Python, balanced by its own simulator. The game that led me to teach game development.',
      stack: 'Python · Pyodide · JavaScript',
      imagem: { src: '/portfolio/duelo.webp', alt: 'Duelo AFK in the browser' },
      links: [{ rotulo: 'Code', href: 'https://github.com/guilherme-trent/Game-PVP' }],
    },
  ],
  experiencia: [
    {
      cargo: 'Program Coordinator', onde: 'Gamifica · IBRES and the Federal District’s Department of Science, Technology and Innovation', quando: 'Dec 2025 – present', atual: true,
      itens: [
        'Built the system that became the program’s official record: 22k+ sessions for 10k+ students.',
        'Hired and trained 50+ teachers, instructors, mentors and monitors, in a 2-week training program I designed and ran.',
        'Operations across schools, hubs and mobile labs: logistics, transportation, events and esports tournaments.',
      ],
    },
    {
      cargo: 'Product & Engineering', onde: 'Atomtech Energia Solar e Tecnologia', quando: 'Mar 2026 – present', atual: true,
      itens: ['Mobile app and cloud backend, from zero to final testing: I write the core code and set up the development team. Under NDA.'],
    },
    {
      cargo: 'Game Development Instructor', onde: 'Gamifica', quando: 'Jan 2025 – Nov 2025', atual: false,
      itens: [
        'Full Unity 2D course in C#, with my own lesson plans, materials and video lessons.',
        'Converted 3,000+ TV boxes seized by the Federal Revenue into Linux computers for public schools.',
      ],
    },
    {
      cargo: 'Software Engineer', onde: 'Freelance', quando: '2022 – present', atual: false,
      itens: ['Websites, platforms and apps for clients, including a purchasing, sales, exchanges and refunds portal for an importer.'],
    },
    {
      cargo: 'Apprentice and Intern', onde: 'BRB – Banco de Brasília', quando: '2020 – 2022', atual: false,
      itens: ['Corporate banking: company records, balance sheets and internal banking systems.'],
    },
  ],
  ativo: 'Current',
  formacao: [
    { curso: 'Associate degree in Systems Analysis and Development', onde: 'IESB', quando: '2023' },
    { curso: 'Graduate certificate in Cloud Computing Architecture', onde: 'Gran Faculdade', quando: 'in progress' },
    { curso: 'Graduate certificate in IT Governance', onde: 'Gran Faculdade', quando: 'in progress' },
    { curso: 'Google Project Management', onde: 'Coursera', quando: 'in progress' },
  ],
  ferramentas: [
    'TypeScript', 'JavaScript', 'Python', 'C#',
    'React', 'Next.js', 'React Native', 'Node.js',
    'PostgreSQL', 'Supabase', 'Firebase',
    'Three.js and shaders', 'Vercel', 'GitHub Actions', 'AI APIs',
  ],
  contato: { titulo: 'Contact', baixar: 'Download résumé (PDF)' },
  rodape: { direitos: 'All rights reserved', experiencia: 'The 3D experience', motor: 'runs on Regente, my own engine.' },
  paginaCaso: { voltar: 'Projects', indice: 'On this page', ideia: 'The idea', destaques: 'What it does', numeros: 'Numbers', outros: 'Other featured projects' },
  curriculo: { pdf: '/resume-guilherme-trent.pdf', folhas: ['/portfolio/resume-1.webp', '/portfolio/resume-2.webp'] },
};
