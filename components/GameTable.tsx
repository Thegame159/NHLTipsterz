// src/components/GameTable.tsx

import React, { useState } from 'react';
import { GamePrediction, FormGame, TeamP1Stats } from '../types';
import { ScaleKey, levelOf, hasStar, winHasStar, barWidth, SCALE_BADGE, SCALE_BAR } from '../utils/marketScale';
import {
  getLogoUrl,
  retryLightLogo,
  FALLBACK_LOGO,
  teamLabel,
  formatTime,
} from '../utils/nhlUtils';

interface Props {
  predictions: GamePrediction[];
  totalGames?: number;
}

// ─── Helper de segurança numérica ──────────────────────────────────────────

const safeNum = (v: any): number => {
  return typeof v === 'number' && !isNaN(v) ? v : 0;
};

// ─── Célula de probabilidade ────────────────────────────────────────────────

const getColorClass = (v: number) => {
  if (v <= 30) return 'text-rose-400 border-rose-500/30 bg-rose-500/10';
  if (v <= 49) return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
  if (v <= 69) return 'text-green-400 border-green-500/30 bg-green-500/10';
  return 'text-emerald-400 border-emerald-600/40 bg-emerald-500/10';
};

const getBarColor = (v: number) => {
  if (v <= 30) return 'bg-gradient-to-r from-rose-500 to-red-500';
  if (v <= 49) return 'bg-gradient-to-r from-yellow-500 to-amber-500';
  if (v <= 69) return 'bg-gradient-to-r from-green-500 to-emerald-500';
  return 'bg-gradient-to-r from-emerald-500 to-green-600';
};

const ProbabilityCell: React.FC<{ value?: number; scale?: ScaleKey; top?: boolean }> = ({ value, scale, top }) => {
  const val = safeNum(value);
  const lvl = scale ? levelOf(scale, val) : 0;
  const badgeCls = scale ? SCALE_BADGE[lvl] : getColorClass(val);
  const barCls = scale ? SCALE_BAR[lvl] : getBarColor(val);
  const barW = scale ? barWidth(scale, val) : val;
  return (
    <div className="flex flex-col items-center justify-center min-w-[80px]">
      <div className="relative">
        <div className={`px-4 py-1.5 rounded-lg border font-black text-sm mb-1.5 ${badgeCls} ${top ? 'outline outline-2 outline-offset-2 outline-amber-200/30' : ''}`}>
          {Math.round(val)}%
        </div>
        {scale && hasStar(scale, val) && (
          <span
            title="Acima da média neste mercado"
            className={`absolute -top-2 -right-2 w-[18px] h-[18px] rounded-full bg-slate-950 border flex items-center justify-center text-[10px] leading-none ${lvl >= 2 ? 'border-emerald-400 text-emerald-300' : 'border-amber-400 text-amber-300'}`}
          >
            ★
          </span>
        )}
      </div>
      <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden max-w-[60px]">
        <div
          className={`h-full ${barCls} transition-all duration-700`}
          style={{ width: `${barW}%` }}
        />
      </div>
      <div className={`mt-1 text-[8px] font-black tracking-widest text-amber-200 ${top ? '' : 'invisible'}`}>▲ TOP</div>
    </div>
  );
};

type Tops = { win: number; draw: number; p1: number; btts: number; p2: number; o45: number; multi: boolean };



// Golos por jogo num período: do mais antigo (esquerda) para o mais recente (direita)
const GoalChips: React.FC<{ label: string; values: number[] }> = ({ label, values }) => (
  <div className="flex items-center gap-1.5 mt-1.5">
    <span className="text-[9px] uppercase tracking-widest text-slate-500 w-14 shrink-0">{label}</span>
    {values.map((v, i) => (
      <span
        key={i}
        className={`w-6 h-6 rounded-md border flex items-center justify-center text-xs font-black ${
          v === 0
            ? 'bg-slate-800 text-slate-500 border-slate-700'
            : v === 1
              ? 'bg-sky-900/50 text-sky-300 border-sky-700/50'
              : 'bg-emerald-600/80 text-white border-emerald-400/60'
        }`}
      >
        {v}
      </span>
    ))}
  </div>
);

