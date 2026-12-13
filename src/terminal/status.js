import { claims } from '../content/claims'

// Results shown with the positive status dot.
const POSITIVE = new Set(['LIVE', 'PUBLISHED ON PYPI', 'PUBLIC DEMO', 'SELF-HOSTED', claims.swiftResult.toUpperCase(), claims.ibmZResult.toUpperCase()])
export const isPositive = (result) => POSITIVE.has(result)
