// utils/marketScale.ts
// Escalas de cor próprias de cada mercado, partilhadas pelo ecrã Jogos e pelo ecrã Dicas.
// O modelo varia pouco à volta da média da liga, por isso cada mercado tem os seus limites.
//
//  t = [fim do vermelho, fim do laranja, fim do verde] · star = a partir daqui aparece ★ · lo/hi = extremos da barra
//  empate (média ~22–23%): ≤21 vermelho · 22–24 laranja · 25 verde · 26+ forte, ★ a partir de 24
//  1.º período > 1.5 (média ~48%): ≤43 vermelho · 44–50 laranja · 51–52 verde · 53+ forte, ★ a partir de 49
//  1.º período BTTS (média ~31%): ≤27 vermelho · 28–33 laranja · 34–35 verde · 36+ forte, ★ a partir de 32
//  2.º período > 1.5 (média ~62%, afastamento à média reduzido a metade): ≤59 vermelho · 60–63 laranja · 64 verde · 65+ forte, ★ a partir de 63
//  jogo > 4.5 (média ~72%, afastamento reduzido a metade): ≤68 vermelho · 69–72 laranja · 73 verde · 74+ forte, ★ a partir de 73
//  jogo > 5.5 (média ~57%, afastamento reduzido a metade): ≤53 vermelho · 54–57 laranja · 58–59 verde · 60+ forte, ★ a partir de 58

//  jogador pontuar (provisório): ≤34 vermelho · 35–49 laranja · 50–59 verde · 60+ forte, ★ a partir de 55
//  jogador marcar (provisório): ≤19 vermelho · 20–29 laranja · 30–39 verde · 40+ forte, ★ a partir de 35
//  jogador assistir (provisório): ≤21 vermelho · 22–31 laranja · 32–41 verde · 42+ forte, ★ a partir de 37

export type ScaleKey = "draw" | "p1" | "btts" | "p2" | "o45" | "o55" | "pPoint" | "pGoal" | "pAssist";

export const SCALES: Record<ScaleKey, { t: [number, number, number]; star: number; lo: number; hi: number }> = {
  draw: { t: [21.5, 24.5, 25.5], star: 23.5, lo: 15, hi: 30 },
  p1: { t: [43.5, 50.5, 52.5], star: 48.5, lo: 30, hi: 65 },
  btts: { t: [27.5, 33.5, 35.5], star: 31.5, lo: 15, hi: 50 },
  p2: { t: [59.75, 63.75, 64.75], star: 62.75, lo: 53.5, hi: 72 },
  o45: { t: [68.75, 72.25, 73.25], star: 72.75, lo: 61, hi: 82 },
  o55: { t: [53.25, 57.25, 59.25], star: 57.75, lo: 43.5, hi: 68.5 },
  pPoint: { t: [34.5, 49.5, 59.5], star: 54.5, lo: 15, hi: 85 },
  pGoal: { t: [19.5, 29.5, 39.5], star: 34.5, lo: 5, hi: 60 },
  pAssist: { t: [21.5, 31.5, 41.5], star: 36.5, lo: 5, hi: 65 },
};

/** 0 vermelho · 1 laranja · 2 verde · 3 verde forte */
export const levelOf = (k: ScaleKey, v: number): number => {
  const t = SCALES[k].t;
  return v < t[0] ? 0 : v < t[1] ? 1 : v < t[2] ? 2 : 3;
};

/** Vitória não tem escala de cores própria; a ★ usa o mesmo mínimo das Escolhas Fortes. */
export const WIN_STAR = 62;
export const winHasStar = (v: number): boolean => v >= WIN_STAR;

export const hasStar = (k: ScaleKey, v: number): boolean => v >= SCALES[k].star;

export const SCALE_BADGE = [
  "text-rose-400 border-rose-500/30 bg-rose-500/10",
  "text-amber-400 border-amber-500/30 bg-amber-500/10",
  "text-green-400 border-green-500/30 bg-green-500/10",
  "text-emerald-300 border-emerald-400/60 bg-emerald-500/15 ring-1 ring-emerald-400/40 shadow-[0_0_12px_rgba(16,185,129,0.3)]",
];

export const SCALE_BAR = [
  "bg-gradient-to-r from-rose-500 to-red-500",
  "bg-gradient-to-r from-yellow-500 to-amber-500",
  "bg-gradient-to-r from-green-500 to-emerald-500",
  "bg-gradient-to-r from-emerald-400 to-green-500",
];

export const STAR_CLASS = [
  "border-rose-400 text-rose-300",
  "border-amber-400 text-amber-300",
  "border-emerald-400 text-emerald-300",
  "border-emerald-400 text-emerald-300",
];

export const barWidth = (k: ScaleKey, v: number): number => {
  const s = SCALES[k];
  return Math.max(6, Math.min(100, ((v - s.lo) / (s.hi - s.lo)) * 100));
};

/** Mantida só por compatibilidade (a escala já não depende da média enviada pela API). */
export function setLeagueBaseline(_b?: unknown) {}
