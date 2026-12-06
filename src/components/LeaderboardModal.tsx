import React, { useState } from 'react';
import { Award, Medal, Trophy, X } from 'lucide-react';
import { useGamification } from '../store/gamification';
import type { GameMetadata } from '../types/game';

interface LeaderboardModalProps {
  game: GameMetadata;
  isOpen: boolean;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  game,
  isOpen,
  onClose
}) => {
  const { state, setPlayerName, getLeaderboard } = useGamification();
  const [nameInput, setNameInput] = useState(state.playerName);

  if (!isOpen) return null;

  const entries = getLeaderboard(game.id);
  const earnedBadges = state.games[game.id].earnedBadges;

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    setPlayerName(nameInput);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <button
          onClick={onClose}
          aria-label="Tutup leaderboard"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Gamifikasi & Peringkat
            </p>
            <h2 className="text-xl font-bold text-white">{game.title}</h2>
          </div>
        </div>

        <form onSubmit={handleSaveName} className="mb-5 flex gap-2">
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            maxLength={24}
            placeholder="Nama pemain..."
            className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            className="rounded-xl bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-700"
          >
            Simpan Nama
          </button>
        </form>

        <div className="mb-6">
          <h3 className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <Medal className="h-4 w-4 text-amber-400" />
            Leaderboard Lokal
          </h3>
          <div className="space-y-2">
            {entries.map((entry, idx) => (
              <div
                key={`${entry.name}-${idx}`}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm ${
                  entry.isPlayer
                    ? 'border-indigo-500/40 bg-indigo-500/15 text-white'
                    : 'border-slate-800 bg-slate-950/60 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                      idx === 0
                        ? 'bg-amber-400 text-slate-950'
                        : idx === 1
                          ? 'bg-slate-300 text-slate-950'
                          : idx === 2
                            ? 'bg-amber-700 text-white'
                            : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span className="font-medium">
                    {entry.name}
                    {entry.isPlayer && (
                      <span className="ml-2 rounded bg-indigo-500/30 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-200">
                        KAMU
                      </span>
                    )}
                  </span>
                </div>
                <span className="font-mono font-bold text-amber-300">
                  {entry.score} pts
                </span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <Award className="h-4 w-4 text-emerald-400" />
            Koleksi Badge ({earnedBadges.length}/{game.badges.length})
          </h3>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {game.badges.map((badge) => {
              const unlocked = earnedBadges.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`rounded-xl border p-3 text-center transition ${
                    unlocked
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-slate-800 bg-slate-950/50 opacity-50 grayscale'
                  }`}
                >
                  <div className="mb-1 text-2xl">{badge.icon}</div>
                  <p className="text-xs font-bold text-white">{badge.title}</p>
                  <p className="mt-0.5 text-[11px] leading-tight text-slate-400">
                    {badge.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
