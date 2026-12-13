import { signals } from './signals'
// Recognition only. Roles live in the hero and the experience timeline, so they are not repeated here.
export const ticker = [
  ...signals.map(({ ticker }) => ticker),
  "NTU-CE '28",
] as const
