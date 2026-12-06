export type GameId =
  | 'cybershield'
  | 'ecosort'
  | 'algopath'
  | 'finsmart'
  | 'nutribalance';

export type LevelNumber = 1 | 2 | 3;

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface LevelMeta {
  level: LevelNumber;
  title: string;
  description: string;
}

export interface LeaderboardEntry {
  name: string;
  score: number;
  isPlayer?: boolean;
  updatedAt: string;
}

export interface GameMetadata {
  id: GameId;
  title: string;
  subtitle: string;
  category: string;
  seriousGoal: string;
  mechanic: string;
  accentGradient: string;
  accentBadge: string;
  guideSteps: string[];
  levels: LevelMeta[];
  badges: BadgeDef[];
  defaultLeaderboard: LeaderboardEntry[];
}

export interface GameProgress {
  unlockedLevel: LevelNumber;
  completedLevels: LevelNumber[];
  highScores: Record<LevelNumber, number>;
  stars: Record<LevelNumber, number>;
  earnedBadges: string[];
}

export interface PlayerStoreState {
  playerName: string;
  games: Record<GameId, GameProgress>;
}