const PeriodGoals: React.FC<{ s: TeamP1Stats }> = ({ s }) => {
  const seq = [...(s.seq ?? [])].reverse(); // antigo → recente
  if (seq.length === 0) return null;
  const multi = seq.filter((x) => x.f >= 2).length;
  const zero = seq.filter((x) => x.f === 0).length;
  const one = seq.filter((x) => x.f === 1).length;
  return (
    <div className="mt-1.5">
      <GoalChips label="Marcou" values={seq.map((x) => x.f)} />
      <GoalChips label="Sofreu" values={seq.map((x) => x.a)} />
      <div className="flex flex-wrap gap-x-3 mt-1.5 text-[10px] text-slate-500">
        <span>0 golos: <b className="text-slate-300">{zero}</b></span>
        <span>1 golo: <b className="text-sky-300">{one}</b></span>
        <span>2+ golos: <b className="text-emerald-300">{multi}</b></span>
        <span className="text-slate-600">· antigo → recente</span>
      </div>
    </div>
  );
};

/** Caixa "1.º período, por equipa" (usada no ecrã Jogos e nas Dicas). */
export const P1TeamsBox: React.FC<{ game: GamePrediction; homeTeam: string; awayTeam: string; showP1Win?: boolean }> = ({ game, homeTeam, awayTeam, showP1Win }) => (
  <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 space-y-3">
    <div className="text-blue-400 font-bold text-[11px] uppercase tracking-wide">1.º período, por equipa</div>
    {showP1Win && typeof game.p1WinHome === 'number' && (
      <div className="text-sm text-slate-300">
        A ganhar no fim do 1.º período:{' '}
        <b className="text-white">{teamLabel(homeTeam)} {game.p1WinHome}%</b> · empate{' '}
        <b className="text-white">{game.p1Draw}%</b> ·{' '}
        <b className="text-white">{teamLabel(awayTeam)} {game.p1WinAway}%</b>
      </div>
    )}
    {[
      { name: teamLabel(homeTeam), s: game.homeP1 },
      { name: teamLabel(awayTeam), s: game.awayP1 },
    ].map(({ name, s }) => (
      <div key={name} className="text-sm text-slate-400">
        <span className="font-bold text-slate-200">{name}</span>
        {s && s.n > 0 ? (
          <span>
            {' '}· marcou em <b className="text-white">{s.scored}/{s.n}</b> · sofreu em{' '}
            <b className="text-white">{s.conceded}/{s.n}</b> · ambas marcaram em{' '}
            <b className="text-white">{s.btts}/{s.n}</b> · prob. de marcar hoje{' '}
            <b className="text-emerald-400">{s.scoreProb}%</b>
          </span>
        ) : (
          <span> · sem dados do 1.º período</span>
        )}
        {s && s.n > 0 && <PeriodGoals s={s} />}
      </div>
    ))}
    <p className="text-[10px] text-slate-600 leading-tight">
      Contagens nos últimos jogos de cada equipa (os números da equipa e do adversário combinam-se no modelo).
    </p>
  </div>
);

/** Caixa "2.º período, por equipa" (usada no ecrã Jogos e nas Dicas). */
export const P2TeamsBox: React.FC<{ game: GamePrediction; homeTeam: string; awayTeam: string }> = ({ game, homeTeam, awayTeam }) => (
  <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 space-y-3">
    <div className="text-blue-400 font-bold text-[11px] uppercase tracking-wide">2.º período, por equipa</div>
    {[
      { name: teamLabel(homeTeam), s: game.homeP2 },
      { name: teamLabel(awayTeam), s: game.awayP2 },
    ].map(({ name, s }) => (
      <div key={name} className="text-sm text-slate-400">
        <span className="font-bold text-slate-200">{name}</span>
        {s && s.n > 0 ? (
          <span>
            {' '}· marcou em <b className="text-white">{s.scored}/{s.n}</b> · sofreu em{' '}
            <b className="text-white">{s.conceded}/{s.n}</b> · prob. de marcar hoje{' '}
            <b className="text-emerald-400">{s.scoreProb}%</b>
          </span>
        ) : (
          <span> · sem dados do 2.º período</span>
        )}
        {s && s.n > 0 && <PeriodGoals s={s} />}
      </div>
    ))}
  </div>
);

// ─── Forma das equipas: resultado de cada um dos últimos jogos ───────────────

