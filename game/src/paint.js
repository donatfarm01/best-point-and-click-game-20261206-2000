// Painting: every scene is drawn on one canvas with plain shapes — no image
// files are shipped. The bakery and the moon garden are painted fresh each
// frame so fire, fireflies and the cat's tail can move.
import { mulberry32 } from "./random.js";

const W = 1280;
const H = 720;

const rng = mulberry32(20261207);
const stars = Array.from({ length: 90 }, () => ({
  x: rng() * W,
  y: rng() * 300,
  r: 0.6 + rng() * 1.6,
  tw: rng() * 6.28,
}));
const dust = Array.from({ length: 26 }, () => ({
  x: 120 + rng() * 1000,
  y: 120 + rng() * 420,
  r: 1 + rng() * 2,
  ph: rng() * 6.28,
  sp: 0.2 + rng() * 0.5,
}));
const flies = Array.from({ length: 16 }, () => ({
  x: 240 + rng() * 700,
  y: 150 + rng() * 320,
  r: 2 + rng() * 2.5,
  ph: rng() * 6.28,
  sp: 0.4 + rng() * 0.8,
}));

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function star4(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
}

function drawStars(ctx, t, clip) {
  ctx.save();
  if (clip) clip();
  for (const s of stars) {
    const a = 0.45 + 0.45 * Math.sin(t * 0.001 + s.tw);
    ctx.globalAlpha = a;
    ctx.fillStyle = "#e8f1ff";
    star4(ctx, s.x, s.y, s.r * 2.2);
    ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

// ---- Mira, the young baker -----------------------------------------------
export function drawMira(ctx, x, feetY, s) {
  ctx.save();
  ctx.translate(x, feetY);
  ctx.scale(s, s);
  // shadow
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ellipse(ctx, 0, 0, 42, 9);
  ctx.fill();
  // dress
  ctx.fillStyle = "#2e8b8b";
  ctx.beginPath();
  ctx.moveTo(-24, -118);
  ctx.lineTo(24, -118);
  ctx.lineTo(44, -6);
  ctx.lineTo(-44, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#256f6f";
  ctx.fillRect(-44, -14, 88, 8);
  // apron
  ctx.fillStyle = "#f6ead0";
  rr(ctx, -20, -112, 40, 78, 8);
  ctx.fill();
  ctx.fillStyle = "#e3d3ac";
  ctx.fillRect(-20, -44, 40, 6);
  // arms
  ctx.strokeStyle = "#f2c9a0";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-22, -106);
  ctx.lineTo(-34, -52);
  ctx.moveTo(22, -106);
  ctx.lineTo(36, -58);
  ctx.stroke();
  // head
  ctx.fillStyle = "#f2c9a0";
  circle(ctx, 0, -142, 25);
  ctx.fill();
  // hair: bun + cap
  ctx.fillStyle = "#4a2f22";
  circle(ctx, 0, -164, 13);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -142, 25, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-25, -142);
  ctx.quadraticCurveTo(-30, -118, -20, -112);
  ctx.lineTo(-25, -142);
  ctx.moveTo(25, -142);
  ctx.quadraticCurveTo(30, -118, 20, -112);
  ctx.lineTo(25, -142);
  ctx.fill();
  // face
  ctx.fillStyle = "#2b2118";
  circle(ctx, -9, -144, 2.6);
  ctx.fill();
  circle(ctx, 9, -144, 2.6);
  ctx.fill();
  ctx.strokeStyle = "#b06a4a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -134, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = "rgba(255,150,130,0.5)";
  circle(ctx, -16, -134, 4);
  ctx.fill();
  circle(ctx, 16, -134, 4);
  ctx.fill();
  // shoes
  ctx.fillStyle = "#5a3a22";
  ellipse(ctx, -18, -3, 13, 6);
  ctx.fill();
  ellipse(ctx, 18, -3, 13, 6);
  ctx.fill();
  ctx.restore();
}

// ---- Biscuit the cat -------------------------------------------------------
function drawCat(ctx, x, y, s, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ellipse(ctx, 0, 26, 62, 10);
  ctx.fill();
  // tail, swaying
  const wag = Math.sin(t * 0.0022) * 8;
  ctx.strokeStyle = "#e8954a";
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-52, 14);
  ctx.quadraticCurveTo(-84, 6, -76, -22 + wag);
  ctx.stroke();
  ctx.strokeStyle = "#c97a2e";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-70, -8);
  ctx.lineTo(-78, -6);
  ctx.moveTo(-62, 2);
  ctx.lineTo(-72, 4);
  ctx.stroke();
  // curled body
  ctx.fillStyle = "#e8954a";
  ellipse(ctx, 0, 8, 58, 26);
  ctx.fill();
  ctx.strokeStyle = "#c97a2e";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-18, 6, 20, 0.3, 2.4);
  ctx.arc(14, 8, 18, 0.6, 2.8);
  ctx.stroke();
  // head
  ctx.fillStyle = "#e8954a";
  circle(ctx, 48, -12, 24);
  ctx.fill();
  // ears
  ctx.beginPath();
  ctx.moveTo(34, -28);
  ctx.lineTo(38, -48);
  ctx.lineTo(50, -32);
  ctx.closePath();
  ctx.moveTo(56, -32);
  ctx.lineTo(62, -48);
  ctx.lineTo(68, -28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f7c9a0";
  ctx.beginPath();
  ctx.moveTo(39, -31);
  ctx.lineTo(41, -42);
  ctx.lineTo(47, -33);
  ctx.closePath();
  ctx.moveTo(59, -33);
  ctx.lineTo(61, -42);
  ctx.lineTo(65, -31);
  ctx.closePath();
  ctx.fill();
  // sleeping face
  ctx.strokeStyle = "#7a4a1e";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(42, -12, 5, Math.PI * 1.1, Math.PI * 1.9);
  ctx.arc(58, -12, 5, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.fillStyle = "#d97a7a";
  ctx.beginPath();
  ctx.moveTo(47, -4);
  ctx.lineTo(53, -4);
  ctx.lineTo(50, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ---- The bakery ------------------------------------------------------------
function drawBakery(ctx, state, t) {
  // wall + floor
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, "#46365f");
  wall.addColorStop(1, "#2e2340");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 560);
  ctx.fillStyle = "#5d4128";
  ctx.fillRect(0, 560, W, 160);
  ctx.strokeStyle = "rgba(0,0,0,0.25)";
  ctx.lineWidth = 3;
  for (let y = 592; y < H; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  // rug
  ctx.fillStyle = "#8a4a5a";
  ellipse(ctx, 400, 648, 190, 34);
  ctx.fill();
  ctx.strokeStyle = "#d9a05a";
  ctx.lineWidth = 4;
  ellipse(ctx, 400, 648, 160, 26);
  ctx.stroke();

  // moon window
  ctx.save();
  ctx.fillStyle = "#1a2447";
  ctx.beginPath();
  ctx.moveTo(470, 272);
  ctx.lineTo(470, 150);
  ctx.quadraticCurveTo(585, 60, 700, 150);
  ctx.lineTo(700, 272);
  ctx.closePath();
  ctx.fill();
  ctx.clip();
  drawStars(ctx, t, null);
  ctx.fillStyle = "#f4ead0";
  circle(ctx, 640, 140, 34);
  ctx.fill();
  ctx.fillStyle = "#e0d0a8";
  circle(ctx, 628, 132, 7);
  ctx.fill();
  circle(ctx, 652, 152, 5);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "#7a5a34";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(470, 272);
  ctx.lineTo(470, 150);
  ctx.quadraticCurveTo(585, 60, 700, 150);
  ctx.lineTo(700, 272);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(585, 86);
  ctx.lineTo(585, 272);
  ctx.moveTo(470, 180);
  ctx.lineTo(700, 180);
  ctx.stroke();

  // garden door (left)
  ctx.fillStyle = "#6b4423";
  rr(ctx, 62, 196, 112, 304, 46);
  ctx.fill();
  ctx.strokeStyle = "#4a2c14";
  ctx.lineWidth = 4;
  rr(ctx, 62, 196, 112, 304, 46);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(118, 220);
  ctx.lineTo(118, 480);
  ctx.stroke();
  ctx.fillStyle = "#e8c96a";
  circle(ctx, 152, 352, 8);
  ctx.fill();
  // moonlight spilling under the door
  ctx.fillStyle = "rgba(190,210,255,0.16)";
  ctx.beginPath();
  ctx.moveTo(174, 500);
  ctx.lineTo(300, 500);
  ctx.lineTo(260, 560);
  ctx.lineTo(174, 560);
  ctx.closePath();
  ctx.fill();

  // spice shelf
  ctx.fillStyle = "#7a5230";
  ctx.fillRect(946, 168, 224, 12);
  ctx.fillRect(946, 226, 224, 12);
  const jars = ["#c96a5a", "#7ab06a", "#d9a05a", "#8a6ab0", "#5a9ab0"];
  jars.forEach((c, i) => {
    const jx = 958 + i * 44;
    ctx.fillStyle = c;
    rr(ctx, jx, 128, 32, 40, 8);
    ctx.fill();
    ctx.fillStyle = "#e8dcc0";
    ctx.fillRect(jx + 4, 122, 24, 8);
    ctx.fillStyle = c;
    rr(ctx, jx + 2, 192, 28, 34, 7);
    ctx.fill();
  });

  // brick oven (right)
  ctx.fillStyle = "#8a4a32";
  rr(ctx, 892, 296, 268, 264, 26);
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.3)";
  ctx.lineWidth = 3;
  for (let y = 330; y < 540; y += 34) {
    ctx.beginPath();
    ctx.moveTo(900, y);
    ctx.lineTo(1152, y);
    ctx.stroke();
  }
  for (let x = 930; x < 1150; x += 52) {
    ctx.beginPath();
    ctx.moveTo(x, 300);
    ctx.lineTo(x, 556);
    ctx.stroke();
  }
  // oven mouth + fire
  const flick = 0.85 + 0.15 * Math.sin(t * 0.011) + 0.06 * Math.sin(t * 0.031);
  ctx.fillStyle = "#1c0f0a";
  ctx.beginPath();
  ctx.moveTo(940, 520);
  ctx.lineTo(940, 420);
  ctx.quadraticCurveTo(1025, 350, 1110, 420);
  ctx.lineTo(1110, 520);
  ctx.closePath();
  ctx.fill();
  const fire = ctx.createRadialGradient(1025, 500, 8, 1025, 500, 95 * flick);
  fire.addColorStop(0, "rgba(255,214,110,0.95)");
  fire.addColorStop(0.5, "rgba(255,130,40,0.75)");
  fire.addColorStop(1, "rgba(255,80,20,0)");
  ctx.fillStyle = fire;
  ctx.beginPath();
  ctx.moveTo(950, 520);
  ctx.lineTo(950, 440);
  ctx.quadraticCurveTo(1025, 380, 1100, 440);
  ctx.lineTo(1100, 520);
  ctx.closePath();
  ctx.fill();
  // chimney
  ctx.fillStyle = "#6e3a26";
  ctx.fillRect(1000, 240, 50, 60);

  // table + bowl + book
  ctx.fillStyle = "#7a5230";
  ctx.fillRect(480, 452, 340, 18);
  ctx.fillRect(500, 470, 16, 110);
  ctx.fillRect(784, 470, 16, 110);
  // bowl
  ctx.fillStyle = "#4a6a8a";
  ctx.beginPath();
  ctx.ellipse(632, 436, 84, 26, 0, 0, Math.PI);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(632, 436, 84, 26, 0, 0, Math.PI);
  ctx.fillStyle = state.flags.flourInBowl ? "#f3e9d2" : "#2c3a4a";
  ctx.fill();
  if (state.flags.petalInBowl) {
    const glow = ctx.createRadialGradient(632, 428, 4, 632, 428, 60);
    glow.addColorStop(0, "rgba(255,240,170,0.9)");
    glow.addColorStop(1, "rgba(255,240,170,0)");
    ctx.fillStyle = glow;
    circle(ctx, 632, 428, 60);
    ctx.fill();
    ctx.fillStyle = "#fff7d6";
    star4(ctx, 610, 424, 7);
    ctx.fill();
    star4(ctx, 652, 420, 5);
    ctx.fill();
  }
  ctx.strokeStyle = "#2c3a4a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(632, 436, 84, 26, 0, 0, Math.PI);
  ctx.stroke();
  // recipe book
  ctx.fillStyle = "#f6ead0";
  ctx.beginPath();
  ctx.moveTo(754, 372);
  ctx.quadraticCurveTo(720, 360, 706, 380);
  ctx.lineTo(706, 428);
  ctx.quadraticCurveTo(730, 416, 754, 428);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(754, 372);
  ctx.quadraticCurveTo(788, 360, 802, 380);
  ctx.lineTo(802, 428);
  ctx.quadraticCurveTo(778, 416, 754, 428);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#8a7a5a";
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(714, 388 + i * 10);
    ctx.lineTo(746, 388 + i * 10);
    ctx.moveTo(762, 388 + i * 10);
    ctx.lineTo(794, 388 + i * 10);
    ctx.stroke();
  }
  // flour sack
  ctx.fillStyle = "#e8dcc0";
  ctx.beginPath();
  ctx.moveTo(128, 620);
  ctx.lineTo(118, 520);
  ctx.quadraticCurveTo(183, 478, 248, 520);
  ctx.lineTo(238, 620);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#b89b62";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(150, 496);
  ctx.quadraticCurveTo(183, 478, 216, 496);
  ctx.stroke();
  ctx.fillStyle = "#8a6a3a";
  ctx.font = "bold 22px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("FLOUR", 183, 566);

  // hanging lanterns
  for (const lx of [320, 1010]) {
    ctx.strokeStyle = "#3a2a1a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx, 64);
    ctx.stroke();
    const lg = ctx.createRadialGradient(lx, 92, 4, lx, 92, 70);
    lg.addColorStop(0, "rgba(255,190,90,0.5)");
    lg.addColorStop(1, "rgba(255,190,90,0)");
    ctx.fillStyle = lg;
    circle(ctx, lx, 92, 70);
    ctx.fill();
    ctx.fillStyle = "#ffb347";
    rr(ctx, lx - 16, 68, 32, 44, 8);
    ctx.fill();
    ctx.fillStyle = "#7a4a1a";
    ctx.fillRect(lx - 20, 62, 40, 8);
    ctx.fillRect(lx - 20, 110, 40, 8);
  }

  // dust motes
  for (const d of dust) {
    const yy = d.y + Math.sin(t * 0.0004 * d.sp + d.ph) * 14;
    ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 0.001 + d.ph);
    ctx.fillStyle = "#ffe9b0";
    circle(ctx, d.x, yy, d.r);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Mira + cat
  drawMira(ctx, 430, 600, 1);
  drawCat(ctx, 380, 610, 1, t);
}

