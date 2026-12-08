import React from 'react';
import { CheckCircle2, Target, X } from 'lucide-react';
import type { GameMetadata } from '../types/game';
import { playClick } from '../utils/sound';
import { GameArt } from './GameArt';

interface GuideModalProps {
  game: GameMetadata;
  isOpen: boolean;
  onClose: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({
  game,
  isOpen,
  onClose
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#16203A]/55 p-4 backdrop-blur-xs">
      <div className="animate-pop tactile-card relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl p-6">
        <button
          type="button"
          onClick={() => {
            playClick();
            onClose();
          }}
          aria-label="Tutup panduan"
          className="tactile-btn absolute right-4 top-4 rounded-xl bg-slate-100 p-2 text-[#16203A]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-5 flex items-center gap-4">
          <GameArt gameId={game.id} className="h-16 w-16 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-[#52607D]">
              Panduan bermain
            </p>
            <h2 className="text-2xl font-bold text-[#16203A]">{game.title}</h2>
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl border-2 border-[#16203A] bg-blue-50 p-4">
            <div className="mb-1.5 flex items-center gap-2 text-sm font-bold text-blue-900">
              <Target className="h-4 w-4 text-blue-600" />
              Tujuan pembelajaran
            </div>
            <p className="text-sm leading-relaxed text-[#16203A]">
              {game.seriousGoal}
            </p>
          </div>

          <div>
            <h3 className="mb-2.5 text-base font-bold text-[#16203A]">
              Langkah bermain
            </h3>
            <ol className="space-y-2">
              {game.guideSteps.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-2xl border-2 border-slate-200 bg-slate-50 p-3 text-sm text-[#16203A]"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#16203A] bg-amber-300 text-xs font-extrabold text-[#16203A]">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <h3 className="mb-2.5 text-base font-bold text-[#16203A]">
              Tiga tingkat kesulitan
            </h3>
            <div className="space-y-2">
              {game.levels.map((lvl) => (
                <div
                  key={lvl.level}
                  className="flex items-start gap-2.5 rounded-2xl border-2 border-slate-200 bg-white p-3"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div>
                    <p className="text-sm font-bold text-[#16203A]">
                      Level {lvl.level}: {lvl.title}
                    </p>
                    <p className="text-xs text-[#52607D]">{lvl.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={() => {
              playClick();
              onClose();
            }}
            className="tactile-btn rounded-2xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white"
          >
            Siap bermain
          </button>
        </div>
      </div>
    </div>
  );
};
