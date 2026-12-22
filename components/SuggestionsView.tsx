import React from "react";


import { Suggestions, GamePrediction as Prediction } from "../types";
import { STRONG_RULES, COMBO_RULES, SUGGESTION_RULES } from "../utils/suggestions";
import { ScaleKey, levelOf, hasStar, winHasStar, SCALE_BADGE, STAR_CLASS } from "../utils/marketScale";
import { retryLightLogo, logoUrlFor } from "../utils/nhlUtils";
import { P1TeamsBox, P2TeamsBox, DrawFormBox } from "./GameTable";

// Percentagem com a cor (e ★) da escala do mercado, igual à do ecrã Jogos.
// Sem `scale` (ex.: vitória) usa as cores gerais.
const TOP_RING = "outline outline-2 outline-offset-2 outline-amber-200/30";

// "▲ TOP": valor mais alto do dia nesse mercado (igual ao ecrã Jogos).
const TopTag: React.FC = () => (
  <span className="text-[8px] font-black tracking-widest text-amber-200 whitespace-nowrap">▲ TOP</span>
);

// Marca como TOP o(s) valor(es) máximo(s) de uma lista (só se houver mais de 1 valor).
const topFlags = (values: number[]): boolean[] => {
  const valid = values.filter((v) => Number.isFinite(v));
  if (valid.length < 2) return values.map(() => false);
  const max = Math.max(...valid);
  return values.map((v) => Number.isFinite(v) && v === max);
};

const percNumber = (text: string): number => parseFloat(cleanSuggestionLabel(text).perc.replace("%", ""));

// Percentagem com a cor (e ★) da escala do mercado, igual à do ecrã Jogos.
// Sem `scale` (ex.: vitória) usa as cores gerais.
const PercBadge: React.FC<{ value: number | string; scale?: ScaleKey; className?: string; top?: boolean; stack?: boolean }> = ({ value, scale, className = "", top = false, stack = false }) => {
  const v = typeof value === "number" ? value : parseFloat(String(value).replace(",", "."));
  const label = typeof value === "number" ? `${value}%` : String(value);
  const wrap = (badge: React.ReactNode) =>
    top ? (
      stack ? (
        <span className="inline-flex flex-col items-end gap-0.5 shrink-0">
          {badge}
          <TopTag />
        </span>
      ) : (
        <span className="inline-flex items-center gap-2 shrink-0">
          <TopTag />
          {badge}
        </span>
      )
    ) : (
      <>{badge}</>
    );
  if (!scale || !Number.isFinite(v)) {
    return wrap(
      <span className={`relative text-xs font-black text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 ${top ? TOP_RING : ""} ${className}`}>
        {label}
        {Number.isFinite(v) && winHasStar(v) && (
          <span
            title="Acima da média neste mercado"
            className={`absolute -top-2 -right-2 w-[15px] h-[15px] rounded-full bg-slate-950 border flex items-center justify-center text-[9px] leading-none ${STAR_CLASS[2]}`}
          >
            ★
          </span>
        )}
      </span>
    );
  }
  const lvl = levelOf(scale, v);
  return wrap(
    <span className={`relative text-xs font-black px-2 py-0.5 rounded border ${SCALE_BADGE[lvl]} ${top ? TOP_RING : ""} ${className}`}>
      {label}
      {hasStar(scale, v) && (
        <span
          title="Acima da média neste mercado"
          className={`absolute -top-2 -right-2 w-[15px] h-[15px] rounded-full bg-slate-950 border flex items-center justify-center text-[9px] leading-none ${STAR_CLASS[lvl]}`}
        >
          ★
        </span>
      )}
    </span>
  );
};

const MARKET_SCALE: Record<string, ScaleKey | undefined> = {
  [STRONG_RULES.markets.over15P1.label]: "p1",
  [STRONG_RULES.markets.btts1P.label]: "btts",
  [STRONG_RULES.markets.over15P2.label]: "p2",
  [STRONG_RULES.markets.draw.label]: "draw",
  [STRONG_RULES.markets.over45.label]: "o45",
  [STRONG_RULES.markets.over55.label]: "o55",
};

interface Props {
  suggestions: Suggestions;
  predictions: Prediction[];
  totalGames?: number;
}

