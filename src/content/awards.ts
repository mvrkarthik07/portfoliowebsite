import { claims } from './claims'
export const awards = [
  { year: '2026', event: 'Apple Swift Student Challenge', result: `Global Winner, ${claims.swiftResult}`, detail: 'ArchLab, a real-time distributed-systems simulator in SwiftUI.', slug: 'archlab' },
  { year: '2026', event: 'WorldQuant International Quant Championship', result: claims.iqcResult, detail: 'Alpha research on WorldQuant BRAIN.' },
  { year: '2026', event: 'J.P. Morgan Private Bank Challenge', result: `Finalist, ${claims.jpmResult}`, detail: 'Built and pitched a portfolio for a $250M UHNW mandate to the bank\'s judges.' },
  { year: '2026', event: 'IBM Z Datathon', result: claims.ibmZResult, detail: 'SpellBreaker, scam-transfer interruption served from IBM LinuxONE.', slug: 'spellbreaker' },
  { year: '2025', event: 'HTX HackX', result: `Finalist, ${claims.hackxResult}`, detail: 'Front end of an SCDF incident-command dashboard for chemical-plume evacuation.' },
] as const