const FormColumn: React.FC<{ abbr: string; games: FormGame[] }> = ({ abbr, games }) => {
  const wins = games.filter((g) => g.res === 'W').length;
  return (
    <div className="flex-1 min-w-0 space-y-1.5">
      <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest mb-1">
        <span className="text-white">{teamLabel(abbr)}</span>
        <span className="text-slate-400">{wins}V · {games.length - wins}D</span>
      </div>
      {games.map((g, i) => {
        const win = g.res === 'W';
        const ownHome = g.home === abbr;
        const ownScore = ownHome ? g.homeScore : g.awayScore;
        const oppScore = ownHome ? g.awayScore : g.homeScore;
        return (
          <div key={`${g.date}-${i}`} className="flex items-center gap-2">
            <img src={getLogoUrl(g.home)} alt={g.home} className="w-7 h-7 object-contain shrink-0"
              onError={(e) => { if (!retryLightLogo(e.currentTarget)) { e.currentTarget.src = FALLBACK_LOGO; } }} />
            <div
              title={`${g.date}${g.ending !== 'REG' ? ` · ${g.ending}` : ''}`}
              className={`relative flex-1 rounded-lg py-1 text-center text-sm ${win ? 'bg-emerald-600/80' : 'bg-rose-600/80'}`}
            >
              <span className={g.homeScore > g.awayScore ? 'font-black text-white' : 'text-white/60'}>{g.homeScore}</span>
              <span className="text-white/50"> - </span>
              <span className={g.awayScore > g.homeScore ? 'font-black text-white' : 'text-white/60'}>{g.awayScore}</span>
              {g.ending !== 'REG' && (
                <span className="absolute -top-1 -right-1 text-[8px] font-black bg-amber-400 text-slate-900 rounded px-1 leading-tight">{g.ending}</span>
              )}
              <span className="sr-only">{ownScore}-{oppScore}</span>
            </div>
            <img src={getLogoUrl(g.away)} alt={g.away} className="w-7 h-7 object-contain shrink-0"
              onError={(e) => { if (!retryLightLogo(e.currentTarget)) { e.currentTarget.src = FALLBACK_LOGO; } }} />
          </div>
        );
      })}
    </div>
  );
};