const getLogoUrl = (abbr: string) => {
  const map: Record<string, string> = {
    TBL: "tb",
    TB: "tb",
    SJS: "sj",
    SJ: "sj",
    LAK: "la",
    LA: "la",
    VGK: "vgs",
    VGS: "vgs",
    UTA: "utah",
    NJD: "nj",
    NJ: "nj",
    CBJ: "cbj",
    WSH: "wsh",
    WPG: "wpg",
    NSH: "nsh",
    MTL: "mtl",
    NYI: "nyi",
    NYR: "nyr",
    ANA: "ana",
    BOS: "bos",
    BUF: "buf",
    CGY: "cgy",
    CAR: "car",
    CHI: "chi",
    COL: "col",
    DAL: "dal",
    DET: "det",
    EDM: "edm",
    FLA: "fla",
    MIN: "min",
    OTT: "ott",
    PHI: "phi",
    PIT: "pit",
    SEA: "sea",
    STL: "stl",
    VAN: "van",
    TOR: "tor",
  };
  const normalizedAbbr = abbr?.trim().toUpperCase();
  const code = map[normalizedAbbr] || normalizedAbbr?.toLowerCase();
  return logoUrlFor(code);
  };
  const TEAM_SHORT_NAMES: Record<string, string> = {
  ANA: "Ducks",
  ARI: "Coyotes",
  BOS: "Bruins",
  BUF: "Sabres",
  CAR: "Hurricanes",
  CBJ: "Blue Jackets",
  CGY: "Flames",
  CHI: "Blackhawks",
  COL: "Avalanche",
  DAL: "Stars",
  DET: "Red Wings",
  EDM: "Oilers",
  FLA: "Panthers",
  LAK: "Kings",
  MIN: "Wild",
  MTL: "Canadiens",
  NJD: "Devils",
  NSH: "Predators",
  NYI: "Islanders",
  NYR: "Rangers",
  OTT: "Senators",
  PHI: "Flyers",
  PIT: "Penguins",
  SEA: "Kraken",
  SJS: "Sharks",
  STL: "Blues",
  TBL: "Lightning",
  TOR: "Leafs",
  UTA: "Utah",
  VAN: "Canucks",
  VGK: "Vegas",
  WPG: "Jets",
  WSH: "Capitals",
};

const teamLabel = (abbr: string) =>
  TEAM_SHORT_NAMES[abbr?.toUpperCase()] || abbr;


/** 🔄 Converte formato NHL (AWAY @ HOME) para formato PT (HOME vs AWAY) */
const formatGameToPT = (text: string) => {
  if (!text) return text;

  const cleaned = text.trim();

  if (cleaned.includes(" @ ")) {
    const [away, home] = cleaned.split(" @ ").map((t) => t.trim());
    return `${home} vs ${away}`;
  }

  return cleaned;
};

/** --- mapping de nomes -> abreviações --- */
const TEAM_NAME_TO_ABBR: Record<string, string> = {
  // Atlantic
  Boston: "BOS",
  "Boston Bruins": "BOS",
  Buffalo: "BUF",
  "Buffalo Sabres": "BUF",
  Detroit: "DET",
  "Detroit Red Wings": "DET",
  Florida: "FLA",
  "Florida Panthers": "FLA",
  Montréal: "MTL",
  Montreal: "MTL",
  "Montréal Canadiens": "MTL",
  "Montreal Canadiens": "MTL",
  Ottawa: "OTT",
  "Ottawa Senators": "OTT",
  "Tampa Bay": "TBL",
  "Tampa Bay Lightning": "TBL",
  Toronto: "TOR",
  "Toronto Maple Leafs": "TOR",

  // Metro
  Carolina: "CAR",
  "Carolina Hurricanes": "CAR",
  Columbus: "CBJ",
  "Columbus Blue Jackets": "CBJ",
  "New Jersey": "NJD",
  "New Jersey Devils": "NJD",
  "New York Islanders": "NYI",
  "NY Islanders": "NYI",
  "New York Rangers": "NYR",
  "NY Rangers": "NYR",
  Philadelphia: "PHI",
  "Philadelphia Flyers": "PHI",
  Pittsburgh: "PIT",
  "Pittsburgh Penguins": "PIT",
  Washington: "WSH",
  "Washington Capitals": "WSH",

  // Central
  Chicago: "CHI",
  "Chicago Blackhawks": "CHI",
  Colorado: "COL",
  "Colorado Avalanche": "COL",
  Dallas: "DAL",
  "Dallas Stars": "DAL",
  Minnesota: "MIN",
  "Minnesota Wild": "MIN",
  Nashville: "NSH",
  "Nashville Predators": "NSH",
  "St. Louis": "STL",
  "St Louis": "STL",
  "St. Louis Blues": "STL",
  "St Louis Blues": "STL",
  Winnipeg: "WPG",
  "Winnipeg Jets": "WPG",

  // Pacific
  Anaheim: "ANA",
  "Anaheim Ducks": "ANA",
  Calgary: "CGY",
  "Calgary Flames": "CGY",
  Edmonton: "EDM",
  "Edmonton Oilers": "EDM",
  "Los Angeles": "LAK",
  "Los Angeles Kings": "LAK",
  LA: "LAK",
  "San Jose": "SJS",
  "San Jose Sharks": "SJS",
  Seattle: "SEA",
  "Seattle Kraken": "SEA",
  Vancouver: "VAN",
  "Vancouver Canucks": "VAN",
  Vegas: "VGK",
  "Vegas Golden Knights": "VGK",

  // Utah / Arizona
  Utah: "UTA",
  "Utah Hockey Club": "UTA",
  Arizona: "ARI",
  "Arizona Coyotes": "ARI",
};

