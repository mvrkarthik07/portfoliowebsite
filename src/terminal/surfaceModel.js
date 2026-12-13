// Shared implied-volatility model used by the WebGL surface, the static SVG and the probe readout.
// x: log-moneyness in [-1, 1], z: expiry in [0, 1], t: seconds. Returns IV as a fraction.
export function impliedVol(x, z, t) {
  const skew = 1 + 0.15 * Math.sin(t * 0.35)
  const wing = x < 0 ? 1.25 * x * x * skew : 0.6 * x * x
  return 0.14 + 0.22 * Math.exp(-1.6 * z) * wing + 0.04 * (1 - z) + 0.012 * Math.sin(t * 0.7 + x * 3) + 0.01 * Math.sin(t * 0.5 + z * 5)
}

export const SURFACE = { width: 5.6, depth: 3.6, height: 9 }

export function readout(x, z, t) {
  return {
    strike: Math.round(100 * Math.exp(0.4 * x)),
    days: Math.round(7 + z * 358),
    iv: impliedVol(x, z, t) * 100,
  }
}

export const GLSL_MODEL = `
float impliedVol(float x, float z, float t) {
  float skew = 1.0 + 0.15 * sin(t * 0.35);
  float wing = x < 0.0 ? 1.25 * x * x * skew : 0.6 * x * x;
  return 0.14 + 0.22 * exp(-1.6 * z) * wing + 0.04 * (1.0 - z) + 0.012 * sin(t * 0.7 + x * 3.0) + 0.01 * sin(t * 0.5 + z * 5.0);
}
`
