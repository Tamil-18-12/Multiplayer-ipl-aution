const {
  PLAYER_DATABASE,
  NORMALIZED_PLAYER_DB,
} = require("./player-database.js");


const DEFAULT_PLAYER_ATTRIBUTES = {
  bat: 50,
  bowl: 50,
  luck: 50,
  aggression: 50,
  consistency: 50,
  fitness: 80,
  form: 0,
  experience: 50,
  pressureHandling: 50,
  fieldingQuality: 50,
  type: "bat",
  role: "Player",
  canKeep: false,
  bowlingStyle: "pace", // 'spin' | 'pace' | 'none'
};

const TEAM_OVERALL_WEIGHTS = {
  battingPower: 0.3,
  bowlingPower: 0.27,
  allRounderImpact: 0.1,
  teamBalance: 0.18,
  squadDepth: 0.12,
  teamLuck: 0.03,
};

const BATTING_DEPTH_THRESHOLD = 55;
const REQUIRED_BATTING_OPTIONS = 7;
const REQUIRED_BOWLING_OPTIONS = 5;
const MISSING_BOWLING_PENALTY = 5;
const MISSING_WICKETKEEPER_PENALTY = 5;
const MISSING_SPINNER_PENALTY = 3;

function sanitizeRating(value) {
  if (value === null || value === undefined) return 0;
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  if (num < 0) return 0;
  if (num > 100) return 100;
  return num;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function roundToTwo(value) {
  return Number(value.toFixed(2));
}

function normalizeRole(role) {
  if (typeof role !== "string") return "";
  return role.toLowerCase().trim();
}

function validatePlayerType(type) {
  const normalized = String(type || "")
    .toLowerCase()
    .trim();
  // 'ar' is the DB shorthand for all-rounder, map to 'all'
  if (normalized === "ar" || normalized === "all") return "all";
  if (normalized === "bowl") return "bowl";
  // 'wk' — wicket-keeper, treat as batsman for skill weighting but tracked via canKeep
  if (normalized === "wk") return "bat";
  return "bat";
}

function getTeamPlayers(team) {
  if (!team) return [];
  if (Array.isArray(team)) return team;
  if (Array.isArray(team.squad)) return team.squad;
  if (Array.isArray(team.players)) return team.players;
  if (Array.isArray(team.roster)) return team.roster;
  return [];
}

function getPlayerStats(playerName) {
  const name = String(playerName || "")
    .trim()
    .toLowerCase();
  const playerFromDB = NORMALIZED_PLAYER_DB[name] || {};
  const merged = { ...DEFAULT_PLAYER_ATTRIBUTES, ...playerFromDB };
  return {
    ...merged,
    bat: sanitizeRating(merged.bat),
    bowl: sanitizeRating(merged.bowl),
    luck: sanitizeRating(merged.luck),
    type: validatePlayerType(merged.type),
    role: String(merged.role || "Player"),
  };
}

function getSafePlayerData(player) {
  if (!player || typeof player !== "object") return null;
  const dbStats = getPlayerStats(player.name || "");
  const rawType = player.type ?? player.stats?.type ?? dbStats.type ?? "bat";
  const isWK = String(rawType).toLowerCase().trim() === "wk";
  const role = String(player.role ?? player.stats?.role ?? dbStats.role ?? "Player");
  const normalizedRoleLower = normalizeRole(role);

  // Infer canKeep: explicit flag, or WK type, or role mentions keeper
  const canKeepFallback =
    isWK ||
    normalizedRoleLower.includes("wicket") ||
    normalizedRoleLower.includes("keeper") ||
    normalizedRoleLower.includes(" wk");
  const canKeep =
    player.canKeep ?? player.stats?.canKeep ?? dbStats.canKeep ?? canKeepFallback;

  // Infer bowlingStyle: explicit field, or from role keywords
  let bowlingStyle = player.bowlingStyle ?? player.stats?.bowlingStyle ?? dbStats.bowlingStyle;
  if (!bowlingStyle || bowlingStyle === "pace") {
    const spinKeywords = ["spin", "spinner", "leg spin", "off spin", "chinaman", "mystery spin", "left arm orth"];
    const hasSpin = spinKeywords.some((kw) => normalizedRoleLower.includes(kw));
    bowlingStyle = hasSpin ? "spin" : "pace";
  }

  return {
    name: String(player.name || "Unknown Player"),
    bat: sanitizeRating(player.stats?.bat ?? player.bat ?? dbStats.bat),
    bowl: sanitizeRating(player.stats?.bowl ?? player.bowl ?? dbStats.bowl),
    luck: sanitizeRating(player.stats?.luck ?? player.luck ?? dbStats.luck),
    type: validatePlayerType(rawType),
    role,
    canKeep: Boolean(canKeep),
    bowlingStyle,
  };
}

function calculateBatterRating(player) {
  const safePlayer = getSafePlayerData(player);
  if (!safePlayer) return 0;
  const batterRating = safePlayer.bat * 0.85 + safePlayer.luck * 0.15;
  return roundToTwo(clamp(batterRating, 0, 100));
}

function calculateBowlerRating(player) {
  const safePlayer = getSafePlayerData(player);
  if (!safePlayer) return 0;
  const bowlerRating = safePlayer.bowl * 0.85 + safePlayer.luck * 0.15;
  return roundToTwo(clamp(bowlerRating, 0, 100));
}

function calculateAllRounderRating(player) {
  const safePlayer = getSafePlayerData(player);
  if (!safePlayer) return 0;
  const minimumSkill = Math.min(safePlayer.bat, safePlayer.bowl);
  const maximumSkill = Math.max(safePlayer.bat, safePlayer.bowl);
  const skillBalance = minimumSkill * 0.6 + maximumSkill * 0.4;
  const rating = skillBalance * 0.85 + safePlayer.luck * 0.15;
  return roundToTwo(clamp(rating, 0, 100));
}

function calculatePlayerRating(player) {
  const safePlayer = getSafePlayerData(player);
  if (!safePlayer) return 0;
  if (safePlayer.type === "bowl") return calculateBowlerRating(safePlayer);
  if (safePlayer.type === "all") return calculateAllRounderRating(safePlayer);
  return calculateBatterRating(safePlayer);
}

function validatePlayingXI(team) {
  const players = getTeamPlayers(team)
    .map((player) => getSafePlayerData(player))
    .filter(Boolean);
  return players.slice(0, 11);
}

function calculateTeamBattingPower(team) {
  const validated = validatePlayingXI(team);
  // All 11 eligible — sort ALL players by batting skill, take top 7, average their FULL Rating
  const sorted = [...validated].sort((a, b) => b.bat - a.bat);
  const selected = sorted.slice(0, REQUIRED_BATTING_OPTIONS);
  const topBattingAverage =
    selected.length > 0
      ? selected.reduce((sum, player) => sum + calculatePlayerRating(player), 0) / selected.length
      : 0;
  return {
    selectedTopBattingOptions: selected.map((player) => player.name),
    topBattingAverage: roundToTwo(topBattingAverage),
    teamBattingPower: roundToTwo(clamp(topBattingAverage, 0, 100)),
  };
}

function calculateTeamBowlingPower(team) {
  const validated = validatePlayingXI(team);
  // All 11 eligible — sort ALL players by bowling skill, take top 5, average their FULL Rating
  const sorted = [...validated].sort((a, b) => b.bowl - a.bowl);
  const selected = sorted.slice(0, REQUIRED_BOWLING_OPTIONS);
  const topBowlingAverage =
    selected.length > 0
      ? selected.reduce((sum, player) => sum + calculatePlayerRating(player), 0) / selected.length
      : 0;
  return {
    selectedTopBowlingOptions: selected.map((player) => player.name),
    topBowlingAverage: roundToTwo(topBowlingAverage),
    teamBowlingPower: roundToTwo(clamp(topBowlingAverage, 0, 100)),
  };
}

function calculateAllRounderImpact(team) {
  const validated = validatePlayingXI(team);
  // Only 'all' type players qualify
  const allRounders = validated.filter((player) => player.type === "all");
  const sorted = [...allRounders].sort(
    (a, b) => calculatePlayerRating(b) - calculatePlayerRating(a),
  );
  const selected = sorted.slice(0, 3);
  // Zero ARs = 0 (not divide-by-zero), otherwise average only present ones
  const topAverage =
    selected.length > 0
      ? selected.reduce(
          (sum, player) => sum + calculatePlayerRating(player),
          0,
        ) / selected.length
      : 0;
  return {
    allRounderCount: allRounders.length,
    selectedTopAllRounders: selected.map((player) => player.name),
    topAllRounderAverage: roundToTwo(topAverage),
    allRounderImpact: roundToTwo(clamp(topAverage, 0, 100)),
  };
}

function calculateTeamBalance(team) {
  const validated = validatePlayingXI(team);

  // Opener-suited: role contains 'opener', 'opening', or 'top order'
  const isOpenerSuited = (p) => {
    const r = normalizeRole(p.role);
    return r.includes("opener") || r.includes("opening") || r.includes("top order");
  };
  // Middle order: role contains 'middle', 'anchor'
  const isMiddleOrder = (p) => {
    const r = normalizeRole(p.role);
    return r.includes("middle") || r.includes("anchor");
  };
  // Finisher: role contains 'finisher' or 'finish' or 'power hitter'
  const isFinisher = (p) => {
    const r = normalizeRole(p.role);
    return r.includes("finisher") || r.includes("finish") || r.includes("power hitter");
  };

  const openerCount = validated.filter(isOpenerSuited).length;
  const middleCount = validated.filter(isMiddleOrder).length;
  const finisherCount = validated.filter(isFinisher).length;

  // Checklist scoring: +34 for ≥2 openers, +33 for ≥3 middle order, +33 for ≥1 finisher
  let teamBalance = 0;
  if (openerCount >= 2) teamBalance += 34;
  if (middleCount >= 3) teamBalance += 33;
  if (finisherCount >= 1) teamBalance += 33;

  return {
    openerCount,
    middleCount,
    finisherCount,
    teamBalance: roundToTwo(clamp(teamBalance, 0, 100)),
  };
}

function calculateSquadDepth(team) {
  const validated = validatePlayingXI(team);
  // Simple average of composite Rating (luck-included) across all 11 XI players
  const total = validated.reduce(
    (sum, player) => sum + calculatePlayerRating(player),
    0,
  );
  const squadDepth = validated.length > 0 ? total / validated.length : 0;
  return {
    squadDepth: roundToTwo(clamp(squadDepth, 0, 100)),
  };
}

function calculateTeamConsistency(team) {
  const validated = validatePlayingXI(team);
  const ratings = validated.map((player) => calculatePlayerRating(player));
  const mean =
    ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;
  const variance =
    ratings.reduce((sum, rating) => sum + Math.pow(rating - mean, 2), 0) /
    ratings.length;
  const stdDev = Math.sqrt(variance);
  return roundToTwo(clamp(100 - stdDev, 0, 100));
}

function calculateTeamLuck(team) {
  const validated = validatePlayingXI(team);
  const averageLuck =
    validated.reduce((sum, player) => sum + player.luck, 0) / validated.length;
  return roundToTwo(clamp(averageLuck, 0, 100));
}

function calculateStructuralPenalties(team) {
  const validated = validatePlayingXI(team);

  // Bowling options = any player with type 'bowl' or 'all'
  const bowlingOptions = validated.filter(
    (player) => player.type === "bowl" || player.type === "all",
  ).length;
  const missingBowlingOptionsPenalty =
    Math.max(0, REQUIRED_BOWLING_OPTIONS - bowlingOptions) *
    MISSING_BOWLING_PENALTY;

  // Wicketkeeper check — use canKeep flag (set by getSafePlayerData from 'wk' type or role)
  const hasKeeper = validated.some((player) => player.canKeep === true);
  const missingWicketkeeperPenalty = hasKeeper ? 0 : MISSING_WICKETKEEPER_PENALTY;

  // Spinner check — use inferred bowlingStyle: 'spin' (set by getSafePlayerData from role keywords)
  const hasSpinner = validated.some((player) => player.bowlingStyle === "spin");
  const missingSpinnerPenalty = hasSpinner ? 0 : MISSING_SPINNER_PENALTY;

  return {
    missingBowlingOptionsPenalty,
    missingWicketkeeperPenalty,
    missingSpinnerPenalty,
    hasKeeper,
    hasSpinner,
    bowlingOptionsCount: bowlingOptions,
    totalPenalty:
      missingBowlingOptionsPenalty +
      missingWicketkeeperPenalty +
      missingSpinnerPenalty,
  };
}

function calculateTeamOverall(team) {
  const batting = calculateTeamBattingPower(team);
  const bowling = calculateTeamBowlingPower(team);
  const allRounders = calculateAllRounderImpact(team);
  const balance = calculateTeamBalance(team);
  const depth = calculateSquadDepth(team);
  const luck = calculateTeamLuck(team);
  const penalties = calculateStructuralPenalties(team);

  // Weighted sum across all 6 dimensions (weights sum to 1.00)
  const weightedTeamOverall =
    batting.teamBattingPower   * TEAM_OVERALL_WEIGHTS.battingPower     + // 30%
    bowling.teamBowlingPower   * TEAM_OVERALL_WEIGHTS.bowlingPower     + // 27%
    allRounders.allRounderImpact * TEAM_OVERALL_WEIGHTS.allRounderImpact + // 10%
    balance.teamBalance        * TEAM_OVERALL_WEIGHTS.teamBalance      + // 18%
    depth.squadDepth           * TEAM_OVERALL_WEIGHTS.squadDepth       + // 12%
    luck                       * TEAM_OVERALL_WEIGHTS.teamLuck;          //  3%

  // Apply structural penalties then clamp to [0, 100]
  const teamOverall = clamp(
    weightedTeamOverall - penalties.totalPenalty,
    0,
    100,
  );

  return {
    teamBattingPower: batting.teamBattingPower,
    teamBowlingPower: bowling.teamBowlingPower,
    allRounderImpact: allRounders.allRounderImpact,
    teamBalance: balance.teamBalance,
    squadDepth: depth.squadDepth,
    teamLuck: luck,
    structuralPenalties: penalties,
    weightedTeamOverall: roundToTwo(weightedTeamOverall),
    teamOverall: roundToTwo(teamOverall),
  };
}

function buildMatchResult(teamA, teamB) {
  const teamAName = teamA?.name || "Team 1";
  const teamBName = teamB?.name || "Team 2";
  const teamARating = calculateTeamOverall(teamA).teamOverall;
  const teamBRating = calculateTeamOverall(teamB).teamOverall;
  const winner = teamARating >= teamBRating ? teamA : teamB;
  const loser = winner === teamA ? teamB : teamA;
  const rankingGap = Math.max(
    1,
    Math.round(Math.abs(teamARating - teamBRating) / 10),
  );
  const winnerRating = winner === teamA ? teamARating : teamBRating;
  const loserRating = winner === teamA ? teamBRating : teamARating;

  return {
    t1: teamAName,
    t2: teamBName,
    score1: "TBD",
    score2: "TBD",
    winner: winner?.name || teamAName,
    winnerName: winner?.name || teamAName,
    margin: `${rankingGap} rank`,
    ratingGap: roundToTwo(Math.abs(teamARating - teamBRating)),
    winnerRating: roundToTwo(winnerRating),
    loserRating: roundToTwo(loserRating),
    details: {
      i1: {
        teamName: teamAName,
        score: 0,
        wkts: 0,
        balls: 120,
        batting: [],
        bowling: [],
      },
      i2: {
        teamName: teamBName,
        score: 0,
        wkts: 0,
        balls: 120,
        batting: [],
        bowling: [],
      },
    },
    ranking: { [teamAName]: teamARating, [teamBName]: teamBRating },
    loserName: loser?.name || teamBName,
  };
}



function simulateMatch(teamA, teamB) {
  return buildMatchResult(teamA, teamB);
}

function runFullTournament(tourneyTeams) {
  const rankedTeams = [...tourneyTeams]
    .map((team) => ({ team, rating: calculateTeamOverall(team).teamOverall }))
    .sort((a, b) => b.rating - a.rating);

  const standings = rankedTeams.map(({ team, rating }, index) => ({
    name: team.name,
    position: index + 1,
    rating,
    stats: { played: 0, won: 0, lost: 0, pts: 0 },
  }));

  const champion = standings[0] || null;
  const runnerUp = standings[1] || null;

  return {
    standings,
    pointsTable: standings,
    leagueMatches: [],
    matches: [],
    playoffs: [],
    champion: champion ? { name: champion.name, rating: champion.rating } : null,
    runnerUp: runnerUp ? { name: runnerUp.name, rating: runnerUp.rating } : null,
    winner: champion ? { name: champion.name, rating: champion.rating } : null,
    teams: tourneyTeams,
  };
}

function runLocalTournament(tourneyTeams) {
  return runFullTournament(tourneyTeams);
}

module.exports = {
  simulateMatch,
  runFullTournament,
  runLocalTournament,
  buildMatchResult,
  getPlayerStats,
  sanitizeRating,
  clamp,
  roundToTwo,
  normalizeRole,
  validatePlayerType,
  calculateBatterRating,
  calculateBowlerRating,
  calculateAllRounderRating,
  calculatePlayerRating,
  calculateTeamBattingPower,
  calculateTeamBowlingPower,
  calculateAllRounderImpact,
  calculateTeamBalance,
  calculateSquadDepth,
  calculateTeamConsistency,
  calculateTeamLuck,
  calculateStructuralPenalties,
  calculateTeamOverall,
};