const normName = (s: string) =>
  (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/\s+/g, " ")
    .trim();

const TEAM_KEYS_NORMALIZED: Array<{ key: string; keyNorm: string; abbr: string }> =
  Object.entries(TEAM_NAME_TO_ABBR)
    .map(([key, abbr]) => ({ key, keyNorm: normName(key), abbr }))
    .sort((a, b) => b.keyNorm.length - a.keyNorm.length);

const findSingleTeamAbbrFromText = (text: string): string | null => {
  const t = normName(text.replace(/\(\d+%\)/g, ""));
  if (!t) return null;

  for (const { keyNorm, abbr } of TEAM_KEYS_NORMALIZED) {
    if (keyNorm && t.includes(keyNorm)) return abbr;
  }
  return null;
};

const parseTeamsFromText = (text: string): string[] => {
  if (!text) return [];

  // 🔧 remover percentagem primeiro
  const cleanedText = text
    .replace(/\(\d+%\)/g, "")
    .replace(/\d+%/g, "")
    .trim()
    .toUpperCase();

  const vsSplit = cleanedText.split(/\s+VS\s+/);
  if (vsSplit.length === 2) {
    return [vsSplit[0], vsSplit[1]];
  }

  const atSplit = cleanedText.split(/\s*@\s*/);
  if (atSplit.length === 2) {
    return [atSplit[1], atSplit[0]];
  }

  const dashSplit = cleanedText.split(/\s*-\s*/);
  if (dashSplit.length === 2) {
    return [dashSplit[0], dashSplit[1]];
  }

  const abbrMatches = cleanedText.match(/\b[A-Z]{2,4}\b/g) || [];
  return abbrMatches.slice(0, 2);
};

/** remove IDs e aplica conversão PT */
const cleanSuggestionLabel = (text: string) => {
  const raw = String(text || "").trim();

  const percMatch = raw.match(/\d+%/);
  const perc = percMatch ? percMatch[0] : "";

  let core = raw.replace(/\(\s*\d+%\s*\)/g, "").trim();
  core = core.replace(/^\d+\s*[-–—:]?\s*/, "").trim();

  const m = core.match(/^\((.*)\)$/);
  if (m) core = m[1].trim();

  core = core.replace(/\s+/g, " ").trim();

  // 🔄 Inversão formato americano → PT
  core = formatGameToPT(core);

  return { core, perc };
};

