export type ArtVariant = {
  tint: string;
  hue: number;
  rotate: number;
  scale: number;
  flip: number;
  shiftX: number;
  shiftY: number;
};

const TINTS = ['#FFF8E8', '#F2F0FF', '#FFF0F5', '#EFF8E8', '#FFF0DE', '#DCEEFF', '#DDF7F1', '#F1F7FF'];

export function artVariant(seed: number): ArtVariant {
  const safe = Math.abs(Math.trunc(seed));
  return {
    tint: TINTS[safe % TINTS.length],
    hue: ((safe * 37) % 121) - 60,
    rotate: (((safe * 13) % 13) - 6) * 1.6,
    scale: 0.78 + (((safe * 7) % 6) * 0.045),
    flip: safe % 2 === 0 ? 1 : -1,
    shiftX: (((safe * 17) % 7) - 3) * 1.6,
    shiftY: (((safe * 23) % 5) - 2) * 1.4,
  };
}