/** Caixa "Empates aos 60 min, por equipa" (Dicas): cada jogo recente, com os que acabaram empatados ao fim dos 60 min (foram a OT/SO) a âmbar. */
export const DrawFormBox: React.FC<{ game: GamePrediction; homeTeam: string; awayTeam: string }> = ({ game, homeTeam, awayTeam }) => {
  const cols = [
    { abbr: homeTeam, games: game.homeForm ?? [] },
    { abbr: awayTeam, games: game.awayForm ?? [] },
  ];
  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 space-y-3">
      <div className="text-indigo-400 font-bold text-[11px] uppercase tracking-wide">Empates aos 60 min, por equipa</div>
      <div className="flex flex-col md:flex-row gap-6">
        {cols.map(({ abbr, games }) => {
          const ties = games.filter((g) => g.ending !== 'REG').length;
          return (
            <div key={abbr} className="flex-1 min-w-0 space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest mb-1">
                <span className="text-white">{teamLabel(abbr)}</span>
                <span className="text-slate-400">{games.length ? <>empatou em <span className="text-amber-300">{ties}/{games.length}</span></> : 'sem dados'}</span>
              </div>
              {games.map((g, i) => {
                const tied = g.ending !== 'REG';
                return (
                  <div key={`${g.date}-${i}`} className="flex items-center gap-2">
                    <img src={getLogoUrl(g.home)} alt={g.home} className="w-7 h-7 object-contain shrink-0"
                      onError={(e) => { if (!retryLightLogo(e.currentTarget)) { e.currentTarget.src = FALLBACK_LOGO; } }} />
                    <div
                      title={`${g.date}${tied ? ` · empate aos 60 min (${g.ending})` : ''}`}
                      className={`relative flex-1 rounded-lg py-1 text-center text-sm ${tied ? 'bg-amber-500/80' : 'bg-slate-700/70'}`}
                    >
                      <span className={tied ? 'font-black text-slate-900' : 'text-white/80'}>{g.homeScore} - {g.awayScore}</span>
                      {tied && <span className="absolute -top-1 -right-1 text-[8px] font-black bg-slate-900 text-amber-300 border border-amber-400/60 rounded px-1 leading-tight">{g.ending}</span>}
                    </div>
                    <img src={getLogoUrl(g.away)} alt={g.away} className="w-7 h-7 object-contain shrink-0"
                      onError={(e) => { if (!retryLightLogo(e.currentTarget)) { e.currentTarget.src = FALLBACK_LOGO; } }} />
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
      <p className="text-[10px] text-slate-500 leading-tight">Âmbar = empatado ao fim dos 60 min (o jogo foi a prolongamento ou penáltis; o resultado mostrado é o final). Cinzento = decidido em 60 min. São os mesmos jogos que o modelo usa.</p>
    </div>
  );
};

const TeamForm: React.FC<{ home: string; away: string; homeForm: FormGame[]; awayForm: FormGame[] }> = ({ home, away, homeForm, awayForm }) => {
  const [open, setOpen] = useState(false);
  const rec = (g: FormGame[]) => `${g.filter((x) => x.res === 'W').length}V ${g.filter((x) => x.res === 'L').length}D`;
  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4">
      <button type="button" onClick={() => setOpen((v) => !v)} className="w-full flex items-center justify-between gap-3 text-left">
        <span className="text-blue-400 font-bold text-[11px] uppercase tracking-wide">Forma das equipas · últimos {Math.max(homeForm.length, awayForm.length)} jogos</span>
        <span className="flex items-center gap-3 text-[10px] font-black text-slate-300">
          <span>{teamLabel(home)} {rec(homeForm)}</span>
          <span>{teamLabel(away)} {rec(awayForm)}</span>
          <i className={`fas ${open ? 'fa-chevron-up' : 'fa-chevron-down'} text-slate-500`} />
        </span>
      </button>
      {open && (
        <>
          <div className="flex flex-col md:flex-row gap-6 mt-4">
            <FormColumn abbr={home} games={homeForm} />
            <FormColumn abbr={away} games={awayForm} />
          </div>
          <p className="text-[10px] text-slate-500 mt-3">Verde = vitória · vermelho = derrota (da equipa indicada) · OT/SO = prolongamento/penáltis. São os mesmos jogos que o modelo usa.</p>
        </>
      )}
    </div>
  );
};

// ─── Equipa (logo, nome, registo e jogos por baixo) ─────────────────────────

const TeamBlock: React.FC<{ abbr: string; strong: boolean; record?: string; games?: number; b2b?: boolean; venue?: 'home' | 'away'; venueRecord?: string; venueGames?: number }> = ({ abbr, strong, record, games, b2b, venue, venueRecord, venueGames }) => (
  <div className="flex items-center gap-2.5 shrink-0">
    <img
      src={getLogoUrl(abbr)}
      className="w-7 h-7 object-contain drop-shadow-sm shrink-0"
      alt={abbr}
      onError={(e) => { if (!retryLightLogo(e.currentTarget)) { e.currentTarget.src = FALLBACK_LOGO; } }}
    />
    <div>
      <div className={`font-black text-base leading-tight whitespace-nowrap ${strong ? 'text-white' : 'text-slate-400'}`}>{teamLabel(abbr)}</div>
      <div className="flex items-center gap-1.5 mt-1">
        <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-bold uppercase">{record || '0-0-0'}</span>
        {typeof games === 'number' && (
          <span
            title={`Estimativa baseada nos últimos ${games} jogo(s)`}
            className="text-[10px] bg-slate-800/60 text-slate-500 px-1.5 py-0.5 rounded font-bold"
          >
            {games}J
          </span>
        )}
        {b2b && (
          <span
            title="Jogou ontem (2.ª noite seguida)"
            className="text-[10px] bg-amber-500/15 text-amber-400 border border-amber-500/30 px-1.5 py-0.5 rounded font-black uppercase"
          >
            B2B
          </span>
        )}
      </div>
      {venue && venueRecord && (
        <div
          className="flex items-center gap-1.5 mt-1"
          title={`Últimos ${venueGames ?? 0} jogo(s) ${venue === 'home' ? 'em casa' : 'fora'}`}
        >
          <span className="text-[10px] bg-sky-500/10 text-sky-300 border border-sky-500/25 px-1.5 py-0.5 rounded font-bold">
            <i className={`fas ${venue === 'home' ? 'fa-home' : 'fa-plane'} mr-1 text-[9px]`}></i>
            {venueRecord}
          </span>
          <span className="text-[10px] bg-slate-800/60 text-slate-500 px-1.5 py-0.5 rounded font-bold">{venueGames ?? 0}J</span>
        </div>
      )}
    </div>
  </div>
);

// ─── Linha de jogo ───────────────────────────────────────────────────────────

const GameRow: React.FC<{ game: GamePrediction; tops: Tops }> = ({ game, tops }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Leitura segura de valores numéricos
  const winHome = safeNum(game.winProbabilityHome ?? (game as any).homeWinProb);
  const winAway = safeNum(game.winProbabilityAway ?? (game as any).awayWinProb);
  const drawProb = safeNum(game.drawTRProb ?? (game as any).drawProb);
  const over15P1 = safeNum(game.over15P1Prob);
  const bttsP1 = safeNum(game.bttsP1Prob);
  const over45 = safeNum(game.over45Prob ?? (game as any).over55Prob);

  const isHomeFav = winHome >= winAway;
  // Jogo equilibrado: nenhuma das equipas tem destaque (dados antigos, sem o campo, usam a diferença de pontos)
  const isEven = game.favorite ? game.favorite === 'even' : Math.abs(winHome - winAway) <= 2;
  const maxProb = Math.max(winHome, winAway);

  const homeTeam = game.homeTeamAbbr || game.homeTeam || '';
  const awayTeam = game.awayTeamAbbr || game.awayTeam || '';
  const favTeam = isHomeFav ? homeTeam : awayTeam;
  const dogTeam = isHomeFav ? awayTeam : homeTeam;
  const isTop = (v: number, max: number) => tops.multi && v > 0 && v === max;
  const winTop = isTop(Math.round(maxProb), tops.win);

  return (
    <>
      <tr
        onClick={() => setIsExpanded(!isExpanded)}
        className="group border-b border-slate-800/50 hover:bg-blue-500/5 transition-colors cursor-pointer"
      >
        {/* COLUNA: Jogo */}
        <td className="relative py-4 pl-4 pr-6 w-[1%] whitespace-nowrap">
          <div className="flex items-start gap-3">
            <div>
              <span className="text-[10px] font-bold text-slate-500 mb-2 flex items-center gap-1.5">
                <i className="far fa-clock"></i>
                {formatTime(game.dateTime)}
              </span>
              <div className="flex items-center gap-4 w-max">
                <TeamBlock abbr={homeTeam} strong={isEven || isHomeFav} record={game.homeRecordL10} games={game.homeGames} b2b={game.homeB2B} venue="home" venueRecord={game.homeVenueRecord} venueGames={game.homeVenueGames} />
                <span aria-label="vs" role="img" className="shrink-0 mx-1 flex flex-col items-center gap-1">
                  <svg width="26" height="26" viewBox="0 0 32 32" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="3.5" x2="19.5" y2="24.5" stroke="#f97316" strokeWidth="2.4" />
                    <line x1="5" y1="3.5" x2="7" y2="6.4" stroke="#e2e8f0" strokeWidth="3" />
                    <path d="M18.2 22.6 L21.2 26.6 Q22 28 24 28 L29 28 L29 25.6 L24.6 25.6 L22 21.4 Z" fill="#f97316" stroke="#f97316" strokeWidth="1" />
                    <line x1="27" y1="3.5" x2="12.5" y2="24.5" stroke="#fbbf24" strokeWidth="2.4" />
                    <line x1="27" y1="3.5" x2="25" y2="6.4" stroke="#e2e8f0" strokeWidth="3" />
                    <path d="M13.8 22.6 L10.8 26.6 Q10 28 8 28 L3 28 L3 25.6 L7.4 25.6 L10 21.4 Z" fill="#fbbf24" stroke="#fbbf24" strokeWidth="1" />
                  </svg>
                  <span
                    aria-hidden
                    className={`w-5 h-5 flex items-center justify-center rounded-full border transition-all duration-200 ${
                      isExpanded ? 'rotate-180 border-orange-500/60 text-orange-400 bg-orange-500/10' : 'border-slate-600 text-slate-400 group-hover:border-orange-500/50 group-hover:text-orange-400'
                    }`}
                  >
                    <svg width="9" height="9" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="2,3.5 5,6.5 8,3.5" />
                    </svg>
                  </span>
                </span>
                <TeamBlock abbr={awayTeam} strong={isEven || !isHomeFav} record={game.awayRecordL10} games={game.awayGames} b2b={game.awayB2B} venue="away" venueRecord={game.awayVenueRecord} venueGames={game.awayVenueGames} />
              </div>
            </div>
          </div>
        </td>

        {/* COLUNA: Prob. Vitória (favorito em pílula, barra e o outro lado por baixo) */}
        <td className="py-4 pl-3 pr-6">
          <div className="flex flex-col items-stretch gap-1.5 w-[130px]">
            <div className="relative">
              <div className={`flex items-center justify-center gap-2 px-2.5 py-1.5 rounded-lg border font-black text-sm ${getColorClass(maxProb)} ${winTop ? 'outline outline-2 outline-offset-2 outline-amber-200/30' : ''}`}>
                <img
                  src={getLogoUrl(favTeam)}
                  className="w-5 h-5 object-contain shrink-0"
                  alt={favTeam}
                  onError={(e) => { if (!retryLightLogo(e.currentTarget)) { e.currentTarget.src = FALLBACK_LOGO; } }}
                />
                {Math.round(maxProb)}%
              </div>
              {winHasStar(Math.round(maxProb)) && (
                <span
                  title="Acima da média neste mercado"
                  className="absolute -top-2 -right-2 w-[18px] h-[18px] rounded-full bg-slate-950 border border-emerald-400 text-emerald-300 flex items-center justify-center text-[10px] leading-none"
                >
                  ★
                </span>
              )}
            </div>

            <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-700 ${
                  maxProb <= 30 ? 'bg-rose-500' :
                  maxProb <= 49 ? 'bg-amber-500' :
                  maxProb <= 69 ? 'bg-green-500' :
                  'bg-emerald-500'
                }`}
                style={{ width: `${maxProb}%` }}
              />
            </div>

            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 whitespace-nowrap">
              <img
                src={getLogoUrl(dogTeam)}
                className="w-3.5 h-3.5 object-contain shrink-0 opacity-80"
                alt={dogTeam}
                onError={(e) => { if (!retryLightLogo(e.currentTarget)) { e.currentTarget.src = FALLBACK_LOGO; } }}
              />
              {teamLabel(dogTeam)} {100 - Math.round(maxProb)}%
            </div>
            {winTop && <div className="text-[8px] font-black tracking-widest text-amber-200 text-center">▲ TOP</div>}
          </div>
        </td>

        {/* COLUNAS: Probabilidades */}
        <td className="py-4 text-center"><ProbabilityCell value={drawProb} scale="draw" top={isTop(drawProb, tops.draw)} /></td>
        <td className="py-4 text-center"><ProbabilityCell value={over15P1} scale="p1" top={isTop(over15P1, tops.p1)} /></td>
        <td className="py-4 text-center"><ProbabilityCell value={bttsP1} scale="btts" top={isTop(bttsP1, tops.btts)} /></td>
        <td className="py-4 text-center">
          {typeof game.over15P2Prob === 'number' ? <ProbabilityCell value={game.over15P2Prob} scale="p2" top={isTop(game.over15P2Prob, tops.p2)} /> : <span className="text-slate-700">–</span>}
        </td>
        <td className="py-4 text-center pr-4"><ProbabilityCell value={over45} scale="o45" top={isTop(over45, tops.o45)} /></td>
      </tr>

      {/* PAINEL EXPANDIDO */}
      {isExpanded && (
        <tr className="bg-slate-900/40 border-b border-slate-800">
          <td colSpan={7} className="p-6 space-y-4">

            {/* Resumo */}
            <div className="text-sm text-slate-300">
              <span className="text-blue-500 font-black uppercase mr-2">Resumo:</span>
              <span className="italic text-slate-400">{game.analysisSummary || (game as any).analysis || 'Sem resumo disponível.'}</span>
            </div>

            {/* Forma das equipas */}
            {((game.homeForm?.length ?? 0) > 0 || (game.awayForm?.length ?? 0) > 0) && (
              <TeamForm home={homeTeam} away={awayTeam} homeForm={game.homeForm ?? []} awayForm={game.awayForm ?? []} />
            )}

            {/* Estimativas do modelo */}
            {(game.scoreGuess || game.homeP1) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 space-y-2">
                  <div className="text-blue-400 font-bold text-[11px] uppercase tracking-wide">Palpite do modelo</div>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-slate-300">
                    {game.scoreGuess && (
                      <span>
                        Resultado: <b className="text-white">{teamLabel(homeTeam)} {game.scoreGuess} {teamLabel(awayTeam)}</b>
                        {game.favorite === 'even' && <span className="ml-2 text-slate-500 text-xs">(jogo equilibrado, decide-se no prolongamento)</span>}
                      </span>
                    )}
                    {typeof game.totalLine === 'number' && (
                      <span>
                        Total: <b className="text-white">{game.totalLine.toFixed(1)}</b> golos
                      </span>
                    )}
                  </div>
                  {typeof game.p1WinHome === 'number' && (
                    <div className="text-sm text-slate-300">
                      A ganhar no fim do 1.º período:{' '}
                      <b className="text-white">{teamLabel(homeTeam)} {game.p1WinHome}%</b> · empate{' '}
                      <b className="text-white">{game.p1Draw}%</b> ·{' '}
                      <b className="text-white">{teamLabel(awayTeam)} {game.p1WinAway}%</b>
                    </div>
                  )}
                </div>

                <P1TeamsBox game={game} homeTeam={homeTeam} awayTeam={awayTeam} />
              </div>
            )}

            {/* 2.º período */}
            {game.homeP2 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-start-2">
                  <P2TeamsBox game={game} homeTeam={homeTeam} awayTeam={awayTeam} />
                </div>
              </div>
            )}

            {/* Lesões */}
            <div className="grid grid-cols-2 gap-6 text-sm">
              <div>
                <div className="text-rose-400 font-bold mb-2 text-[11px] uppercase tracking-wide">
                  Lesões {teamLabel(homeTeam)}
                  {(game.injuryAdj?.home ?? 0) >= 0.05 && (
                    <span className="ml-2 text-amber-400 normal-case">· ajuste −{game.injuryAdj!.home.toFixed(2)} golos/jogo</span>
                  )}
                </div>
                {game.injuries?.home?.length > 0
                  ? <ul className="space-y-1 text-slate-400">
                      {game.injuries.home.map((inj, i) => <li key={i}>• {inj}</li>)}
                    </ul>
                  : <p className="text-slate-600 text-[11px]">Sem lesões registadas</p>
                }
              </div>
              <div>
                <div className="text-rose-400 font-bold mb-2 text-[11px] uppercase tracking-wide">
                  Lesões {teamLabel(awayTeam)}
                  {(game.injuryAdj?.away ?? 0) >= 0.05 && (
                    <span className="ml-2 text-amber-400 normal-case">· ajuste −{game.injuryAdj!.away.toFixed(2)} golos/jogo</span>
                  )}
                </div>
                {game.injuries?.away?.length > 0
                  ? <ul className="space-y-1 text-slate-400">
                      {game.injuries.away.map((inj, i) => <li key={i}>• {inj}</li>)}
                    </ul>
                  : <p className="text-slate-600 text-[11px]">Sem lesões registadas</p>
                }
              </div>
            </div>

          </td>
        </tr>
      )}
    </>
  );
};

// ─── Tabela principal ────────────────────────────────────────────────────────

const GameTable: React.FC<Props> = ({ predictions, totalGames }) => {
  const gamesList = predictions || [];
  const maxOf = (f: (g: GamePrediction) => number) => Math.max(0, ...gamesList.map(f));
  const tops: Tops = {
    win: maxOf((g) => Math.round(Math.max(safeNum(g.winProbabilityHome), safeNum(g.winProbabilityAway)))),
    draw: maxOf((g) => safeNum(g.drawTRProb ?? (g as any).drawProb)),
    p1: maxOf((g) => safeNum(g.over15P1Prob)),
    btts: maxOf((g) => safeNum(g.bttsP1Prob)),
    p2: maxOf((g) => safeNum(g.over15P2Prob)),
    o45: maxOf((g) => safeNum(g.over45Prob ?? (g as any).over55Prob)),
    multi: gamesList.length > 1,
  };

  return (
    <div className="space-y-8 pb-8">

      {/* Cabeçalho de secção com contador */}
      <div className="flex items-center gap-3">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          Jogos Agendados
        </span>
        <span className="ml-auto text-[10px] text-slate-600 font-bold">
          {gamesList.length} {gamesList.length === 1 ? 'jogo' : 'jogos'}
          {typeof totalGames === 'number' && totalGames > gamesList.length ? ` (de ${totalGames} hoje)` : ''}
        </span>
      </div>

      {/* Legenda */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-semibold text-slate-400">
        <span className="flex items-center gap-1.5"><span className="text-amber-300 text-xs">★</span> acima da média do mercado</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded border border-rose-500/60 bg-rose-500/30"></span>abaixo</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded border border-amber-500/60 bg-amber-500/30"></span>normal</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded border border-green-500/60 bg-green-500/30"></span>acima</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded border border-emerald-400/70 bg-emerald-400/40"></span>muito acima</span>
        <span className="flex items-center gap-1.5"><span className="font-black tracking-widest text-amber-200 text-[9px]">▲ TOP</span> valor mais alto do dia na coluna</span>
      </div>

      {/* Estado vazio */}
      {gamesList.length === 0 ? (
        <div className="w-full rounded-2xl border border-slate-800 bg-slate-800/20 py-16 text-center">
          <p className="text-slate-500 text-sm">Sem jogos disponíveis para esta data.</p>
        </div>
      ) : (
        <div className="w-full overflow-x-auto [@media(min-width:1040px)]:overflow-visible rounded-2xl border border-slate-800 bg-slate-800/20 shadow-2xl">
          <table className="w-full text-left border-collapse min-w-[990px]">
            <thead>
              <tr>
                <th className="sticky top-0 z-20 bg-slate-900 shadow-[inset_0_-1px_0_#334155,0_0_0_0.5px_#0f172a] first:rounded-tl-2xl last:rounded-tr-2xl py-4 pl-4 pr-4 w-[1%] text-[10px] font-black text-slate-300 uppercase tracking-widest">
                  Jogo
                </th>
                <th className="sticky top-0 z-20 bg-slate-900 shadow-[inset_0_-1px_0_#334155,0_0_0_0.5px_#0f172a] first:rounded-tl-2xl last:rounded-tr-2xl py-4 pl-3 pr-6 w-[1%] text-left text-[10px] font-black text-slate-300 uppercase tracking-widest">
                  Prob. Vitória
                </th>
                <th className="sticky top-0 z-20 bg-slate-900 shadow-[inset_0_-1px_0_#334155,0_0_0_0.5px_#0f172a] first:rounded-tl-2xl last:rounded-tr-2xl py-4 text-center text-[10px] font-black text-slate-300 uppercase tracking-widest">
                  Empate OT
                  <span className="block mt-1 text-[10px] font-bold tracking-normal text-slate-300">(22%)</span>
                </th>
                <th className="sticky top-0 z-20 bg-slate-900 shadow-[inset_0_-1px_0_#334155,0_0_0_0.5px_#0f172a] first:rounded-tl-2xl last:rounded-tr-2xl py-4 text-center text-[10px] font-black text-slate-300 uppercase tracking-widest">
                  1ºP &gt; 1.5
                  <span className="block mt-1 text-[10px] font-bold tracking-normal text-slate-300">(48%)</span>
                </th>
                <th className="sticky top-0 z-20 bg-slate-900 shadow-[inset_0_-1px_0_#334155,0_0_0_0.5px_#0f172a] first:rounded-tl-2xl last:rounded-tr-2xl py-4 text-center text-[10px] font-black text-slate-300 uppercase tracking-widest">
                  1ºP BTTS
                  <span className="block mt-1 text-[10px] font-bold tracking-normal text-slate-300">(31%)</span>
                </th>
                <th className="sticky top-0 z-20 bg-slate-900 shadow-[inset_0_-1px_0_#334155,0_0_0_0.5px_#0f172a] first:rounded-tl-2xl last:rounded-tr-2xl py-4 text-center text-[10px] font-black text-slate-300 uppercase tracking-widest">
                  2ºP &gt; 1.5
                  <span className="block mt-1 text-[10px] font-bold tracking-normal text-slate-300">(62%)</span>
                </th>
                <th className="sticky top-0 z-20 bg-slate-900 shadow-[inset_0_-1px_0_#334155,0_0_0_0.5px_#0f172a] first:rounded-tl-2xl last:rounded-tr-2xl py-4 text-center pr-4 text-[10px] font-black text-slate-300 uppercase tracking-widest">
                  Jogo &gt; 4.5
                  <span className="block mt-1 text-[10px] font-bold tracking-normal text-slate-300">(72%)</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {gamesList.map((game, idx) => (
                <GameRow key={game.id ?? idx} game={game} tops={tops} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default GameTable;
