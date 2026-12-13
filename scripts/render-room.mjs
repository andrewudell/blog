// Offline scene pass. Run from the repo root with node scripts/render-room.mjs.
// The two original lighting maps remain untouched. Coordinates are in their
// common 1584 x 993 projection. The web scene maps that plane to exactly 8:5.
import sharp from 'sharp';

const width = 3840,
  height = 2400;
const W = 1584,
  H = 993;
const raw = { width, height, channels: 3 };
const clamp = (v, max = 1) => Math.min(max, Math.max(0, v));
const smooth = (v) => ((v = clamp(v)), v * v * (3 - 2 * v));
const mix = (a, b, t) => a + (b - a) * t;

function hash(x, y) {
  let n = Math.imul(x, 1597334677) ^ Math.imul(y, 3812015801);
  n = Math.imul(n ^ (n >>> 16), 2246822519);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967296 - 0.5;
}
function noise(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y);
  const u = smooth(x - i),
    v = smooth(y - j);
  return mix(
    mix(hash(i, j), hash(i + 1, j), u),
    mix(hash(i, j + 1), hash(i + 1, j + 1), u),
    v,
  );
}

// A cubic sampler for the projected light maps. Limit overshoot at high
// contrast boundaries so bright trim doesn't ring against the dark wall.
function cubic(a, b, c, d, t) {
  const p = (c - a) * 0.5,
    q = (d - b) * 0.5;
  return (
    b + t * (p + t * (3 * (c - b) - 2 * p - q + t * (2 * (b - c) + p + q)))
  );
}
function row(map, i, t) {
  return cubic(map[i - 3], map[i], map[i + 3], map[i + 6], t);
}
function sample(map, i, tx, ty) {
  const dy = W * 3;
  const b = row(map, i, tx),
    c = row(map, i + dy, tx);
  const v = cubic(row(map, i - dy, tx), b, c, row(map, i + dy * 2, tx), ty);
  return Math.max(Math.min(b, c) - 3, Math.min(v, Math.max(b, c) + 3));
}

// Walnut pores follow the direction of the board. Wider figure bends
// the fine fibres. The same coordinates are used in both lighting states.
function wood(u, v) {
  const wave = 3.2 * noise(u / 95, v / 26) + 1.3 * noise(u / 55, v / 14);
  v += wave;
  return (
    9 * noise(u / 67, v / 3.6) +
    10 * noise(u / 24, v / 1.15) +
    7 * noise(u / 9, v / 0.55) -
    10 * Math.max(0, noise(u / 4, v / 0.65) - 0.22)
  );
}
function materials(x, y) {
  // Keep writing paper, mapped objects and the return under the slab clear.
  if (y > 523 && y < 597 && x > 401 - (y - 523) * 0.8 && x < 1203) {
    if (
      (x > 523 && x < 641 && y < 592 && y > 533) ||
      (x > 645 && x < 920 && y < 566) ||
      (x > 718 && x < 831 && y > 566 && y < 590) ||
      (x > 928 && x < 1000 && y < 558) ||
      (x > 936 && x < 1138 && y > 558 && y < 594) ||
      (x > 1018 && x < 1179 && y < 542)
    )
      return 0;
    return wood(x, y * 1.32);
  }
  if (y > 620 && y < 822 && x > 362 && x < 559)
    return x < 442 ? wood(y, x) * 0.82 : wood(x, y) * 0.94;
  if (y > 598 && y < 610 && x > 343 && x < 1214) return wood(x, y) * 0.67;
  if (
    y > 302 &&
    y < 737 &&
    Math.abs(x - 300) < 35 + Math.abs(y - 525) * 0.023
  ) {
    // Fine washi fibres cross the folded paper ribs in two directions.
    return (
      7 * noise(x * 0.5, y * 1.32 + x * 0.33) +
      5 * noise(x * 1.5, y * 0.42 - x * 0.5) +
      5 * noise(x * 0.3 + y * 0.6, y * 0.89)
    );
  }
  if (y > 239 && y < 454 && x > 1314 && x < 1394) return wood(y, x) * 0.52;
  return 0;
}

