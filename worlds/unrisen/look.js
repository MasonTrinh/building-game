// Shared by every place of Unrisen: the ring where the sun used to be, dead colours, wet surfaces.
export const LOOK = {
  sun: {at: [-.42, .4, -.8], color: 0x9db4c8, power: 2.1}, sky: {low: [.045, .055, .06], high: [.008, .011, .016], cloud: [.055, .062, .068], glow: [.55, .62, .68], stars: 0, cover: 1, lost: 1},
  fog: [0x0b0f12, 60, 190], fill: [0x5d6f7d, 0x2b2620, .45], ambient: 1.25, exposure: 1, dust: {color: [.6, .65, .7], count: 60, strength: .12}, caustics: false,
  surface: {scale: 6.5, bump: .045, amount: .9, roughness: .88, wet: .8, slime: [[.035, .045, .022], [.09, .1, .045]]}, soil: {bump: .13, amount: 1.1, scale: 2.8, wet: .95},
  colors: {grass: [0x5d5c43, 0x74694a, 0x3f4433], path: 0x54483a, rock: 0x4f4a44, sand: 0x4d4437, bed: 0x2f2a22}
};
export const FILM = {mist: {color: 0x2b363d, thick: .042, height: 2.2, drift: .35}, grade: {tint: [1.02, 1, .97], contrast: .22, bloom: .5, exposure: 1.5, grain: .035}};
