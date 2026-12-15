/**
 * Motor do "Segura a cuia": regras em `step`, desenho em `draw`. Não sabe nada
 * de React; a tela acompanha pelos callbacks.
 */
export type Phase = 'start' | 'playing' | 'over';
type ItemKind = 'camarao' | 'jambu' | 'trofeu' | 'brownie';

interface Item {
  kind: ItemKind;
  x: number;
  /** x na tela, já com o balanço do brownie. */
  sx: number;
  y: number;
  speed: number;
  angle: number;
  spin: number;
  phase: number;
}
interface Drop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  color: string;
}
export interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  size: number;
  life: number;
  joke: boolean;
}
interface Inside {
  kind: ItemKind;
  x: number;
  y: number;
  angle: number;
}

interface Hooks {
  onScore: (score: number) => void;
  onLives: (lives: number) => void;
  onOver: (reason: string, score: number) => void;
}

export const LIVES = 3;
const MAX_BROWNIES = 3;
const FIELD_W = 560;
/** Distância da boca da cuia até o pé da tela. */
const RIM = 112;
const REACH = 64;
const BROWNIE_S = 5.5;
const BROWNIE_JOKES = ['O brownie bateu', 'Outro brownie?!', 'Ambulância!'];
const POINTS: Record<ItemKind, number> = { camarao: 2, jambu: 1, trofeu: 5, brownie: 0 };
const COLORS: Record<ItemKind, string> = { camarao: '#F08A6B', jambu: '#7DB247', trofeu: '#F1DFA6', brownie: '#8A5634' };
const STAR = [[12, 2.5], [14.9, 8.5], [21.5, 9.4], [16.7, 14], [17.9, 20.5], [12, 17.4], [6.1, 20.5], [7.3, 14], [2.5, 9.4], [9.1, 8.5]];

