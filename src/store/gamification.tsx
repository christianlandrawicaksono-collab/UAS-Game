import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { GAMES_MAP } from '../data/gamesCatalog';
import type {
  GameId,
  GameProgress,
  LeaderboardEntry,
  LevelNumber,
  PlayerStoreState
} from '../types/game';

const STORAGE_KEY = 'uas_serious_games_v1';

function createEmptyGameProgress(): GameProgress {
  return {
    unlockedLevel: 1,
    completedLevels: [],
    highScores: { 1: 0, 2: 0, 3: 0 },
    stars: { 1: 0, 2: 0, 3: 0 },
    earnedBadges: []
  };
}

function createInitialState(): PlayerStoreState {
  return {
    playerName: 'Player 1',
    games: {
      cybershield: createEmptyGameProgress(),
      ecosort: createEmptyGameProgress(),
      algopath: createEmptyGameProgress(),
      finsmart: createEmptyGameProgress(),
      nutribalance: createEmptyGameProgress()
    }
  };
}

function loadState(): PlayerStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<PlayerStoreState>;
    const initial = createInitialState();
    return {
      playerName: parsed.playerName?.trim() || initial.playerName,
      games: {
        cybershield: { ...initial.games.cybershield, ...parsed.games?.cybershield },
        ecosort: { ...initial.games.ecosort, ...parsed.games?.ecosort },
        algopath: { ...initial.games.algopath, ...parsed.games?.algopath },
        finsmart: { ...initial.games.finsmart, ...parsed.games?.finsmart },
        nutribalance: { ...initial.games.nutribalance, ...parsed.games?.nutribalance }
      }
    };
  } catch {
    return createInitialState();
  }
}

interface GamificationContextValue {
  state: PlayerStoreState;
  setPlayerName: (name: string) => void;
  completeLevel: (
    gameId: GameId,
    level: LevelNumber,
    score: number,
    stars: number,
    badgeIds?: string[]
  ) => string[];
  getGameTotalScore: (gameId: GameId) => number;
  getGlobalStats: () => {
    totalScore: number;
    completedLevelsCount: number;
    totalLevelsCount: number;
    earnedBadgesCount: number;
    totalBadgesCount: number;
    completedGamesCount: number;
  };
  getLeaderboard: (gameId: GameId) => LeaderboardEntry[];
  resetAllProgress: () => void;
}

const GamificationContext = createContext<GamificationContextValue | null>(null);

export const GamificationProvider: React.FC<{ children: React.ReactNode }> = ({
  children
}) => {
  const [state, setState] = useState<PlayerStoreState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [state]);

  const setPlayerName = useCallback((name: string) => {
    const cleaned = name.trim().slice(0, 24) || 'Player 1';
    setState((prev) => ({ ...prev, playerName: cleaned }));
  }, []);

  const completeLevel = useCallback(
    (
      gameId: GameId,
      level: LevelNumber,
      score: number,
      stars: number,
      badgeIds: string[] = []
    ): string[] => {
      let newlyUnlocked: string[] = [];

      setState((prev) => {
        const current = prev.games[gameId];
        const nextCompleted = current.completedLevels.includes(level)
          ? current.completedLevels
          : ([...current.completedLevels, level].sort() as LevelNumber[]);

        const nextUnlocked =
          level === 1 && current.unlockedLevel < 2
            ? 2
            : level === 2 && current.unlockedLevel < 3
              ? 3
              : current.unlockedLevel;

        const clampedStars = Math.max(1, Math.min(3, stars));
        const nextHighScores = {
          ...current.highScores,
          [level]: Math.max(current.highScores[level] || 0, Math.round(score))
        };
        const nextStars = {
          ...current.stars,
          [level]: Math.max(current.stars[level] || 0, clampedStars)
        };

        // Auto-grant milestone badge based on level completion from catalog
        const autoBadges = [...badgeIds];
        const catalogBadges = GAMES_MAP[gameId].badges;
        if (level === 1 && catalogBadges[0]) autoBadges.push(catalogBadges[0].id);
        if (level === 2 && catalogBadges[1]) autoBadges.push(catalogBadges[1].id);
        if (
          nextCompleted.includes(1) &&
          nextCompleted.includes(2) &&
          nextCompleted.includes(3) &&
          catalogBadges[2]
        ) {
          autoBadges.push(catalogBadges[2].id);
        }

        const uniqueNew = Array.from(new Set(autoBadges)).filter(
          (id) => !current.earnedBadges.includes(id)
        );
        newlyUnlocked = uniqueNew;

        return {
          ...prev,
          games: {
            ...prev.games,
            [gameId]: {
              unlockedLevel: nextUnlocked,
              completedLevels: nextCompleted,
              highScores: nextHighScores,
              stars: nextStars,
              earnedBadges: [...current.earnedBadges, ...uniqueNew]
            }
          }
        };
      });

      return newlyUnlocked;
    },
    []
  );

  const getGameTotalScore = useCallback(
    (gameId: GameId) => {
      const g = state.games[gameId];
      return (g.highScores[1] || 0) + (g.highScores[2] || 0) + (g.highScores[3] || 0);
    },
    [state.games]
  );

  const getGlobalStats = useCallback(() => {
    const gameIds = Object.keys(state.games) as GameId[];
    let totalScore = 0;
    let completedLevelsCount = 0;
    let earnedBadgesCount = 0;
    let completedGamesCount = 0;

    for (const id of gameIds) {
      const g = state.games[id];
      totalScore +=
        (g.highScores[1] || 0) + (g.highScores[2] || 0) + (g.highScores[3] || 0);
      completedLevelsCount += g.completedLevels.length;
      earnedBadgesCount += g.earnedBadges.length;
      if (g.completedLevels.length === 3) {
        completedGamesCount += 1;
      }
    }

    return {
      totalScore,
      completedLevelsCount,
      totalLevelsCount: gameIds.length * 3,
      earnedBadgesCount,
      totalBadgesCount: gameIds.length * 3,
      completedGamesCount
    };
  }, [state.games]);

  const getLeaderboard = useCallback(
    (gameId: GameId): LeaderboardEntry[] => {
      const defaults = GAMES_MAP[gameId].defaultLeaderboard;
      const playerScore = getGameTotalScore(gameId);
      const playerEntry: LeaderboardEntry = {
        name: state.playerName,
        score: playerScore,
        isPlayer: true,
        updatedAt: new Date().toISOString().slice(0, 10)
      };

      return [...defaults, playerEntry].sort((a, b) => b.score - a.score);
    },
    [getGameTotalScore, state.playerName]
  );

  const resetAllProgress = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
  }, []);

  return (
    <GamificationContext.Provider
      value={{
        state,
        setPlayerName,
        completeLevel,
        getGameTotalScore,
        getGlobalStats,
        getLeaderboard,
        resetAllProgress
      }}
    >
      {children}
    </GamificationContext.Provider>
  );
};

export function useGamification() {
  const ctx = useContext(GamificationContext);
  if (!ctx) {
    throw new Error('useGamification must be used inside GamificationProvider');
  }
  return ctx;
}