// Foreground silhouettes in the same space as the light maps. The softened
// boundary preserves the contact between the feet and the floor.
const occluders = {
  cabinet:
    'M360 735H584V800L560 827.5H550V868L536 874H475V827.5H452V873L409 876L397 875V827.5H361Z',
  brace:
    'M902 738H937L897 788L853 844H840L834.5 836.5Z M964 738H991L1051 840L1048 843H1032Z',
  chair:
    'M1108 735H1279L1243 861H1210L1242 740L1194 749L1153 889L1118.5 889L1159 744Z M1071 859L1075 853L1153 850L1214 850L1243 861L1325 874V887L1321 890L1200 875L1071 866Z M1010 898L1014 889L1120 882L1154 887L1255 904V918L1250 920L1121 913L1010 908Z',
  akari:
    'M273 737L276 739L247 776L247 799Q252 807 245 807Q239 807 243 799V775Z M281 738L284 740L266 771V796Q270 803 264 803Q258 803 262 796V770Z M312 738L316 738L337 781V810Q340 817 335 817Q329 817 333 810V781Z M324 737H329L353 768V796Q357 803 351 803Q345 803 349 796V769Z',
};
const startRow = Math.floor((733 * height) / H);
async function floorMask() {
  const rows = height - startRow;
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    width +
    '" height="' +
    rows +
    '" viewBox="0 ' +
    (startRow * H) / height +
    ' ' +
    W +
    ' ' +
    (rows * H) / height +
    '" preserveAspectRatio="none"><rect x="0" y="730" width="1584" height="270" fill="white"/>' +
    Object.values(occluders)
      .map((path) => '<path d="' + path + '"/>')
      .join('') +
    '</svg>';
  return sharp(Buffer.from(svg))
    .flatten()
    .greyscale()
    .blur(1.45)
    .raw()
    .toBuffer();
}
const mask = await floorMask();
const sq = (x) => x * x;
function pool(x, y, cx, cy, sx, sy) {
  return Math.exp(-sq((x - cx) / sx) - sq((y - cy) / sy));
}

// A satin finish scatters the bright window streaks towards the front
// of the room. The dark contact patches stay attached to the furniture.
function floor(x, y, alpha, night, light, scene, idx) {
  if (!alpha) return;
  const contact =
    0.31 * pool(x, y, 446, 875, 68, 6) +
    0.29 * pool(x, y, 528, 872, 36, 5) +
    0.42 * pool(x, y, 848, 844, 18, 3.4) +
    0.33 * pool(x, y, 1042, 843, 20, 4) +
    0.43 * pool(x, y - (x - 1010) * 0.05, 1131, 908, 147, 5.6) +
    0.39 * pool(x, y - (x - 1071) * 0.095, 1191, 866, 140, 5);
  const sheen = (night ? 0.22 : 0.19) * smooth((light - 52) / 160);
  const diffuse = wood(x, y * 1.8) * 0.43 * clamp(light / 94);
  for (let c = 0; c < 3; c++) {
    const v = scene[idx + c];
    const tone = (v * (1 - sheen) + diffuse) * (1 - contact);
    scene[idx + c] = clamp(Math.round(mix(v, tone, alpha)), 255);
  }
  if (!bare) wool(x, y, night, light, contact, scene, idx, alpha);
}
// Two layers of cut wool, projected through the same perspective as the floor.
// Y is measured down the picture. Sample farther down to raise a surface.
const bare = process.argv.includes('--bare');
const rear = 762,
  depth = 196,
  centre = 795,
  span = 1068,
  taper = 0.266;
const perspective = (y) => 1 + taper * ((y - rear) / depth);

function rugEdge(x, y) {
  return Math.min(
    span * 0.5 * perspective(y) - Math.abs(x - centre),
    y - rear,
    rear + depth - y,
  );
}