export function verdict(score: number): string {
  if (score < 8) return 'Derrubou mais do que serviu.';
  if (score < 25) return 'Dá pra servir a família.';
  if (score < 50) return 'Já tem fila na barraca.';
  if (score < 90) return 'Tacacá de respeito.';
  return 'Isso aqui merecia categoria própria.';
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export class CuiaGame {
  phase: Phase = 'start';
  score = 0;
  lives = LIVES;
  items: Item[] = [];
  texts: FloatingText[] = [];
  /** Setas do teclado: -1, 0 ou 1. */
  direction = 0;
  face?: HTMLImageElement;
  calm = false;

  private drops: Drop[] = [];
  private inside: Inside[] = [];
  private w = 390;
  private h = 844;
  private offset = 0;
  private clock = 0;
  private time = 0;
  private nextSpawn = 0;
  private x = 195;
  private target = 195;
  private vx = 0;
  private lastShrimpX?: number;
  private wobble = 0;
  private flash = 0;
  private brownies = 0;

  constructor(private hooks: Hooks) {}

  resize(width: number, height: number) {
    const w = Math.min(FIELD_W, width);
    if (w !== this.w) this.x = this.target = (this.x / this.w) * w;
    this.w = w;
    this.h = height;
    this.offset = (width - w) / 2;
  }

  /** x em pixels do canvas. */
  pointTo(x: number) {
    if (this.phase === 'playing') this.target = x - this.offset;
  }

  start() {
    this.phase = 'playing';
    this.score = 0;
    this.lives = LIVES;
    this.items = [];
    this.texts = [];
    this.drops = [];
    this.inside = [];
    this.time = this.wobble = this.flash = this.brownies = this.direction = 0;
    this.nextSpawn = 0.5;
    this.lastShrimpX = undefined;
    this.hooks.onScore(0);
    this.hooks.onLives(LIVES);
  }

  step(dt: number) {
    this.clock += dt;
    if (this.phase === 'start' && !this.calm) this.target = this.w / 2 + Math.sin(this.clock * 0.9) * 26;
    if (this.phase === 'playing') this.target += this.direction * 560 * dt;
    this.target = clamp(this.target, 52, this.w - 52);
    this.vx = (this.target - this.x) * Math.min(1, dt * 20);
    this.x += this.vx;

    if (this.phase === 'playing') this.fall(dt);

    this.flash = Math.max(0, this.flash - dt * 2);
    for (const d of this.drops) {
      d.vy += 900 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.life -= dt * 1.8;
    }
    for (const t of this.texts) {
      t.y -= 46 * dt;
      t.life -= dt * 1.1;
    }
    this.drops = this.drops.filter((d) => d.life > 0);
    this.texts = this.texts.filter((t) => t.life > 0);
  }

  private fall(dt: number) {
    this.time += dt;
    this.nextSpawn -= dt;
    this.wobble = Math.max(0, this.wobble - dt);
    if (this.nextSpawn <= 0) this.spawn();

    const rim = this.h - RIM;
    const rest: Item[] = [];
    for (const item of this.items) {
      const before = item.y;
      item.y += item.speed * dt;
      item.angle += item.spin * dt;
      item.sx = item.x + Math.sin(this.clock * 4 + item.phase) * 34 * Math.min(1, this.wobble);
      if (before < rim && item.y >= rim && Math.abs(item.sx - this.x) < REACH) this.grab(item, rim);
      else if (item.y <= this.h + 24) rest.push(item);
      else if (item.kind === 'camarao') this.miss(item, rim);
      if (this.phase !== 'playing') return;
    }
    this.items = rest;
  }

  private spawn() {
    const t = this.time;
    const r = Math.random();
    const kind: ItemKind =
      t > 7 && r < 0.16 ? 'brownie' : t > 4 && r < 0.25 ? 'trofeu' : r < 0.6 ? 'camarao' : 'jambu';
    let x = 34 + Math.random() * (this.w - 68);
    if (kind === 'camarao') {
      // Camarão nasce ao alcance do anterior: perder é culpa de quem joga.
      if (this.lastShrimpX !== undefined) {
        x = clamp(this.lastShrimpX + (Math.random() - 0.5) * this.w, 34, this.w - 34);
      }
      this.lastShrimpX = x;
    }
    const pace = kind === 'trofeu' ? 1.35 : 0.92 + Math.random() * 0.16;
    this.items.push({
      kind,
      x,
      sx: x,
      y: -30,
      speed: (190 + Math.min(260, t * 3.4)) * (this.h / 844) * pace,
      angle: Math.random() * 6,
      spin: (Math.random() - 0.5) * 3,
      phase: Math.random() * 6,
    });
    this.nextSpawn = Math.max(0.42, 0.95 - t * 0.007);
  }

  private grab(item: Item, rim: number) {
    for (let k = 0; k < 11; k++) {
      this.drops.push({
        x: item.sx,
        y: rim - 4,
        vx: (Math.random() - 0.5) * 260,
        vy: -120 - Math.random() * 190,
        r: 1.5 + Math.random() * 2.6,
        life: 1,
        color: k % 3 ? '#E3B23C' : COLORS[item.kind],
      });
    }
    if (item.kind === 'brownie') {
      this.brownies++;
      this.wobble = BROWNIE_S;
      this.joke(item.sx, rim, BROWNIE_JOKES[this.brownies - 1]);
      if (this.brownies >= MAX_BROWNIES) this.end('Chamaram a ambulância');
      return;
    }
    const points = POINTS[item.kind];
    this.score += points;
    this.hooks.onScore(this.score);
    this.texts.push({
      x: item.sx,
      y: rim - 36,
      text: `+${points}`,
      color: item.kind === 'jambu' ? '#A9D36F' : '#F1DFA6',
      size: item.kind === 'trofeu' ? 48 : 34,
      life: 1.2,
      joke: false,
    });
    if (item.kind !== 'trofeu') {
      this.inside.push({
        kind: item.kind,
        x: (Math.random() - 0.5) * 66,
        y: (Math.random() - 0.5) * 8,
        angle: Math.random() * 6,
      });
      if (this.inside.length > 9) this.inside.shift();
    }
  }

  private miss(item: Item, rim: number) {
    this.lives--;
    this.flash = 1;
    this.hooks.onLives(this.lives);
    this.joke(item.sx, rim, 'Camarão no chão');
    if (this.lives <= 0) this.end('Acabaram as cuias');
  }

  /** Faixa só das piadas, acima de onde os pontos sobem; uma substitui a outra. */
  private joke(x: number, rim: number, text: string) {
    this.texts = this.texts.filter((t) => !t.joke);
    this.texts.push({ x, y: rim - 150, text, color: '#F2B8A2', size: 29, life: 1.6, joke: true });
  }

  private end(reason: string) {
    this.phase = 'over';
    this.items = [];
    this.wobble = 0;
    this.hooks.onOver(reason, this.score);
  }

  draw(c: CanvasRenderingContext2D, width: number) {
    const { w, h } = this;
    const start = this.phase === 'start';
    c.clearRect(0, 0, width, h);
    c.save();
    c.translate(this.offset, 0);
    if (this.wobble > 0 && !this.calm) {
      const k = Math.min(1, this.wobble);
      c.translate(w / 2, h / 2);
      c.rotate(Math.sin(this.clock * 2.2) * 0.05 * k);
      c.scale(1 + Math.sin(this.clock * 3) * 0.02 * k, 1);
      c.translate(-w / 2, -h / 2);
    }

    if (!start) {
      // Holofote do palco: segue a cuia.
      const beam = c.createLinearGradient(0, 0, 0, h);
      beam.addColorStop(0, 'rgba(241,223,166,.16)');
      beam.addColorStop(1, 'rgba(241,223,166,.03)');
      c.fillStyle = beam;
      polygon(c, [[w / 2 - 14, -10], [w / 2 + 14, -10], [this.x + 96, h - 26], [this.x - 96, h - 26]]);
    }
    // Em tela baixa a cuia do início desce, para não encostar no recorde.
    const drop = start ? Math.max(0, 740 - h) * 0.9 : 0;
    c.fillStyle = 'rgba(241,223,166,.07)';
    ellipse(c, this.x, h - 26 + drop, 96, 15);

    for (const item of this.items) {
      c.save();
      c.translate(item.sx, item.y);
      c.rotate(item.kind === 'brownie' ? Math.sin(item.angle) * 0.3 : item.angle);
      drawItem(c, item.kind);
      c.restore();
    }
    this.drawCuia(c, h - RIM + drop);

    for (const d of this.drops) {
      c.globalAlpha = Math.max(0, d.life);
      c.fillStyle = d.color;
      ellipse(c, d.x, d.y, d.r, d.r);
    }
    c.textAlign = 'center';
    for (const t of this.texts) {
      c.globalAlpha = Math.min(1, t.life * 1.6);
      c.fillStyle = t.color;
      c.font = `italic 500 ${t.size}px "Cormorant Garamond", Georgia, serif`;
      const half = c.measureText(t.text).width / 2 + 8;
      c.fillText(t.text, clamp(t.x, half, w - half), t.y);
    }
    c.globalAlpha = 1;
    c.restore();

    if (this.flash > 0) {
      c.fillStyle = `rgba(224,138,107,${this.flash * 0.22})`;
      c.fillRect(0, 0, width, h);
    }
  }

  private drawCuia(c: CanvasRenderingContext2D, y: number) {
    c.save();
    c.translate(this.x, y);
    c.rotate(clamp(this.vx * 0.012, -0.2, 0.2));

    if (!this.calm) {
      c.strokeStyle = '#E6DCC4';
      c.lineWidth = 2.5;
      c.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        const p = (this.clock * 0.45 + k / 3) % 1;
        const sx = (k - 1) * 22;
        const up = p * 26;
        c.globalAlpha = Math.sin(p * Math.PI) * 0.4;
        c.beginPath();
        c.moveTo(sx, -12 - up);
        c.bezierCurveTo(sx - 8, -22 - up, sx + 8, -28 - up, sx, -40 - up);
        c.stroke();
      }
      c.globalAlpha = 1;
    }

    c.fillStyle = '#3A2414';
    c.strokeStyle = '#7A4E2A';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-62, 0);
    c.bezierCurveTo(-62, 58, -38, 82, 0, 82);
    c.bezierCurveTo(38, 82, 62, 58, 62, 0);
    c.closePath();
    c.fill();
    c.stroke();
    c.strokeStyle = 'rgba(212,175,90,.7)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(-58, 22);
    c.quadraticCurveTo(0, 42, 58, 22);
    c.moveTo(-46, 52);
    c.quadraticCurveTo(0, 70, 46, 52);
    c.stroke();

    c.fillStyle = '#7A4E2A';
    ellipse(c, 0, 0, 62, 14);
    c.fillStyle = '#E3B23C';
    ellipse(c, 0, 0, 56, 10.5);
    c.save();
    c.beginPath();
    c.ellipse(0, -8, 56, 19, 0, 0, Math.PI * 2);
    c.clip();
    c.fillStyle = '#4E8A3A';
    ellipse(c, -26, -2, 11, 4, -0.3);
    c.fillStyle = '#3F7A2E';
    ellipse(c, 24, 2, 11, 4, 0.25);
    for (const k of this.inside) {
      c.save();
      c.translate(k.x, k.y - 2);
      c.scale(0.62, 0.5);
      c.rotate(k.angle);
      drawItem(c, k.kind);
      c.restore();
    }
    c.restore();

    c.fillStyle = '#D4AF5A';
    ellipse(c, 0, 43, 28, 28);
    if (this.face?.complete && this.face.naturalWidth) {
      c.beginPath();
      c.arc(0, 43, 25.5, 0, Math.PI * 2);
      c.clip();
      c.drawImage(this.face, -25.5, 17.5, 51, 51);
    }
    c.restore();
  }
}

