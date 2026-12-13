import { claims } from './claims'
export const profile = {
  name: 'Karthik Manda',
  thesis: 'Computer engineering at NTU. I build alpha-research tooling and local-first AI systems.',
  status: `Currently: ${claims.bnpRole} at BNP Paribas Wealth Management; Head of Development at NTU Quant Finance Academy.`,
  email: 'mkarthik1725215@gmail.com',
  linkedin: 'https://www.linkedin.com/in/karthik-manda-027038255/',
  github: 'https://github.com/mvrkarthik07',
  resume: '/resume.pdf',
  resumeTech: '/resume-tech.pdf',
  availability: 'Open to 2028 full-time roles',
  bio: [
    'I study Computer Engineering at Nanyang Technological University in Singapore on an NTU–Google Career Scholarship. My work sits between quantitative research, software systems and applied AI.',
    'At BNP Paribas I build MCP servers that connect the bank\'s LLM agents to internal platforms. On WorldQuant BRAIN I research alpha factors as a Gold-tier consultant, and at NTU Quant Finance Academy I lead the development arm that turns research into backtestable strategies.',
    'I care about explicit assumptions, results someone else can reproduce, and systems that keep working outside a demo.',
  ],
  education: 'B.Eng. (Hons) Computer Engineering, Nanyang Technological University. Aug 2024 to Jun 2028 (expected).',
  educationNotes: [
    'NTU–Google Career Scholarship; completed the Google AI Professional Certificate under the programme.',
    'AMD AI Developer Program: Machine Learning Specialization (DeepLearning.AI and Stanford Online).',
    'CCNA Security (ZOOM Technologies, 2022).',
    'Coursework: data structures and algorithms, operating systems, microprocessor systems, embedded systems, probability and statistics.',
  ],
} as const