// Signed distance to the eight hand-cut shapes in image pixels. Correct
// for foreshortening so the pile is equally soft along sides and ends.
function stone(x, y) {
  const scale = perspective(y);
  const u = (x - centre) / (span * scale) + 0.5;
  const v = ((y - rear) * (1 + taper)) / (depth * scale);
  const col = clamp(Math.floor(4 * u), 3),
    row = clamp(Math.floor(v * 2));
  const s = col + row * 4;
  const U = (u * 4 - col - 0.5) * 2.006,
    V = (v * 2 - row - 0.5) * 2.046;
  const a = Math.atan2(V, U);
  const radius =
    0.939 +
    0.019 * Math.sin(3 * a + s * 3) +
    0.014 * Math.cos(a * 5 + s) +
    0.009 * Math.sin(a * 9 + s * 4) +
    0.012 * noise(u * 50, v * 28);
  const dx = (U * 8.024) / (span * scale);
  const dy =
    (V * 4.092 * (1 + taper)) / (depth * scale * scale) -
    (dx * (x - centre) * taper) / (depth * scale);
  return (
    (radius - Math.sqrt(U * U + V * V)) /
    Math.max(0.006, Math.sqrt(dx * dx + dy * dy))
  );
}

// Clusters of fibres lean together in the nap. Shade the slope towards
// the window, then pick out individual threads on the crests and sides.
function yarn(x, y, fine) {
  return (
    noise(x * 0.43, y * 0.72) + 0.53 * noise(x * 0.91, y * 1.14) + fine * 0.38
  );
}

