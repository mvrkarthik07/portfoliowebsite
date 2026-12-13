export const mnemonics = [
  { command: 'WORK', aliases: ['PROJ', 'W'], description: 'Open all projects', shortcut: '2' },
  { command: 'EXP', aliases: ['CAREER', 'E'], description: 'Open experience', shortcut: '3' },
  { command: 'CV', aliases: ['RESUME'], description: 'Open résumé PDF', shortcut: '' },
  { command: 'TECHCV', aliases: ['ENGCV'], description: 'Open engineering résumé PDF', shortcut: '' },
  { command: 'MSG', aliases: ['CONTACT', 'EMAIL'], description: 'Open contact and message form', shortcut: '5' },
  { command: 'ABOUT', aliases: ['BIO'], description: 'Open biography', shortcut: '' },
  { command: 'ARCH', aliases: ['POSTERS'], description: 'Open visual archive', shortcut: '' },
  { command: 'BRAIN', aliases: ['WQ'], description: 'Open WorldQuant position', shortcut: '' },
  { command: 'HELP', aliases: ['?'], description: 'Show commands and shortcut setting', shortcut: '?' },
] as const
