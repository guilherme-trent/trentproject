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
  cabecalho: { casos: 'Case studies', outros: 'Other projects', experiencia: 'Experience', contato: 'Contact', estado: 'Open to offers', trocarIdioma: 'Ler em português' },
  topo: {
    local: 'Brasília, Brazil · remote, hybrid or on-site',
    cargo: 'Software & Product Engineer',
    prova: 'Three products in production, built from the database to the screen.',
    provaForte: 'One of them became the official record of a public education program in Brasília.',
    verCasos: 'See the case studies',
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
    casos: { titulo: 'Case studies', lado: '3 products in real use' },
    outros: { titulo: 'Other projects', lado: 'Experiments and work under NDA' },
    experiencia: { titulo: 'Experience', lado: 'Since 2020' },
    formacao: 'Education',
    ferramentas: 'Tools',
  },
  rotulosCaso: { caso: 'Case', problema: 'Problem', decisoes: 'Decisions', provas: 'Proof', papel: 'My role', lerCompleto: 'Read the full case study' },
  casos: [
    {
      id: 'mei-place',
      nome: 'MEI Place',
      status: ['Live', 'meiplace.com.br', 'Web and Android'],
      problema:
        'Brazilian micro-entrepreneurs (MEI) handle their monthly tax, yearly revenue cap and annual return on their own, almost always without an accountant, juggling the government portal, spreadsheets and WhatsApp. A missed payment or a broken cap means a fine.',
      decisoes: [
        { titulo: 'Data lives on the device; the cloud is the copy.', texto: 'The app writes locally and syncs in the background.', resultado: 'It works offline, and nothing waits on the network.' },
        { titulo: 'Two devices, no lost records.', texto: 'A three-way merge against the last version both devices knew: only what each side really changed goes in.', resultado: 'Nothing anyone recorded disappears.' },
        { titulo: 'Google Play billing, verified on the server.', texto: 'Every purchase is validated with a Google service account before anything unlocks.', resultado: 'Nothing unlocks just because the app asked.' },
      ],
      provas: [
        { num: '242', rotulo: 'automated tests' },
        { num: '17', rotulo: 'guide chapters' },
        { num: '471', rotulo: 'occupations mapped' },
        { num: '1', rotulo: 'codebase for web and Android' },
      ],
      papel: 'Everything: product, design, code, Google Play release and support.',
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
        { rotulo: 'Project page', href: 'https://github.com/guilherme-trent/mei-place' },
      ],
      completo: {
        contexto: [
          'Most Brazilian micro-entrepreneurs (MEI) have no accountant. They handle the monthly tax, the yearly revenue cap and the annual return on their own, with the information scattered across the government portal, spreadsheets and WhatsApp chats.',
          'MEI Place puts it in one place: a 17-chapter MEI guide, sales with Pix, receipts and contracts, the monthly tax and the yearly cap under control, and the company record pulled from the Federal Revenue, with an alert if the registration becomes inactive. It is free; the subscription adds scheduling, inventory, quotes and planning.',
        ],
        arquitetura: {
          blocos: [
            { titulo: 'Device', linhas: ['Android or browser', 'data stored on the device', 'works offline'] },
            { seta: 'syncs', titulo: 'API', linhas: ['Hono in a Vercel function', 'sign-in with Better Auth', 'verifies every subscription'], escuro: true },
            { seta: 'stores', titulo: 'Neon · PostgreSQL', linhas: ['the cloud copy, per account', 'queries for the reports'] },
          ],
          nota: 'Google Play purchases reach the API, which checks each one with a Google service account before unlocking the subscription.',
        },
        escolhas: [
          { titulo: 'Local-first', porque: 'micro-entrepreneurs log a sale on the spot, at the counter or on the street, with or without signal. The app answers instantly and syncs later.' },
          { titulo: 'One codebase for Android and web', porque: 'the same business rules on phone and desktop: a change to the tax calculation lands on both at once.' },
          { titulo: 'PostgreSQL', porque: 'monthly and yearly reports need real queries over the business history.' },
          { titulo: 'Google Play subscriptions', porque: 'billing, renewal and cancellation through a channel people already use and trust.' },
        ],
        confianca: [
          { titulo: 'No lost records.', texto: 'When two devices change data at the same time, the three-way merge keeps what each one did. Nothing anyone recorded disappears.' },
          { titulo: 'Nothing unlocks unverified.', texto: 'Every subscription is validated on the server, with a Google service account, before any tool unlocks.' },
          { titulo: 'People own their data.', texto: 'They can delete their account and everything in it from the app, at any time.' },
        ],
        numeros: [
          { num: '242', rotulo: 'tests in 40 files' },
          { num: '14', rotulo: 'record types synced' },
          { num: '17', rotulo: 'guide chapters' },
          { num: '471', rotulo: 'occupations mapped' },
        ],
      },
    },
    {
      id: 'gamifica',
      nome: 'Gamifica',
      status: ['In production', 'Official program record', 'Used daily'],
      problema:
        'Gamifica brings tech courses to public schools in Brasília, with mobile labs across 7 tracks. Attendance arrived on paper lists and spreadsheets, and the numbers had to hold up in reports to the government without exposing student data, much of it from minors.',
      decisoes: [
        { titulo: 'The team photographs the list; AI reads it.', texto: 'Every national ID (CPF) goes through checksum validation before moving on.', resultado: 'No more typing attendance lists.' },
        { titulo: 'Permissions in the database, not the UI.', texto: 'The rules live in PostgreSQL (RLS) and apply even to direct API calls.', resultado: 'Minors’ data protected, as Brazil’s data protection law requires.' },
        { titulo: 'Nothing counts without review.', texto: 'What the team submits waits for approval before it reaches the dashboards.', resultado: 'The numbers reported to the government are checked.' },
      ],
      provas: [
        { num: '22k+', rotulo: 'sessions recorded' },
        { num: '10k+', rotulo: 'students' },
        { num: '7', rotulo: 'tracks followed' },
        { num: '53', rotulo: 'automated tests' },
      ],
      papel: 'I built it on my own initiative, from the database to the UI, and I am its administrator. It became the program’s official system.',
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
      links: [{ rotulo: 'Project page', href: 'https://github.com/guilherme-trent/dashboard-gamifica' }],
      completo: {
        contexto: [
          'Gamifica brings programming, game development, design and marketing courses to public schools in Brasília, with mobile labs across 7 tracks, in partnership with the Federal District’s Department of Science, Technology and Innovation.',
          'The program needed a single record of enrollments and sessions, fed by paper attendance lists and spreadsheets, with numbers reliable enough for government reporting. I built the platform on my own initiative, and it became the program’s official record.',
        ],
        arquitetura: {
          blocos: [
            { titulo: 'Team on mobile', linhas: ['photographs the paper list', 'or imports a spreadsheet'] },
            { seta: 'photo', titulo: 'Vercel function', linhas: ['calls the AI (Claude Haiku)', 'the key never reaches the browser'], escuro: true },
            { seta: 'rows', titulo: 'Review queue', linhas: ['CPF checked by its digits', 'suspicious rows flagged'] },
            { seta: 'approved', titulo: 'Supabase · PostgreSQL', linhas: ['permissions in the database (RLS)', '3 access roles'] },
          ],
          nota: 'The web dashboard (React) reads the same database. The public view shows only totals per region, with no names or IDs.',
        },
        escolhas: [
          { titulo: 'AI reading from photos', porque: 'attendance arrives on paper, and photographing the list is what the team already does at the end of class.' },
          { titulo: 'Permissions in the database (RLS)', porque: 'this is student data, much of it from minors: the rule applies to the UI and to any API access.' },
          { titulo: 'Approval flow', porque: 'the numbers go into government reports and must be checked before they count.' },
          { titulo: 'Filters in the link', porque: 'the team shares a list already filtered by region, site or class, and whoever opens it sees the same slice.' },
        ],
        confianca: [
          { titulo: 'IDs checked by their digits.', texto: 'Every AI read goes through checksum validation; suspicious rows are flagged for review.' },
          { titulo: 'Personal data hidden.', texto: 'It only shows when an administrator asks. The public view shows only totals per region.' },
          { titulo: 'The AI key never reaches the browser.', texto: 'Photo reading runs in a server function.' },
        ],
        numeros: [
          { num: '22k+', rotulo: 'sessions' },
          { num: '10k+', rotulo: 'students' },
          { num: '3', rotulo: 'access roles in the database' },
          { num: '53', rotulo: 'tests, database included' },
        ],
      },
    },
    {
      id: 'sunvoid',
      nome: 'SUNVOID',
      status: ['Live', 'sunvoid.com.br', 'Site and Discord'],
      problema:
        'The community grew on Discord, and what it uses most (builds, news, roles and the tournament) needed a permanent home, connected to the server and run by a team with clear roles.',
      decisoes: [
        { titulo: 'Discord-only sign-in.', texto: 'Whoever signs in on the site is already known on the server: roles, announcements and news move together.', resultado: 'Nobody needs a new password.' },
        { titulo: 'Pix payments confirmed two ways.', texto: 'The signed Mercado Pago notification is verified while the page also polls the order.', resultado: 'The supporter role lands instantly, even if the notification is late.' },
        { titulo: 'What gets published is a snapshot.', texto: 'The team edits in the staff panel, reviews the preview and only then publishes, with a history of every change.', resultado: 'The site never shows half-finished content.' },
      ],
      provas: [
        { num: '1,700+', rotulo: 'Discord members' },
        { num: '4', rotulo: 'roles in the staff panel' },
        { num: '14 days', rotulo: 'between tournament editions' },
        { num: '5', rotulo: 'open criteria behind every tier list score' },
      ],
      papel: 'I founded the community at the game’s launch and built the whole platform, from the visual identity to the Discord integration.',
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
        { rotulo: 'Project page', href: 'https://github.com/guilherme-trent/sunvoid' },
      ],
      completo: {
        contexto: [
          'SUNVOID is the Brazilian community for Zenless Zone Zero. It started as a Discord server at the game’s launch and grew into a platform: the site and the server work as one.',
          'The new platform joins site and server: verified builds, a tier list with an open scoring formula, guides, news, deals, a tournament every 14 days and Pix donations, plus a staff panel with roles, review and a history of every change.',
        ],
        arquitetura: {
          blocos: [
            { titulo: 'Discord', linhas: ['everyone’s sign-in', 'custom bot and webhooks', 'roles and news'] },
            { seta: 'sign-in and events', titulo: 'Next.js on Vercel', linhas: ['site and staff panel', 'São Paulo region'], escuro: true },
            { seta: 'data', titulo: 'Neon · Cloudflare R2', linhas: ['PostgreSQL with Drizzle', 'images on R2'] },
          ],
          nota: 'Pix through Mercado Pago: the payment notification arrives signed and is verified; the supporter role goes back to Discord.',
        },
        escolhas: [
          { titulo: 'Discord-only sign-in', porque: 'the community already lives there: nobody creates a new account, and roles and permissions move together.' },
          { titulo: 'Site in São Paulo, images on R2', porque: 'close to the people who use it: pages are served from the São Paulo region and images from a global network.' },
          { titulo: 'A tier list with an open formula', porque: 'every 0–100 score shows where it came from, so the debate is about criteria, not opinion.' },
          { titulo: 'Official content at a click', porque: 'portraits, voices and icons come from official sources, already at the right size.' },
        ],
        confianca: [
          { titulo: 'Verified payments.', texto: 'The Mercado Pago notification arrives signed and is verified before it counts.' },
          { titulo: 'Roles and history.', texto: 'Community, editor, reviewer and administrator, each with their own permissions; every change is logged with who made it and when.' },
          { titulo: 'No stored passwords.', texto: 'Sign-in is through Discord, and the site keeps nobody’s password.' },
        ],
        numeros: [
          { num: '1,700+', rotulo: 'Discord members' },
          { num: '4', rotulo: 'roles with change history' },
          { num: '2', rotulo: 'Pix confirmation paths' },
          { num: '14 days', rotulo: 'between tournament editions' },
        ],
      },
    },
  ],
  outros: [
    {
      id: 'forja', nome: 'Forja',
      texto: 'My study platform: spaced repetition, code running in the browser and AI mock interviews, with a monthly spending cap.',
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
  paginaCaso: {
    voltar: 'Case studies', indice: 'In this case', contexto: 'Context', arquitetura: 'Architecture', escolhas: 'Architecture decisions',
    confianca: 'Security and reliability', numeros: 'Numbers',
    outros: 'Other case studies',
  },
  curriculo: { pdf: '/resume-guilherme-trent.pdf', folhas: ['/portfolio/resume-1.webp', '/portfolio/resume-2.webp'] },
};