function wool(x, y, night, light, contact, scene, idx, alpha) {
  if (y < rear - 12 || y > rear + depth + 22) return;
  const border = rugEdge(x, y);
  if (border < -22) return;

  const scale = perspective(y);
  const X = (x - centre) / scale,
    Y = (y - rear) / scale;
  const nap = noise(X / 24, Y / 8),
    wave = noise(X / 8, Y / 3.2);
  const a = X + nap * 3.8 + wave * 0.75,
    b = Y + wave * 0.86;
  const strands = noise(a * 2.12, b * 0.86);
  const fibres = yarn(a, b, strands);
  const slope = fibres - yarn(a - 0.62, b - 0.29, 0);
  const loose = noise(x * 1.98 + nap, y * 0.54);
  const edge = border + (fibres * 0.85 + strands * 0.65 + nap * 0.64);
  const face = smooth(0.5 + edge * 0.83);
  const backing = rugEdge(x, y - 4.35 * scale) + loose * 0.88 + wave * 0.71;
  const coverage = Math.max(face, smooth(0.5 + backing * 0.94));
  const below = 1 - 0.32 * smooth((rugEdge(x - 3, y - 6 * scale) + 8) / 11);
  const lift = (4.75 + 1.65 * nap + 0.92 * wave + loose * 0.84) * scale;
  const wiggle = 1.12 * strands + 0.86 * fibres + 0.72 * wave + 0.38 * loose;
  const root = stone(x, y) + wiggle;
  const tip = stone(x + 0.66 * nap, y + lift) + wiggle;
  const ink = smooth(0.5 + Math.max(root, tip) * 0.78);
  const top = smooth((tip + lift * 0.84 + loose * 3.2) / (lift + 4.5));
  const underTufts =
    1 - 0.24 * smooth((stone(x - 2.15 * scale, y - 1.25 * scale) + 4.7) / 6.4);
  const glint =
    0.115 * Math.exp(-sq((tip - 2.2) / 3.2)) * smooth((tip - root + 1) / 5);
  const relief = mix(
    underTufts * mix(0.78 + loose * 0.24, 1, smooth(0.55 + edge * 0.21)),
    mix(0.68 + loose * 0.32, 1, top) + glint,
    ink,
  );

  // Use the actual window light on the floor for the shafts across the wool.
  const sun = smooth((light - 68) / 135) * (1 - 0.97 * smooth((x - 809) / 165));
  // Anisotropic contact under the two flat chair runners and the cabinet.
  const frontY = y - 908 - (x - 1010) * 0.049;
  const rearY = y - 866 - (x - 1071) * 0.095;
  const castShadow =
    0.68 * pool(x, frontY, 1133, 2, 153, 4) +
    0.36 * pool(x, frontY, 1163, 7, 171, 11) +
    0.56 * pool(x, rearY, 1201, 2, 162, 5) +
    0.52 * pool(x, y, 474, 876, 89, 7) +
    0.3 * pool(x, y, 493, 885, 116, 15) +
    0.58 * pool(x, y, 247, 807, 9, 2.5) +
    0.56 * pool(x, y, 265, 803, 9, 2.5) +
    0.53 * pool(x, y, 337, 817, 9, 2.5) +
    0.53 * pool(x, y, 352, 803, 9, 2.5);
  const shade =
    1 -
    0.66 * pool(x, y, 458, 830, 137, 55) -
    0.32 * pool(x, y, 1176, 846, 172, 58) -
    0.19 * pool(x, y, 802, 784, 380, 47);
  const ao = clamp(
    shade *
      (1 - 0.89 * castShadow) *
      (1 - contact * 0.79) *
      (1 -
        0.34 * pool(x, y, 871, 845, 62, 8) -
        0.24 * pool(x, y, 1061, 844, 62, 7) -
        0.18 * pool(x, y, 1173, 915, 151, 14)),
  );
  // Shorter, tighter loops on the undyed ground. Long blue fibres
  // catch light in small bunches and leave soft hollows between them.
  const brushed = noise(X / 53, Y / 3.4);
  const texture =
    fibres * 18 +
    slope * 20 +
    strands * 9 +
    wave * 8 +
    nap * 11 +
    brushed * 12 +
    noise(X / 19, Y / 1.55) * 8;
  const base = night ? [76, 69, 68] : [192, 157, 119];
  const pigment = night ? [20, 28, 51] : [22, 46, 90];
  for (let c = 0; c < 3; c++) {
    let color = mix(base[c], pigment[c], ink);
    if (night)
      color +=
        pool(x, y, 865, 811, 242, 122) * [42, 26, 10][c] * (1 - 0.72 * ink) +
        pool(x, y, 280, 832, 221, 121) * [8, 20, 56][c];
    else color += sun * mix([93, 84, 75][c], [47, 58, 75][c], ink);
    const yarnLight =
      texture * (night ? 0.45 : 1) * mix(0.8, 0.63 + sun * 0.29, ink);
    color = (color + yarnLight) * ao * relief;
    const v = scene[idx + c];
    scene[idx + c] = clamp(
      Math.round(mix(v, mix(v * below, color, Math.max(coverage, ink)), alpha)),
      255,
    );
  }
}

// Clear the old jar and its reflection from both exposures. Sample along
// the rails of the window so the grain and the light on the sill continue.
function windowGlass(map) {
  for (let y = 503; y < 576; y++) {
    const left = 114,
      right = 167;
    for (let x = left; x <= right; x++) {
      const i = (x + W * y) * 3;
      const amount =
        smooth((y - 503) / 5) *
        smooth((576 - y) / 5) *
        smooth(Math.min(x - left, right - x) / 7);
      const u = (x - left) / (right - left);
      const reach = y < 525 ? 32 : 10;
      for (let c = 0; c < 3; c++) {
        const l = (W * y + left - Math.round(reach * u)) * 3 + c;
        const r = (W * y + right + Math.round(reach * (1 - u))) * 3 + c;
        const background = mix(map[l], map[r], smooth(u));
        map[i + c] = Math.round(mix(map[i + c], background, amount));
      }
    }
  }
}

const honey = { left: 1186, top: 526, width: 24, height: 33 };