const SuggestionItem: React.FC<{
  text: string;
  badgeColor: string;
  index: number;
  showFullNames?: boolean;
  scale?: ScaleKey;
  top?: boolean;
  open?: boolean;
  onToggle?: () => void;
}> = ({ text, badgeColor, index, showFullNames, scale, top, open, onToggle }) => {
 const { core, perc } = cleanSuggestionLabel(text);

// ⚠️ Extrair equipas do texto original (ANTES da conversão)
const teamMatches = parseTeamsFromText(text);
 const displayText =
  showFullNames
    ? teamMatches.length === 1
      ? teamLabel(teamMatches[0])
      : teamMatches.length === 2
      ? `${teamLabel(teamMatches[0])} vs ${teamLabel(teamMatches[1])}`
      : core
    : core;
  return (
    <div
      {...(onToggle ? {
        role: 'button',
        tabIndex: 0,
        'aria-expanded': !!open,
        onClick: onToggle,
        onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggle(); } },
      } : {})}
      className={`flex items-center gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-700/50 group hover:border-blue-500/30 transition-colors ${onToggle ? 'cursor-pointer' : ''}`}
    >
      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${badgeColor} text-white shrink-0 shadow-sm`}>
        {index + 1}
      </div>

      <div className="flex items-center gap-2 overflow-hidden flex-1">
        {teamMatches.length > 0 && (
        <div className="flex -space-x-1 mr-1">
            {teamMatches.map((abbr, i) => (
              <img
                key={`${abbr}-${i}`}
                src={getLogoUrl(abbr)}
                className="w-6 h-6 object-contain drop-shadow-md relative bg-slate-800 rounded-full p-0.5 border border-slate-700"
                alt={abbr}
                loading="lazy"
                decoding="async"
                onError={(e) => { if (!retryLightLogo(e.currentTarget)) { e.currentTarget.style.display = "none"; } }}
                style={{ zIndex: 10 - i }}
              />
            ))}
          </div>
        )}
       <span className="text-sm font-semibold text-slate-200 group-hover:text-white truncate">
  {displayText}
</span>
      </div>

      {perc && <PercBadge value={perc} scale={scale} top={top} stack />}
      {onToggle && <i className={`fas fa-chevron-down text-[10px] text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} />}
    </div>
  );
};

