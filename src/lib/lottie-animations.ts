/**
 * Lightweight, self-contained Lottie JSON definitions for:
 * 1) Coffee steam swirl doodle (used in hero & cafe sections)
 * 2) Celebration confetti burst in Orange (#1A47AE), Gold (#8EA6E8), Cream (#F1EFDF)
 */

export const coffeeSteamLottie = {
  v: "5.7.4",
  fr: 30,
  ip: 0,
  op: 90,
  w: 120,
  h: 120,
  nm: "coffee-steam",
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: "steam-left",
      sr: 1,
      ks: {
        o: {
          a: 1,
          k: [
            { t: 0, s: [10] },
            { t: 45, s: [45] },
            { t: 90, s: [10] },
          ],
        },
        r: { a: 0, k: 0 },
        p: {
          a: 1,
          k: [
            { t: 0, s: [44, 72, 0] },
            { t: 45, s: [42, 56, 0] },
            { t: 90, s: [44, 72, 0] },
          ],
        },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: "sh",
          ks: {
            a: 0,
            k: {
              i: [
                [0, 0],
                [8, -8],
                [-8, -8],
              ],
              o: [
                [-8, -8],
                [8, 8],
                [0, 0],
              ],
              v: [
                [0, 20],
                [-5, 0],
                [3, -20],
              ],
              c: false,
            },
          },
        },
        {
          ty: "st",
          c: { a: 0, k: [1, 0.478, 0.102, 1] },
          o: { a: 0, k: 100 },
          w: { a: 0, k: 3.5 },
          lc: 2,
          lj: 2,
        },
      ],
      ip: 0,
      op: 90,
      st: 0,
    },
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: "steam-right",
      sr: 1,
      ks: {
        o: {
          a: 1,
          k: [
            { t: 0, s: [40] },
            { t: 45, s: [12] },
            { t: 90, s: [40] },
          ],
        },
        r: { a: 0, k: 0 },
        p: {
          a: 1,
          k: [
            { t: 0, s: [72, 66, 0] },
            { t: 45, s: [75, 50, 0] },
            { t: 90, s: [72, 66, 0] },
          ],
        },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: "sh",
          ks: {
            a: 0,
            k: {
              i: [
                [0, 0],
                [-7, -8],
                [7, -8],
              ],
              o: [
                [7, -8],
                [-7, 8],
                [0, 0],
              ],
              v: [
                [0, 18],
                [4, -2],
                [-2, -20],
              ],
              c: false,
            },
          },
        },
        {
          ty: "st",
          c: { a: 0, k: [1, 0.478, 0.102, 1] },
          o: { a: 0, k: 100 },
          w: { a: 0, k: 3.5 },
          lc: 2,
          lj: 2,
        },
      ],
      ip: 0,
      op: 90,
      st: 0,
    },
  ],
};

function makeConfettiParticle(
  ind: number,
  endX: number,
  endY: number,
  color: [number, number, number, number],
  rot: number,
  size: number
) {
  return {
    ddd: 0,
    ind,
    ty: 4,
    nm: `confetti-${ind}`,
    sr: 1,
    ks: {
      o: {
        a: 1,
        k: [
          { t: 0, s: [0] },
          { t: 4, s: [100] },
          { t: 36, s: [100] },
          { t: 54, s: [0] },
        ],
      },
      r: {
        a: 1,
        k: [
          { t: 0, s: [0] },
          { t: 54, s: [rot] },
        ],
      },
      p: {
        a: 1,
        k: [
          { t: 0, s: [150, 150, 0] },
          { t: 22, s: [150 + endX * 0.72, 150 + endY * 0.85, 0] },
          { t: 54, s: [150 + endX, 150 + endY + 45, 0] },
        ],
      },
      a: { a: 0, k: [0, 0, 0] },
      s: {
        a: 1,
        k: [
          { t: 0, s: [30, 30, 100] },
          { t: 12, s: [100, 100, 100] },
          { t: 54, s: [80, 80, 100] },
        ],
      },
    },
    shapes: [
      {
        ty: "rc",
        d: 1,
        s: { a: 0, k: [size, size * 0.65] },
        p: { a: 0, k: [0, 0] },
        r: { a: 0, k: 2 },
      },
      {
        ty: "fl",
        c: { a: 0, k: color },
        o: { a: 0, k: 100 },
      },
    ],
    ip: 0,
    op: 55,
    st: 0,
  };
}

export const tokenConfettiLottie = {
  v: "5.7.4",
  fr: 30,
  ip: 0,
  op: 55,
  w: 300,
  h: 300,
  nm: "token-confetti",
  ddd: 0,
  assets: [],
  layers: [
    makeConfettiParticle(1, -110, -95, [1, 0.478, 0.102, 1], 240, 12),
    makeConfettiParticle(2, -75, -125, [0.961, 0.722, 0.239, 1], -180, 10),
    makeConfettiParticle(3, -15, -135, [1, 0.969, 0.925, 1], 300, 11),
    makeConfettiParticle(4, 48, -130, [1, 0.478, 0.102, 1], -260, 12),
    makeConfettiParticle(5, 98, -102, [0.961, 0.722, 0.239, 1], 200, 10),
    makeConfettiParticle(6, 122, -55, [1, 0.969, 0.925, 1], -220, 11),
    makeConfettiParticle(7, -125, -35, [0.961, 0.722, 0.239, 1], 160, 9),
    makeConfettiParticle(8, -90, 35, [1, 0.478, 0.102, 1], -190, 10),
    makeConfettiParticle(9, 95, 28, [0.961, 0.722, 0.239, 1], 280, 10),
    makeConfettiParticle(10, 42, -78, [1, 0.478, 0.102, 1], 140, 11),
    makeConfettiParticle(11, -50, -68, [1, 0.969, 0.925, 1], -150, 10),
    makeConfettiParticle(12, 12, -92, [0.961, 0.722, 0.239, 1], 210, 12),
  ],
};