function ellipse(c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  c.fill();
}

function polygon(c: CanvasRenderingContext2D, points: number[][]) {
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.closePath();
  c.fill();
}

function drawItem(c: CanvasRenderingContext2D, kind: ItemKind) {
  if (kind === 'camarao') {
    c.lineCap = 'round';
    c.strokeStyle = '#F08A6B';
    c.lineWidth = 10;
    c.beginPath();
    c.arc(0, 0, 12, -2.5, 1.6);
    c.stroke();
    c.strokeStyle = '#FFC4AE';
    c.lineWidth = 1.6;
    for (const a of [-1.6, -0.8, 0, 0.8]) {
      c.beginPath();
      c.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
      c.lineTo(Math.cos(a) * 16, Math.sin(a) * 16);
      c.stroke();
    }
    c.fillStyle = '#D9694A';
    polygon(c, [[0, 12], [-13, 7], [-11, 19]]);
    c.fillStyle = '#1A0F08';
    ellipse(c, -9, -10, 1.8, 1.8);
    c.strokeStyle = '#F08A6B';
    c.lineWidth = 1.3;
    c.beginPath();
    c.moveTo(-12, -9);
    c.quadraticCurveTo(-20, -6, -20, 3);
    c.moveTo(-13, -11);
    c.quadraticCurveTo(-23, -12, -25, -4);
    c.stroke();
  } else if (kind === 'jambu') {
    c.strokeStyle = '#3F7A2E';
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(0, 18);
    c.lineTo(0, -6);
    c.stroke();
    c.fillStyle = '#4E8A3A';
    ellipse(c, -9, 3, 10, 5.5, 0.6);
    c.fillStyle = '#5C9E45';
    ellipse(c, 9, 3, 10, 5.5, -0.6);
    c.fillStyle = '#F2CF4A';
    ellipse(c, 0, -10, 6.5, 7.5);
    c.fillStyle = '#C98A2B';
    ellipse(c, 0, -13, 3, 2.5);
  } else if (kind === 'trofeu') {
    c.shadowColor = '#E2C06C';
    c.shadowBlur = 18;
    c.fillStyle = '#F1DFA6';
    polygon(c, STAR.map(([x, y]) => [(x - 12) * 1.8, (y - 12) * 1.8]));
    c.shadowBlur = 0;
  } else {
    c.fillStyle = '#9A6440';
    polygon(c, [[-18, -7], [0, -16], [18, -7], [0, 2]]);
    c.fillStyle = '#5A3218';
    polygon(c, [[-18, -7], [0, 2], [0, 18], [-18, 9]]);
    c.fillStyle = '#74431F';
    polygon(c, [[18, -7], [0, 2], [0, 18], [18, 9]]);
    c.fillStyle = '#7DB247';
    for (const [x, y] of [[-5, -8], [4, -5], [3, -11]]) ellipse(c, x, y, 1.8, 1.1);
  }
}