const SuggestionCard: React.FC<{
  title: string;
  items: string[];
  icon: string;
  gradient: string;
  badgeColor: string;
  description: string;
  scale?: ScaleKey;
  games?: Prediction[]; // se vier, clicar num jogo abre a análise do período
  period?: 1 | 2;
}> = ({ title, items, icon, gradient, badgeColor, description, scale, games, period = 1 }) => {
  const [openIdx, setOpenIdx] = React.useState<number | null>(null);
  const findGame = (text: string) => {
    if (!games) return undefined;
    const t = parseTeamsFromText(text);
    if (t.length < 2) return undefined;
    return games.find((g) => (g.homeTeamAbbr === t[0] && g.awayTeamAbbr === t[1]) || (g.homeTeamAbbr === t[1] && g.awayTeamAbbr === t[0]));
  };
  return (
  <div className="relative overflow-hidden bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 shadow-xl transition-all hover:scale-[1.01] hover:shadow-blue-500/10">
    <div className={`absolute top-0 right-0 w-32 h-32 -mr-8 -mt-8 opacity-10 rounded-full blur-3xl ${gradient}`}></div>

    <div className="relative z-10">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${gradient} shadow-lg shadow-black/20`}>
          <i className={`fas ${icon} text-white text-xl`}></i>
        </div>
        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Pick do Especialista</span>
      </div>

      <h3 className="text-xl font-bold text-white mb-1">{title}</h3>
      <p className="text-xs text-slate-400 mb-6 font-medium leading-tight">{description}</p>

      <div className="space-y-3">
        {items.length > 0 ? (
          items.map((item, idx) => {
            const game = findGame(item);
            const isOpen = openIdx === idx;
            return (
              <div key={`${title}-${idx}`} className="space-y-2">
                <SuggestionItem
                  top={topFlags(items.map(percNumber))[idx]}
                  text={item}
                  badgeColor={badgeColor}
                  index={idx}
                  showFullNames={title === "Triplete de Vitórias"}
                  scale={scale}
                  open={isOpen}
                  onToggle={game ? () => setOpenIdx(isOpen ? null : idx) : undefined}
                />
                {isOpen && game && (period === 2
                  ? <P2TeamsBox game={game as any} homeTeam={game.homeTeamAbbr} awayTeam={game.awayTeamAbbr} />
                  : <P1TeamsBox game={game as any} homeTeam={game.homeTeamAbbr} awayTeam={game.awayTeamAbbr} showP1Win />)}
              </div>
            );
          })
        ) : (
          <p className="text-slate-500 italic text-sm py-4">Sem seleções disponíveis para este mercado.</p>
        )}
      </div>
    </div>
  </div>
  );
};

  
  const SuggestionsView: React.FC<Props> = ({ suggestions, predictions, totalGames }) => {

  const [openKey, setOpenKey] = React.useState<string | null>(null);
  const filterSuggestionsByTime = (items: string[]) => items;
const filterTripleWin = (items: string[]) => items;
  

  // 👇 SÓ AGORA vem o return
  return (

    
    <div className="space-y-8 pb-24">
      <p className="text-[10px] text-slate-500 font-bold -mb-4">
        <span className="font-black tracking-widest text-amber-200 text-[9px]">▲ TOP</span> = valor mais alto do dia nesse mercado
      </p>

      {/* ESCOLHAS FORTES: só mercados claramente acima do valor típico da liga */}
      <div className="bg-slate-800/40 border border-slate-700 rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-amber-500"></div>
        <h3 className="text-xl font-bold flex items-center mb-1 text-amber-400">
          <i className="fas fa-bullseye mr-3 text-2xl"></i>
          Escolhas Fortes
        </h3>
        <p className="text-xs text-slate-400 mb-5 font-medium leading-tight">
          Só aparecem mercados em que o modelo está claramente acima do valor típico da liga.
        </p>

        {(suggestions.strongPicks ?? []).length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(suggestions.strongPicks ?? []).map((pick, idx) => {
              // TOP: o valor mais alto do dia nesse mercado (só com mais de 1 jogo no dia)
              const marketMax = Math.max(...(suggestions.strongPicks ?? []).filter((x) => x.market === pick.market).map((x) => Number(x.prob)));
              const isTop = (predictions?.length ?? 0) > 1 && Number(pick.prob) === marketMax;
              return (
              <div
                key={`${pick.game}-${pick.market}-${idx}`}
                className="bg-slate-900/80 p-4 rounded-2xl border border-slate-700/50 hover:bg-slate-900 transition-all"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="bg-amber-500/20 text-amber-300 text-[10px] font-black px-2 py-0.5 rounded border border-amber-500/30 uppercase tracking-widest">
                    {pick.market}
                  </span>
                  <PercBadge value={pick.prob} scale={MARKET_SCALE[pick.market]} top={isTop} />
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-2">
                    {[pick.home, pick.away].map((abbr, i) => (
                      <img
                        key={`${abbr}-${i}`}
                        src={getLogoUrl(abbr)}
                        className="w-8 h-8 object-contain drop-shadow-md bg-slate-800 rounded-full p-1 border border-slate-700"
                        alt={abbr}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => { if (!retryLightLogo(e.currentTarget)) { e.currentTarget.style.display = "none"; } }}
                      />
                    ))}
                  </div>
                  <div>
                    <p className="font-bold text-slate-100 leading-tight">{pick.game}</p>
                    {pick.market === STRONG_RULES.markets.win.label && (
                      <p className="text-xs text-slate-400">Favorito: {teamLabel(pick.selection)}</p>
                    )}
                  </div>
                </div>
              </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-6 text-slate-500">
            Sem escolhas fortes hoje: nenhum mercado está claramente acima da média.
          </div>
        )}

        <p className="text-[10px] text-slate-500 mt-4 leading-tight uppercase tracking-wider font-bold">
          Critério mínimo: vitória {STRONG_RULES.markets.win.min}% · 1.º período &gt;1.5 {STRONG_RULES.markets.over15P1.min}% · ambas marcam 1.º período {STRONG_RULES.markets.btts1P.min}% · 2.º período &gt;1.5 {STRONG_RULES.markets.over15P2.min}% · empate {STRONG_RULES.markets.draw.min}% · 5+ golos {STRONG_RULES.markets.over45.min}% · 6+ golos {STRONG_RULES.markets.over55.min}%
        </p>
      </div>

      {/* BTTS E EMPATE: as 3 opções mais fortes do dia em cada mercado */}
      {(() => {
        const games = Array.isArray(predictions) ? predictions : [];
        const top = (get: (g: Prediction) => number, min: number) => {
          const ranked = [...games].sort((a, b) => get(b) - get(a)).map((g) => ({ g, p: Math.round(get(g) || 0) })).filter((x) => x.p > 0);
          const strong = ranked.filter((x) => x.p >= min);
          return strong.length >= 3 ? strong : ranked.slice(0, 3); // todos os fortes; no mínimo os 3 melhores do dia
        };
        const cols = [
          { key: 'btts', title: 'Ambas marcam no 1.º período', icon: 'fa-futbol', accent: 'text-emerald-400', bar: 'bg-emerald-500', scale: 'btts' as ScaleKey, min: STRONG_RULES.markets.btts1P.min, rows: top((g) => g.bttsP1Prob, STRONG_RULES.markets.btts1P.min) },
          { key: 'draw', title: 'Empate aos 60 min', icon: 'fa-handshake', accent: 'text-indigo-400', bar: 'bg-indigo-500', scale: 'draw' as ScaleKey, min: STRONG_RULES.markets.draw.min, rows: top((g) => g.drawTRProb, STRONG_RULES.markets.draw.min) },
        ];
        return (
          <div className="bg-slate-800/40 border border-slate-700 rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
            <h3 className="text-xl font-bold flex items-center mb-1 text-emerald-400">
              <i className="fas fa-crosshairs mr-3 text-2xl"></i>
              BTTS e Empate
            </h3>
            <p className="text-xs text-slate-400 mb-5 font-medium leading-tight">
              Todos os jogos acima do critério mínimo em cada mercado; se forem menos de 3, mostra os 3 melhores do dia.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {cols.map((c) => (
                <div key={c.key}>
                  <p className={`text-sm font-black mb-3 ${c.accent}`}><i className={`fas ${c.icon} mr-2`}></i>{c.title}</p>
                  <div className="space-y-3">
                    {c.rows.length === 0 && <p className="text-slate-500 italic text-sm py-2">Sem dados para hoje.</p>}
                    {c.rows.map(({ g, p }, i) => {
                      const rowKey = `${c.key}-${g.id}`;
                      const canOpen = true; // BTTS abre a análise do 1.º período; o empate abre os últimos jogos (quais acabaram empatados aos 60 min)
                      const isOpen = canOpen && openKey === rowKey;
                      return (
                      <div key={rowKey} className="space-y-2">
                      <div
                        {...(canOpen ? {
                          role: 'button',
                          tabIndex: 0,
                          'aria-expanded': isOpen,
                          onClick: () => setOpenKey(isOpen ? null : rowKey),
                          onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpenKey(isOpen ? null : rowKey); } },
                        } : {})}
                        className={`bg-slate-900/80 p-3 rounded-xl border border-slate-700/50 flex items-center gap-3 transition-all ${canOpen ? 'cursor-pointer hover:bg-slate-900' : ''}`}>
                        <div className="flex -space-x-2 shrink-0">
                          {[g.homeTeamAbbr, g.awayTeamAbbr].map((abbr, k) => (
                            <img key={`${abbr}-${k}`} src={getLogoUrl(abbr)} className="w-8 h-8 object-contain bg-slate-800 rounded-full p-1 border border-slate-700" alt={abbr} loading="lazy" decoding="async"
                              onError={(e) => { if (!retryLightLogo(e.currentTarget)) { e.currentTarget.style.display = 'none'; } }} />
                          ))}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-slate-100 leading-tight">{teamLabel(g.homeTeamAbbr)} vs {teamLabel(g.awayTeamAbbr)}</p>
                          {p >= c.min && <span className="text-[10px] font-black text-amber-300">FORTE</span>}
                        </div>
                        <PercBadge value={p} scale={c.scale} top={i === 0 && games.length > 1} />
                        {canOpen && <i className={`fas fa-chevron-down text-[10px] text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />}
                      </div>
                      {isOpen && (c.key === 'draw'
                        ? <DrawFormBox game={g as any} homeTeam={g.homeTeamAbbr} awayTeam={g.awayTeamAbbr} />
                        : <P1TeamsBox game={g as any} homeTeam={g.homeTeamAbbr} awayTeam={g.awayTeamAbbr} showP1Win />)}
                      </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <SuggestionCard
          title="Triplete de Vitórias"
          items={filterTripleWin(suggestions.tripleWin)}
          icon="fa-award"
          gradient="bg-gradient-to-br from-amber-500 to-orange-600"
          badgeColor="bg-amber-500"
          description="Os 3 favoritos com maior probabilidade de vencer (incl. OT)."
        />

        <SuggestionCard
          title="Triplete Over 1.5 P1"
          items={filterSuggestionsByTime(suggestions.tripleOver15P1)}
          icon="fa-fire-alt"
          gradient="bg-gradient-to-br from-red-500 to-rose-700"
          badgeColor="bg-red-500"
          description="3 jogos com entradas fortes para pelo menos 2 golos no 1º período."
          scale="p1"
          games={predictions}
        />

        <SuggestionCard
          title="Dupla Over 1.5 P1"
         items={filterSuggestionsByTime(suggestions.doubleOver15P1)}
          icon="fa-bolt"
          gradient="bg-gradient-to-br from-blue-500 to-indigo-700"
          badgeColor="bg-blue-500"
          description="Seleção secundária de alta confiança para golos rápidos."
          scale="p1"
          games={predictions}
        />

        <SuggestionCard
          title="Triplete Over 1.5 P2"
          items={filterSuggestionsByTime(suggestions.tripleOver15P2 ?? [])}
          icon="fa-fire-alt"
          gradient="bg-gradient-to-br from-orange-500 to-amber-700"
          badgeColor="bg-orange-500"
          description="3 jogos com entradas fortes para pelo menos 2 golos no 2º período."
          scale="p2"
          games={predictions}
          period={2}
        />

        <SuggestionCard
          title="Quadriplete O4.5"
         items={filterSuggestionsByTime(suggestions.quadrupleOver45)}
          icon="fa-hockey-puck"
          gradient="bg-gradient-to-br from-emerald-500 to-teal-700"
          badgeColor="bg-emerald-500"
          description="Série de 4 jogos com forte tendência ofensiva para 5+ golos."
          scale="o45"
        />

        <div className="bg-slate-800/40 border border-slate-700 rounded-2xl p-6">
          <h3 className="text-xl font-bold flex items-center mb-1 text-pink-400">
            <i className="fas fa-plus-circle mr-3"></i>
            Over 5.5 Plus
          </h3>
          <p className="text-xs text-slate-400 mb-5 font-medium leading-tight">
            Jogos com elevado potencial de chuva de golos (6+ golos).
          </p>

          <div className="space-y-3">
            {filterSuggestionsByTime(suggestions.over55Suggestions).map((item, idx, arr) => (
              <SuggestionItem
                top={topFlags(arr.map(percNumber))[idx]}
                key={`over55-${idx}`}
                text={item}
                badgeColor="bg-pink-500"
                index={idx}
                scale="o55"
              />
            ))}
            {suggestions.over55Suggestions.length === 0 && (
              <p className="text-slate-500 italic text-sm py-4">Nenhuma sugestão adicional.</p>
            )}
          </div>

          <p className="text-[10px] text-slate-500 mt-4 leading-tight">
            Só entram jogos com {SUGGESTION_RULES.over55.minProb}% ou mais.
          </p>
        </div>

        <div className="md:col-span-2 lg:col-span-3 bg-slate-800/40 border border-slate-700 rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
          <h3 className="text-xl font-bold flex items-center mb-6 text-indigo-400">
            <i className="fas fa-handshake mr-3 text-2xl"></i>
            Master Insight: Sugestões de Empate (TR)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {suggestions.drawSuggestions.length > 0 ? (
              suggestions.drawSuggestions.map((s, idx, arr) => {
                const { core, perc } = cleanSuggestionLabel(s.game);
                const drawTop = topFlags(arr.map((x) => percNumber(x.game)))[idx];
                const teamMatches = parseTeamsFromText(core);

                return (
                  <div key={idx} className="bg-slate-900/80 p-5 rounded-2xl border border-slate-700/50 hover:bg-slate-900 transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <span className="bg-indigo-500/20 text-indigo-300 text-[10px] font-black px-2 py-0.5 rounded border border-indigo-500/30 uppercase tracking-widest">
                        Draw Candidate
                      </span>
                      {perc && <PercBadge value={perc} scale="draw" top={drawTop} />}
                    </div>

                    <div className="flex items-center gap-3 mb-3">
                      {teamMatches.length > 0 && (
                        <div className="flex -space-x-2">
                          {teamMatches.map((abbr, i) => (
                            <img
                              key={`${abbr}-${i}`}
                              src={getLogoUrl(abbr)}
                              className="w-8 h-8 object-contain drop-shadow-md bg-slate-800 rounded-full p-1 border border-slate-700"
                              alt={abbr}
                              loading="lazy"
                              decoding="async"
                              onError={(e) => { if (!retryLightLogo(e.currentTarget)) { e.currentTarget.style.display = "none"; } }}
                            />
                          ))}
                        </div>
                      )}
                      <p className="font-bold text-lg text-slate-100">{core}</p>
                    </div>

                    <div className="flex gap-3">
                      <i className="fas fa-quote-left text-indigo-500/30 text-2xl mt-1"></i>
                      <p className="text-sm text-slate-400 leading-relaxed italic line-clamp-4">{s.explanation}</p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-2 text-center py-6 text-slate-500">Nenhum cenário de empate evidente hoje.</div>
            )}
          </div>
        </div>

      </div>

      {/* COMBO DE VITÓRIAS: só existe com COMBO_RULES.minGames ou mais jogos */}
      {suggestions.winCombo && (
        <div className="bg-slate-800/40 border border-slate-700 rounded-2xl p-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
          <h3 className="text-xl font-bold flex items-center mb-1 text-emerald-400">
            <i className="fas fa-layer-group mr-3 text-2xl"></i>
            Combo de Vitórias
          </h3>
          <p className="text-xs text-slate-400 mb-5 font-medium leading-tight">
            Os {suggestions.winCombo.legs.length} favoritos mais prováveis do dia numa só combinada (todas têm de acertar). Vitória incluindo prolongamento/desempate.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-5">
            {suggestions.winCombo.legs.map((leg, idx, legs) => (
              <div
                key={`${leg.game}-${idx}`}
                className="flex items-center gap-3 bg-slate-900/80 p-3 rounded-xl border border-slate-700/50"
              >
                <span className="w-6 h-6 rounded-full bg-emerald-500 text-white text-xs font-black flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <img
                  src={getLogoUrl(leg.team)}
                  className="w-8 h-8 object-contain bg-slate-800 rounded-full p-1 border border-slate-700"
                  alt={leg.team}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => { if (!retryLightLogo(e.currentTarget)) { e.currentTarget.style.display = "none"; } }}
                />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-100 leading-tight truncate">{teamLabel(leg.team)}</p>
                  <p className="text-[11px] text-slate-500">{leg.game}</p>
                </div>
                <PercBadge value={leg.prob} top={topFlags(legs.map((l) => Number(l.prob)))[idx]} stack />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 bg-slate-900/80 rounded-xl border border-emerald-500/20 px-4 py-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Probabilidade combinada</p>
              <p className="text-2xl font-black text-emerald-400">
                {suggestions.winCombo.combinedProb.toLocaleString("pt-PT", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%
              </p>
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Odd justa</p>
              <p className="text-2xl font-black text-slate-100">
                {suggestions.winCombo.fairOdds.toLocaleString("pt-PT", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          {(suggestions.winCombo.alternatives?.length ?? 0) > 0 && (
            <div className="mt-5">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">
                Alternativas · para substituir uma perna
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {suggestions.winCombo.alternatives!.map((leg, idx) => (
                  <div
                    key={`alt-${leg.game}-${idx}`}
                    className="flex items-center gap-3 bg-slate-900/40 p-3 rounded-xl border border-dashed border-slate-700/70"
                  >
                    <span className="w-6 h-6 rounded-full bg-slate-700 text-slate-300 text-[10px] font-black flex items-center justify-center shrink-0">
                      {(suggestions.winCombo!.legs.length) + idx + 1}
                    </span>
                    <img
                      src={getLogoUrl(leg.team)}
                      className="w-8 h-8 object-contain bg-slate-800 rounded-full p-1 border border-slate-700"
                      alt={leg.team}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => { if (!retryLightLogo(e.currentTarget)) { e.currentTarget.style.display = "none"; } }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-200 leading-tight truncate">{teamLabel(leg.team)}</p>
                      <p className="text-[11px] text-slate-500">{leg.game}</p>
                    </div>
                    <PercBadge value={leg.prob} top={false} stack />
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="text-[10px] text-slate-500 mt-4 leading-tight uppercase tracking-wider font-bold">
            Odd justa = 100 ÷ probabilidade combinada, com vitórias incluindo prolongamento/desempate. Só há valor se a casa pagar mais do que isto. Gerado com {COMBO_RULES.minGames}+ jogos.
          </p>
        </div>
      )}
    </div>
  );
};

export default SuggestionsView;