// The window casts a short shadow to the right of the jar. A thin amber
// reflection follows the base on the polished slab.
function honeyShadow(x, y, night, scene, idx) {
  const u = x - (honey.left + honey.width / 2);
  const v = y - (honey.top + honey.height - 1);
  const shade =
    0.73 * pool(u, v, 0, 0.25, 13, 2.4) +
    0.34 * pool(u, v, night ? 6 : 11, 0.9, 16, 5);
  const glow = (night ? 0.32 : 1) * pool(u, v, 0, 5, 10, 7);
  for (let c = 0; c < 3; c++) {
    const value = scene[idx + c] * (1 - shade) + [40, 16, 0][c] * glow;
    scene[idx + c] = clamp(Math.round(value), 255);
  }
}

// Use the actual jar in the Beekeeping close-up as the small room prop.
// Its outline is in the coordinates of the full gallery image.
async function honeyJar(night) {
  const outline =
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="230" height="322" viewBox="290 443 230 322">
    <path d="M303 454 Q303 445 405 445 Q506 445 506 454 V482 L497 486
    L493 513 Q518 516 518 525 V741 Q518 749 478 760 Q405 764 334 760
    Q293 749 293 741 V525 Q293 517 316 513 L312 486 L303 483 Z"/></svg>`);
  const jar = await sharp('public/honey.webp')
    .extract({ left: 290, top: 443, width: 230, height: 322 })
    .composite([{ input: outline, blend: 'dest-in' }])
    .png()
    .toBuffer();
  const glass = sharp(jar).resize(
    Math.round((honey.width * width) / W),
    Math.round((honey.height * height) / H),
    { fit: 'fill' },
  );
  if (night) glass.linear([0.68, 0.59, 0.65, 1], [1, 1, 5, 0]);
  return {
    input: await glass.blur(0.86).png().toBuffer(),
    left: Math.round((honey.left * width) / W),
    top: Math.round((honey.top * height) / H),
  };
}

const bed = { left: 12, top: 665, width: 290, height: 121 };
// Blend contact directly into both the walnut and the tufted rug.
function bedShadow(x, y) {
  const u = ((x - bed.left) / bed.width - 0.5) * 2,
    v = (y - bed.top) / bed.height;
  if (Math.abs(u) > 1.8 || v < -0.25 || v > 1.5) return 1;
  const seam = 0.975 - 0.083 * sq(u) - 0.19 * u ** 8;
  const shade =
    0.48 * pool(u, v, 0.09, 0.88, 1.02, 0.245) +
    0.36 * pool(u, v, 0, 0.84, 0.88, 0.155);
  const contact =
    0.62 *
    Math.exp(-sq((v - seam) / 0.052)) *
    smooth((1.04 - Math.abs(u)) / 0.13);
  const wall =
    0.31 * pool(u, v, 0.06, 0.43, 0.92, 0.36) * (1 - smooth((y - 737) / 9));
  return (1 - shade) * (1 - contact) * (1 - wall);
}

