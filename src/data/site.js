export const site = {
  name: 'Muhammad Ismail',
  role: 'Lead full-stack and AI engineer',
  url: 'https://ismi29ch.github.io',
  email: 'ismi29ch@gmail.com',
  phone: '+92 305 675 2929',
  linkedin: 'https://www.linkedin.com/in/mrismich/',
  github: 'https://github.com/ismi29ch',
  resume: '/Muhammad-Ismail-Resume.pdf',
  formKey: '03ec4bb9-3087-46f2-ad6a-0d56526acfbb', // Web3Forms access key. Public by design: it can only deliver letters to my inbox.
};
export const jobs = [
  { role: 'Lead Software Engineer', at: 'Studio Shoku', where: 'Remote', from: 'Oct 2024', to: 'Now',
    did: [
      'I lead teams of up to 10 engineers across four client platforms, and own sprint cadence, code review and test standards.',
      'TownPost: rewrote a legacy Drupal monolith in Next.js and Node.js in under three months, moving millions of records in phases.',
      'TownPost: cut spam by 90% with layered moderation, and screened chats for scams without delaying a message.',
      'TownPost: swapped Algolia for self-hosted Typesense, added embedding-based recommendations and cut infrastructure cost by about 70%.',
      'PixelEdu: leading the rebuild, with a separate RAG assistant for schedules, devices and layouts.',
      'GreenHomes: designed the pipelines that take in thousands of listings a day, with AI validation and deduplication.',
      'Archangel: built accounting and inventory for US K–12 schools, live over GraphQL subscriptions.',
    ], stack: ['TypeScript', 'Next.js', 'Node.js', 'NestJS', 'MongoDB', 'PostgreSQL', 'MySQL', 'Typesense', 'LangChain', 'GraphQL', 'DigitalOcean', 'AWS'] },
  { role: 'Senior Full-Stack Engineer', at: 'Arbisoft', where: 'Remote', from: 'Jun 2022', to: 'Oct 2024',
    did: [
      'Led delivery on several client products with TDD, mentored 5 junior engineers and introduced architecture reviews.',
      'TalentInfusion: built the resume parser, and the matching that ranks tens of thousands of candidates for each job.',
      'BracesOnDemand: built the back end that turns clinical input into patient-specific 3D models and queues the print jobs.',
      'Set up CI/CD with GitHub Actions to AWS, for releases with zero downtime.',
    ], stack: ['TypeScript', 'Vue', 'React', 'Node.js', 'NestJS', 'MongoDB', 'PostgreSQL', 'GraphQL', 'OpenAI', 'Python', 'SolidWorks API', 'AWS', 'GCP', 'Bull'] },
  { role: 'Software Engineer, then Senior', at: 'AISight (Surveyauto)', where: 'On site', from: 'Nov 2020', to: 'May 2022',
    did: [
      'Promoted to Senior within 12 months, then owned the architecture of a platform handling millions of survey responses.',
      'Built Survey Composer, the questionnaire builder, and owned the back end of the Survey Conductor mobile app.',
      'Built Survey Validator, which checks answers against location, interview length, device data and voice transcripts.',
      'Reworked ingestion and queries, added live collaboration over Socket.IO and set the team’s review and test habits.',
    ], stack: ['Node.js', 'Socket.IO', 'TDD'] },
  { role: 'Full-Stack Developer', at: 'Auto City Group', where: '', from: 'May 2020', to: 'Oct 2020',
    did: ['Built a car showroom management system on my own in one month, with CI on GitHub Actions.'], stack: ['MongoDB', 'Express', 'React', 'Node.js'] },
];
export const tools = [
  ['Languages', ['TypeScript', 'JavaScript', 'Python']],
  ['AI and search', ['OpenAI', 'Gemini', 'LangChain', 'Vercel AI SDK', 'RAG', 'Embeddings', 'pgvector', 'Typesense']],
  ['Backend', ['Node.js', 'NestJS', 'Express', 'Flask', 'GraphQL', 'REST', 'Socket.IO', 'Bull']],
  ['Frontend', ['React', 'Next.js', 'Vue', 'Astro']],
  ['Data', ['MongoDB', 'PostgreSQL', 'MySQL', 'Redis']],
  ['Cloud', ['AWS', 'DigitalOcean', 'Firebase', 'Nginx', 'GitHub Actions', 'CI/CD']],
  ['How I work', ['Jest', 'Playwright', 'TDD', 'Claude Code', 'GitHub Copilot']],
];
