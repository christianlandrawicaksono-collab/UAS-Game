import React from 'react';
import { BookOpen, CheckCircle2, Target, X } from 'lucide-react';
import type { GameMetadata } from '../types/game';

interface GuideModalProps {
  game: GameMetadata;
  isOpen: boolean;
  onClose: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({ game, isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <button
          onClick={onClose}
          aria-label="Tutup panduan"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-4 flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${game.accentGradient} text-white shadow-lg`}
          >
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Panduan Singkat & Materi
            </p>
            <h2 className="text-xl font-bold text-white">{game.title}</h2>
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4">
            <div className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-indigo-300">
              <Target className="h-4 w-4" />
              Tujuan Pembelajaran (Serious Goal)
            </div>
            <p className="text-sm leading-relaxed text-slate-200">{game.seriousGoal}</p>
          </div>

          <div>
            <h3 className="mb-2.5 text-sm font-semibold uppercase tracking-wider text-slate-300">
              Cara Bermain
            </h3>
            <ol className="space-y-2">
              {game.guideSteps.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 rounded-lg bg-slate-800/60 p-3 text-sm text-slate-200"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-700 text-xs font-bold text-white">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <h3 className="mb-2.5 text-sm font-semibold uppercase tracking-wider text-slate-300">
              Tingkatan Level (1 – 3)
            </h3>
            <div className="space-y-2">
              {game.levels.map((lvl) => (
                <div
                  key={lvl.level}
                  className="flex items-start gap-2.5 rounded-lg border border-slate-800 bg-slate-950/60 p-3"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Level {lvl.level}: {lvl.title}
                    </p>
                    <p className="text-xs text-slate-400">{lvl.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            Mengerti, Mulai Bermain
          </button>
        </div>
      </div>
    </div>
  );
};