async function ziggy(night) {
  const w = Math.round((bed.width * width) / W),
    h = Math.round((bed.height * height) / H);
  const sprite = sharp('artwork/ziggy.webp').resize(w, h, { fit: 'fill' });
  // Backlight turns cool in the same direction as the moonlit window.
  if (night) sprite.linear([0.39, 0.52, 0.86, 1], [4, 5, 9, 0]);
  else sprite.linear([1.13, 1.01, 0.89, 1], [1, 0, 0, 0]);
  // The bed is against the back wall. Keep the shade, its fittings and
  // both pairs of wire legs in front, using the same registration as the floor.
  const foreground =
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"
    viewBox="${bed.left} ${bed.top} ${bed.width} ${bed.height}" preserveAspectRatio="none">
    <path d="M258 656L259 691L259 728L255 731L289 739L345 735L340 654Z"/>
    <path d="M273 734L285 736L282 745L270 742Z M299 737L299 741L309 742L314 737Z"/>
    <path d="${occluders.akari}"/>
  </svg>`);
  const mask = await sharp(foreground).blur(1.12).png().toBuffer();
  const input = await sprite
    .composite([{ input: mask, blend: 'dest-out' }])
    .png()
    .toBuffer();
  return {
    input,
    left: Math.round((bed.left * width) / W),
    top: Math.round((bed.top * height) / H),
  };
}

async function render(name) {
  const night = name === 'evening';
  const { data: map, info } = await sharp('artwork/' + name + '.png')
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  if (info.width !== W || info.height !== H || info.channels !== 3)
    throw Error('Incompatible room projection');
  windowGlass(map);
  const scene = Buffer.alloc(width * height * 3);
  const stride = W * 3;
  for (let j = 0; j < height; j++) {
    const y = ((j + 0.5) * H) / height;
    for (let i = 0; i < width; i++) {
      const x = ((i + 0.5) * W) / width;
      // Vertical drift in the original moonlit view increases towards the floor.
      const u = Math.max(1, Math.min(W - 2.01, x - 0.5));
      const v = Math.max(
        1,
        Math.min(H - 2.01, y * (night ? 1.00185 : 1) - 0.5),
      );
      const a = Math.floor(u),
        b = Math.floor(v),
        tx = u - a,
        ty = v - b;
      const idx = (a + b * W) * 3,
        dest = (i + j * width) * 3;
      const r = sample(map, idx, tx, ty),
        g = sample(map, idx + 1, tx, ty),
        blue = sample(map, idx + 2, tx, ty);
      const light = 0.27 * r + 0.59 * g + 0.14 * blue;
      // Pull focus towards the desk. Suppress quantisation noise on flat
      // plaster, and leave the exterior landscape a little softer.
      const focal =
        x > 73 && x < 200 && y < 525
          ? 0.07
          : y < 285
            ? 0.19
            : y < 740
              ? 0.42
              : 0.2;
      let neighbourhood = 0;
      for (let k = 0; k < 3; k++) {
        const p = idx + k;
        const avg =
          (row(map, p - stride, tx) * (1 - ty) +
            row(map, p + 2 * stride, tx) * ty +
            mix(row(map, p - 3, tx), row(map, p - 3 + stride, tx), ty) +
            mix(row(map, p + 3, tx), row(map, p + 3 + stride, tx), ty)) /
          3;
        neighbourhood += avg * [0.27, 0.59, 0.14][k];
      }
      const contrast = light - neighbourhood;
      const accent =
        focal *
        clamp((Math.abs(contrast) - 1.5) / 5) *
        Math.tanh(contrast / 25) *
        25;
      const value =
        accent +
        materials(x, y) *
          clamp(light / 82) *
          (0.95 - 0.3 * smooth((light - 195) / 58));
      scene[dest] = clamp(Math.round(r + value), 255);
      scene[dest + 1] = clamp(Math.round(g + value * 0.89), 255);
      scene[dest + 2] = clamp(Math.round(blue + value * 0.67), 255);
      if (
        Math.abs(y - honey.top - honey.height) < 17 &&
        Math.abs(x - honey.left) < 54
      )
        honeyShadow(x, y, night, scene, dest);
      if (y >= 743) {
        floor(
          x,
          y,
          (mask[(j - startRow) * width + i] / 255) * smooth((y - 743) / 5),
          night,
          light,
          scene,
          dest,
        );
      }
      if (x < bed.left + bed.width * 1.4 && y > bed.top - bed.height * 0.25) {
        const shade = bedShadow(x, y);
        for (let c = 0; c < 3; c++)
          scene[dest + c] = Math.round(scene[dest + c] * shade);
      }
    }
  }
  const room = await sharp(scene, { raw })
    .composite([await honeyJar(night), await ziggy(night)])
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const frame = sharp(room.data, { raw: room.info });
  for (const [size, suffix, quality] of [
    [3840, '-hd', 91],
    [1584, '', 91],
  ]) {
    const { size: bytes } = await frame
      .clone()
      .resize(size)
      .webp({ quality, effort: 5, smartSubsample: true })
      .toFile('public/' + name + suffix + '.webp');
    console.log(name, size, bytes);
  }
}
for (const name of ['desk', 'evening']) await render(name);
