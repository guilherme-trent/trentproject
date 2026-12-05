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
    casos: { titulo: 'Projects', lado: '9 projects · web, mobile, games and 3D' },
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
      ideia: 'The everyday app for Brazilian micro-entrepreneurs: it talks to them and follows the business from day one to the revenue cap.',
      resumo: 'For Brazil’s 13+ million micro-entrepreneurs (MEI), who almost always run everything without an accountant. On the phone, it is where sales happen; on desktop, it becomes a dashboard to close the month.',
      destaques: [
        { titulo: 'An app that talks and learns.', texto: 'As people use it, the app speaks to them, one message at a time and only when it matters: the tax due tomorrow, the client who owes money, the yearly cap getting close, the regular client who stopped buying. In the full subscription, Road to the Cap learns the pace of sales, forecasts the year and leaves the actions ready to confirm, like a trusted assistant.' },
        { titulo: 'It teaches, then does.', texto: 'The 17-chapter MEI guide, written without legalese, is wired to the tools: read about the cap, open the yearly forecast; read about receipts, issue one. People never have to leave the app to find where to do it.' },
        { titulo: 'A product with a business model.', texto: 'Free and ad-free, with two Google Play subscription plans that add scheduling, inventory, quotes, documents, a professional page, planning and Road to the Cap.' },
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
      celular: [
        { src: '/portfolio/cotton/celular/inicio.webp', alt: 'Home on mobile: billed this month, the yearly cap and the messages from the app (sample data)', legenda: 'Home' },
        { src: '/portfolio/cotton/celular/vendas.webp', alt: 'Sales on mobile: what is still owed, shortcuts and who to charge first (sample data)', legenda: 'Sales' },
        { src: '/portfolio/cotton/celular/dinheiro.webp', alt: 'Money on mobile: what was left this month, income and costs over six months (sample data)', legenda: 'Money' },
        { src: '/portfolio/cotton/celular/meumei.webp', alt: 'My MEI on mobile: the tax for each month, deadlines and obligations (sample data)', legenda: 'My MEI' },
        { src: '/portfolio/cotton/celular/guia.webp', alt: 'The MEI guide on mobile: chapters in three levels and reading progress', legenda: 'MEI guide' },
      ],
      celularAoVivo: { endereco: 'https://meiplace.com.br/painel?demo', nota: 'the real app, with a sample business (in Portuguese)' },
      links: [
        { rotulo: 'Use the app', href: 'https://meiplace.com.br' },
        { rotulo: 'GitHub showcase', href: 'https://github.com/guilherme-trent/mei-place' },
      ],
      pagina: {
        ideia: [
          'Brazil has more than 13 million micro-entrepreneurs (MEI). Almost all of them handle the monthly tax, the yearly revenue cap and the annual return on their own, with the information scattered across the government app, spreadsheets, notebooks and WhatsApp. Existing apps solve one piece: the government’s issues the tax slip, management apps are generic business software, and some charge for services the government offers for free.',
          'MEI Place was designed to be the micro-entrepreneur’s main app, not an app you check once in a while: it is where sales happen, money is tracked and obligations stay up to date. And it is the app that starts the conversation when something needs attention.',
        ],
        blocos: [
          {
            titulo: 'Why it is different',
            tipo: 'destaques',
            itens: [
              { titulo: 'An app that talks and learns.', texto: 'It speaks to people as they use it, one message at a time and only when it matters, and each message goes away once the issue is solved. In Road to the Cap, it learns the rhythm of the business: it combines what was sold, what is already agreed and the pace of recent months, forecasts the year and delivers the summary as notes, with the actions one tap away.' },
              { titulo: 'It teaches, then does.', texto: 'What the guide teaches, the app helps do, in the same place: the lesson on the cap leads to the yearly forecast, the one on invoices and receipts leads to a ready receipt, the one on the annual return leads to the numbers already calculated.' },
              { titulo: 'Built for both kinds of MEI.', texto: 'People with their own business, with clients and sales, and people who provide services to one company every month. For them, a fixed contract becomes revenue that lands on its own on the agreed day and counts toward the yearly cap.' },
              { titulo: 'A product with a business model.', texto: 'Free and ad-free. Two Google Play subscription plans add the tools for those who want to grow, and the subscription also works on desktop.' },
            ],
          },
          {
            titulo: 'From day one to the cap',
            tipo: 'fases',
            texto: 'A micro-entrepreneur goes through stages, and the app follows each one.',
            itens: [
              { titulo: 'Before opening', texto: 'The guide is open to everyone, no account needed: what an MEI is, how to open one and the first 30 days.' },
              { titulo: 'Getting started', texto: 'At sign-up, people say how they work and what they want to achieve, and the app builds a path with the right tools for that goal.' },
              { titulo: 'Every day', texto: 'A sale in one minute, with receipt, contract, Pix and a ready WhatsApp message, plus reminders for whoever owes money.' },
              { titulo: 'Up to date with the government', texto: 'Monthly tax, monthly report and the annual return with the numbers ready to copy.' },
              { titulo: 'Growing', texto: 'Close to the cap, the app projects the year and warns before it is crossed. If it is, the guide shows the path to becoming a small company.' },
            ],
          },
          {
            titulo: 'Designed for the street and the desk',
            tipo: 'destaques',
            itens: [
              { titulo: 'On the phone, to sell on the go.', texto: 'One question at a time, with the receipt building itself on paper as the person answers.' },
              { titulo: 'On desktop, a real dashboard.', texto: 'Top bar, filterable tables, Ctrl K search and a sales spreadsheet, with the same data as the phone, even offline.' },
              { titulo: 'For people who are not into tech.', texto: 'No button that changes data acts on a single tap: it asks for confirmation and can always be undone. One tap on the eye hides the amounts when someone can see the screen.' },
              { titulo: 'Its own identity.', texto: 'A light background with dark pieces that light up on what needs attention, so the app feels like a product you can trust your business to.' },
            ],
          },
        ],
      },
    },
    {
      id: 'gamifica',
      nome: 'Gamifica',
      status: ['In production', 'Official program record', 'Used daily'],
      ideia: 'The platform that became the official record of a public education program in Brasília.',
      resumo: 'From enrollment to government reporting: attendance for thousands of students in schools, hubs and mobile labs, recorded in the field by the team and followed live by the coordinators.',
      destaques: [
        { titulo: 'A handwritten list becomes a record with one photo.', texto: 'At the end of class, the team photographs the attendance list, AI reads each row’s name and national ID, the system checks the digits and attendance goes into the approval queue. No more typing.' },
        { titulo: 'From my own initiative to the official system.', texto: 'I built the platform without anyone asking, and it became the program’s official record with the government: 22k+ sessions for 10k+ students, used by the team every day.' },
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
          'Gamifica brings programming, game development, design and marketing courses to public schools in Brasília, with mobile labs across 7 tracks, in partnership with the Federal District’s Department of Science, Technology and Innovation. Every class becomes a number the program has to prove to the government.',
          'That number used to start on paper lists and loose spreadsheets. The platform was designed to be the one place where a session exists: recorded in the field, checked by the coordinators and ready for reporting. I built it on my own initiative, and it became the program’s official record, used every day.',
        ],
        blocos: [
          {
            titulo: 'Why it is different',
            tipo: 'destaques',
            itens: [
              { titulo: 'A handwritten list becomes a record with one photo.', texto: 'At the end of class, the team photographs the attendance list, AI reads each row’s name and national ID, the system checks the digits and attendance goes into the approval queue. No more typing.' },
              { titulo: 'From the field to the dashboard, instantly.', texto: 'Attendance recorded at a school shows up for the coordinators right away: students, sessions, progress toward the contract target and a map of sessions per region.' },
              { titulo: 'Numbers that hold up with the government.', texto: 'Nothing reaches the dashboards without the coordinators’ approval, and whatever is approved comes out as spreadsheets and reports ready for government reporting.' },
              { titulo: 'From my own initiative to the official system.', texto: 'I built the platform without anyone asking, and it became the program’s official record: 22k+ sessions for 10k+ students.' },
            ],
          },
          {
            titulo: 'From the classroom to the report',
            tipo: 'fases',
            texto: 'Every session goes through the same steps, all in one place.',
            itens: [
              { titulo: 'Enrollment', texto: 'Students come in through a form, an imported spreadsheet or the attendance list itself.' },
              { titulo: 'Class', texto: 'The team marks attendance with one tap or photographs the list at the end of class.' },
              { titulo: 'Review', texto: 'Coordinators check, fix and approve what came in.' },
              { titulo: 'Dashboards', texto: 'Targets, tracks and regions updated with every approval.' },
              { titulo: 'Reporting', texto: 'Spreadsheets and reports ready for the government, plus a public view for schools and partners.' },
            ],
          },
          {
            titulo: 'Designed for the field and for the coordinators',
            tipo: 'destaques',
            itens: [
              { titulo: 'On the phone, in the field.', texto: 'Instructors and monitors record everything at the school or in the mobile lab, without going back to a computer.' },
              { titulo: 'On desktop, management.', texto: 'Filters by region, site, class and track that live in the link: coordinators share a ready list, and whoever opens it sees the same slice.' },
              { titulo: 'A window to the outside.', texto: 'Schools and partners follow the program’s reach through a public view with totals per region only.' },
            ],
          },
        ],
      },
    },
    {
      id: 'sunvoid',
      nome: 'SUNVOID',
      status: ['Live', 'sunvoid.com.br', 'Site and Discord'],
      ideia: 'The home of the Brazilian Zenless Zone Zero community, with the site and Discord working as one product.',
      resumo: 'For Brazilian players, who find most of the game’s guides in English and far from the Discord where they hang out. Used daily: news, builds, help between members and its own tournament, for more than 1,700 people.',
      destaques: [
        { titulo: 'A bot that reads the game.', texto: 'On Discord, one command pulls the build of whoever asks for help straight from the in-game showcase, by UID. Helpers earn points and compete for Club Mentor.' },
        { titulo: 'A tournament that runs itself.', texto: 'Every 14 days: sign-up on the site, leagues balanced by team cost so everyone faces similar accounts, a live leaderboard and titles granted on Discord.' },
        { titulo: 'Player profiles generated from the game.', texto: 'From the UID, the agent showcase becomes an image ready to share, alongside the player’s community record.' },
        { titulo: 'Pix support, role granted instantly.', texto: 'Supporters pay by Pix and get the supporter role on Discord the same moment, with no one on the team checking.' },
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
      celular: [
        { src: '/portfolio/sunvoid/celular/noticias.webp', alt: 'Game news on mobile, with partner creators in a tab', legenda: 'News' },
        { src: '/portfolio/sunvoid/celular/ofertas.webp', alt: 'Deals on mobile: free games to claim and discounts picked by the team', legenda: 'Deals' },
        { src: '/portfolio/sunvoid/celular/apoie.webp', alt: 'Support page on mobile: Pix with the Discord role delivered instantly', legenda: 'Support with Pix' },
        { src: '/portfolio/sunvoid/celular/builds.webp', alt: 'Verified build on mobile: discs and the effect of each piece', legenda: 'Verified builds' },
        { src: '/portfolio/sunvoid/celular/selecao.webp', alt: 'Agent selection on mobile, with portrait, search and filters', legenda: 'Agent selection' },
      ],
      celularAoVivo: { endereco: 'https://sunvoid.com.br/', nota: 'the live site (in Portuguese)' },
      links: [
        { rotulo: 'Visit the site', href: 'https://sunvoid.com.br' },
        { rotulo: 'GitHub showcase', href: 'https://github.com/guilherme-trent/sunvoid' },
      ],
      pagina: {
        ideia: [
          'SUNVOID started as a Discord server at the launch of Zenless Zone Zero and grew into the platform of the game’s Brazilian community. Most guides are in English and far from Discord, which is where players actually talk.',
          'The idea is to be the place where Brazilian players live the game outside the game: they learn, ask for and give help, compete and support, with the site and Discord working as one product. Whatever happens on one shows up on the other.',
        ],
        blocos: [
          {
            titulo: 'Why it is different',
            tipo: 'destaques',
            itens: [
              { titulo: 'A bot that reads the game.', texto: 'On Discord, one command pulls the build of whoever asks for help straight from the in-game showcase, by UID. Helpers earn points and compete for Club Mentor.' },
              { titulo: 'A tournament that runs itself.', texto: 'Every 14 days: sign-up on the site, leagues balanced by team cost so everyone faces similar accounts, a live leaderboard and titles granted on Discord.' },
              { titulo: 'Player profiles generated from the game.', texto: 'From the UID, the agent showcase becomes an image ready to share, alongside the player’s community record: join date, badges, help given and tournament history.' },
              { titulo: 'A product that sustains itself.', texto: 'Pix support with the role granted instantly, which levels up with the total contributed, plus game and hardware deals with affiliate links.' },
            ],
          },
          {
            titulo: 'The member journey',
            tipo: 'fases',
            texto: 'From the first day on the server to the top of the leaderboard.',
            itens: [
              { titulo: 'Arrive', texto: 'Joins through Discord, is welcomed by the bot and uses the same account on the site, with no new password.' },
              { titulo: 'Learn', texto: 'Builds verified by the team, a tier list with an open formula, teams and guides, all in Portuguese.' },
              { titulo: 'Help', texto: 'Asks for help with one command, and helpers earn points toward Club Mentor.' },
              { titulo: 'Compete', texto: 'The tournament every 14 days, with leagues by team cost and a live leaderboard.' },
              { titulo: 'Support', texto: 'Pix with the supporter role granted instantly, leveling up with the total contributed.' },
            ],
          },
          {
            titulo: 'Designed as part of the game',
            tipo: 'destaques',
            itens: [
              { titulo: 'A character-select look.', texto: 'Agent selection has a large portrait, a profile card and a filterable grid, and it can be browsed with the keyboard alone, like in the game.' },
              { titulo: 'Official content at a click.', texto: 'Portraits, lines, voices and icons come from the game’s official sources, already at the right size.' },
              { titulo: 'A real editorial team.', texto: 'Community, editor, reviewer and administrator, each with their own role: the team previews before publishing, and everything stays in the history.' },
              { titulo: 'Its own brand.', texto: 'A visual identity designed for the community, with light and dark themes.' },
            ],
          },
        ],
      },
    },
  ],
  outros: [
    {
      id: 'forja', nome: 'Forja',
      texto: 'A study platform for keeping technical knowledge sharp for years: mock interviews where AI plays the interviewer, spaced repetition that schedules every review and spoken English practice.',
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
      texto: 'A mobile app with a cloud backend for Atomtech, from zero to final testing: I handle product and development.',
      stack: 'Under a non-disclosure agreement',
      estado: 'Pre-launch', links: [], sigilo: true,
    },
    {
      id: 'vault', nome: 'Vault Project',
      texto: 'An AI character studio for content creators: the same hyper-realistic character in every video, with consent and image rights built into the flow, so they can publish without fear.',
      stack: 'Node.js · Fastify · PostgreSQL · AWS · Pix',
      imagem: { src: '/portfolio/vault.webp', alt: 'Vault Project new video screen' },
      estado: 'In development', links: [{ rotulo: 'Project', href: 'https://github.com/guilherme-trent/vault-project' }],
    },
    {
      id: 'duelo', nome: 'Duelo AFK',
      texto: 'A turn-based duel for two players, in pure Python, with 9 weapons balanced by its own simulator. The game that led me to teach game development.',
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
