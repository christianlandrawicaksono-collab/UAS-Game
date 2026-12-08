import React, { useState } from 'react';
import { Award, Medal, Trophy, X } from 'lucide-react';
import { useGamification } from '../store/gamification';
import type { GameMetadata } from '../types/game';
import { playClick, playPop } from '../utils/sound';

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
  const [saved, setSaved] = useState(false);

  if (!isOpen) return null;

  const entries = getLeaderboard(game.id);
  const earnedBadges = state.games[game.id].earnedBadges;

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    setPlayerName(nameInput);
    playPop();
    setSaved(true);
    setTimeout(() => setSaved(false), 1600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#16203A]/55 p-4 backdrop-blur-xs">
      <div className="animate-pop tactile-card relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl p-6">
        <button
          type="button"
          onClick={() => {
            playClick();
            onClose();
          }}
          aria-label="Tutup peringkat"
          className="tactile-btn absolute right-4 top-4 rounded-xl bg-slate-100 p-2 text-[#16203A]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#16203A] bg-amber-300 text-[#16203A]">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#52607D]">
              Papan peringkat dan badge
            </p>
            <h2 className="text-2xl font-bold text-[#16203A]">{game.title}</h2>
          </div>
        </div>

        <form onSubmit={handleSaveName} className="mb-5 flex gap-2">
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            maxLength={24}
            placeholder="Ketik nama kamu"
            className="flex-1 rounded-2xl border-2 border-[#16203A] bg-slate-50 px-3.5 py-2 text-sm font-semibold text-[#16203A] outline-none focus:bg-white"
          />
          <button
            type="submit"
            className="tactile-btn rounded-2xl bg-blue-600 px-4 py-2 text-xs font-bold text-white"
          >
            {saved ? 'Tersimpan' : 'Simpan nama'}
          </button>
        </form>

        <div className="mb-6">
          <h3 className="mb-2.5 flex items-center gap-2 text-sm font-bold text-[#16203A]">
            <Medal className="h-4 w-4 text-amber-600" />
            Peringkat skor lokal
          </h3>
          <div className="space-y-2">
            {entries.map((entry, idx) => (
              <div
                key={`${entry.name}-${idx}`}
                className={`flex items-center justify-between rounded-2xl border-2 px-4 py-2.5 text-sm ${
                  entry.isPlayer
                    ? 'border-[#16203A] bg-blue-100 font-bold text-[#16203A]'
                    : 'border-slate-200 bg-slate-50 text-[#16203A]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#16203A] text-xs font-extrabold ${
                      idx === 0
                        ? 'bg-amber-300 text-[#16203A]'
                        : idx === 1
                          ? 'bg-slate-200 text-[#16203A]'
                          : idx === 2
                            ? 'bg-orange-300 text-[#16203A]'
                            : 'bg-white text-[#52607D]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span>
                    {entry.name}
                    {entry.isPlayer && (
                      <span className="ml-2 rounded-lg border border-[#16203A] bg-white px-2 py-0.5 text-[11px] font-bold text-blue-700">
                        Kamu
                      </span>
                    )}
                  </span>
                </div>
                <span className="font-bold text-amber-700">
                  {entry.score} poin
                </span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-2.5 flex items-center gap-2 text-sm font-bold text-[#16203A]">
            <Award className="h-4 w-4 text-emerald-600" />
            Koleksi badge ({earnedBadges.length} dari {game.badges.length})
          </h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {game.badges.map((badge) => {
              const unlocked = earnedBadges.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`rounded-2xl border-2 p-3 text-center transition ${
                    unlocked
                      ? 'border-[#16203A] bg-emerald-50 shadow-[0_3px_0_#16203A]'
                      : 'border-slate-200 bg-slate-100 opacity-60 grayscale'
                  }`}
                >
                  <div className="mb-1 text-2xl">{badge.icon}</div>
                  <p className="text-xs font-bold text-[#16203A]">
                    {badge.title}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#52607D]">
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