// ---- The moon garden -------------------------------------------------------
function drawGarden(ctx, state, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#0b1030");
  sky.addColorStop(0.6, "#1b2a55");
  sky.addColorStop(1, "#2c4a6a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  drawStars(ctx, t, null);
  // big moon
  ctx.fillStyle = "#f4ead0";
  circle(ctx, 1080, 130, 62);
  ctx.fill();
  ctx.fillStyle = "#e0d0a8";
  circle(ctx, 1060, 112, 12);
  ctx.fill();
  circle(ctx, 1100, 150, 9);
  ctx.fill();
  circle(ctx, 1072, 152, 6);
  ctx.fill();
  const halo = ctx.createRadialGradient(1080, 130, 60, 1080, 130, 190);
  halo.addColorStop(0, "rgba(244,234,208,0.25)");
  halo.addColorStop(1, "rgba(244,234,208,0)");
  ctx.fillStyle = halo;
  circle(ctx, 1080, 130, 190);
  ctx.fill();
  // hills
  ctx.fillStyle = "#1d3a24";
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(320, 400, 640, 470);
  ctx.quadraticCurveTo(960, 540, 1280, 460);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#24492c";
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(400, 500, 800, 560);
  ctx.quadraticCurveTo(1080, 610, 1280, 560);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  // stone path
  ctx.fillStyle = "#8a8a7a";
  const pathStones = [[150, 560], [230, 585], [320, 600], [420, 610], [520, 618], [620, 622]];
  for (const [sx, sy] of pathStones) {
    ellipse(ctx, sx, sy, 34, 12);
    ctx.fill();
  }
  // house wall + back door (left edge)
  ctx.fillStyle = "#3a2a4a";
  ctx.fillRect(0, 120, 174, 440);
  ctx.fillStyle = "#6b4423";
  rr(ctx, 62, 210, 112, 290, 40);
  ctx.fill();
  ctx.strokeStyle = "#4a2c14";
  ctx.lineWidth = 4;
  rr(ctx, 62, 210, 112, 290, 40);
  ctx.stroke();
  ctx.fillStyle = "#e8c96a";
  circle(ctx, 152, 356, 8);
  ctx.fill();
  ctx.fillStyle = "#ffb347";
  circle(ctx, 118, 190, 10);
  ctx.fill();
  // moonflowers
  for (let i = 0; i < 5; i++) {
    const fx = 600 + i * 26;
    const fy = 560 - (i % 2) * 14;
    ctx.strokeStyle = "#3a6a3a";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(fx, fy + 30);
    ctx.lineTo(fx, fy - 8);
    ctx.stroke();
    const glow = ctx.createRadialGradient(fx, fy - 16, 2, fx, fy - 16, 34);
    glow.addColorStop(0, "rgba(255,246,200,0.85)");
    glow.addColorStop(1, "rgba(255,246,200,0)");
    ctx.fillStyle = glow;
    circle(ctx, fx, fy - 16, 34);
    ctx.fill();
    ctx.fillStyle = "#fdf6d8";
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
      ellipse(ctx, fx + Math.cos(a) * 11, fy - 16 + Math.sin(a) * 11, 9, 6);
      ctx.fill();
    }
    ctx.fillStyle = "#ffd94d";
    circle(ctx, fx, fy - 16, 5);
    ctx.fill();
  }
  // old well
  ctx.fillStyle = "#7a7a72";
  rr(ctx, 940, 440, 160, 120, 10);
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.3)";
  ctx.lineWidth = 3;
  for (let y = 470; y < 550; y += 26) {
    ctx.beginPath();
    ctx.moveTo(940, y);
    ctx.lineTo(1100, y);
    ctx.stroke();
  }
  ctx.fillStyle = "#2c2c3a";
  ellipse(ctx, 1020, 444, 80, 16);
  ctx.fill();
  ctx.fillStyle = "#8a4a32";
  ctx.beginPath();
  ctx.moveTo(920, 392);
  ctx.lineTo(1020, 340);
  ctx.lineTo(1120, 392);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#5a3a22";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(950, 392);
  ctx.lineTo(950, 444);
  ctx.moveTo(1090, 392);
  ctx.lineTo(1090, 444);
  ctx.stroke();
  // fence + owl
  ctx.fillStyle = "#4a3423";
  for (let fx = 820; fx <= 1240; fx += 70) ctx.fillRect(fx, 400, 12, 90);
  ctx.fillRect(800, 420, 460, 10);
  ctx.fillRect(800, 460, 460, 10);
  ctx.fillStyle = "#2c2c44";
  ellipse(ctx, 1096, 150, 34, 46);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1070, 112);
  ctx.lineTo(1078, 92);
  ctx.lineTo(1088, 110);
  ctx.closePath();
  ctx.moveTo(1106, 110);
  ctx.lineTo(1116, 92);
  ctx.lineTo(1122, 112);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  circle(ctx, 1084, 140, 11);
  ctx.fill();
  circle(ctx, 1108, 140, 11);
  ctx.fill();
  ctx.fillStyle = "#1a1a2a";
  circle(ctx, 1085, 141, 5);
  ctx.fill();
  circle(ctx, 1109, 141, 5);
  ctx.fill();
  ctx.fillStyle = "#e8a94d";
  ctx.beginPath();
  ctx.moveTo(1092, 152);
  ctx.lineTo(1100, 152);
  ctx.lineTo(1096, 160);
  ctx.closePath();
  ctx.fill();
  // fireflies
  for (const f of flies) {
    const fx = f.x + Math.sin(t * 0.0006 * f.sp + f.ph) * 26;
    const fy = f.y + Math.cos(t * 0.0008 * f.sp + f.ph) * 18;
    const a = 0.35 + 0.55 * Math.abs(Math.sin(t * 0.002 + f.ph));
    const g = ctx.createRadialGradient(fx, fy, 1, fx, fy, 12);
    g.addColorStop(0, `rgba(190,255,120,${a})`);
    g.addColorStop(1, "rgba(190,255,120,0)");
    ctx.fillStyle = g;
    circle(ctx, fx, fy, 12);
    ctx.fill();
    ctx.fillStyle = `rgba(230,255,160,${a})`;
    circle(ctx, fx, fy, f.r);
    ctx.fill();
  }
  drawMira(ctx, 430, 600, 1);
}

// ---- Frame -----------------------------------------------------------------
export function drawScene(ctx, state, t) {
  ctx.clearRect(0, 0, W, H);
  if (state.scene === "garden") drawGarden(ctx, state, t);
  else drawBakery(ctx, state, t);

  // hovered hotspot: a golden outline that says "this answers back"
  if (state.hover && state.started && !state.won) {
    const h = state.hover;
    ctx.save();
    ctx.strokeStyle = "rgba(255,214,110,0.95)";
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 8]);
    ctx.lineDashOffset = -t * 0.02;
    rr(ctx, h.x - 6, h.y - 6, h.w + 12, h.h + 12, 16);
    ctx.stroke();
    ctx.restore();
  }
}
