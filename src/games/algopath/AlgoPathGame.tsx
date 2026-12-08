import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Flag,
  HelpCircle,
  Play,
  Plus,
  RotateCcw,
  Square,
  Star,
  Trash2,
  X
} from 'lucide-react';
import { GameShell } from '../../components/GameShell';
import { useGamification } from '../../store/gamification';
import type { LevelNumber } from '../../types/game';
import {
  celebrateWin,
  playClick,
  playCorrect,
  playPop,
  playStep,
  playWrong
} from '../../utils/sound';
import {
  ALGO_PUZZLES,
  COMMAND_META,
  type Coord,
  type Direction,
  type ProgramBlock,
  type SimpleCommandType
} from './puzzles';

const DIR_DELTA: Record<Direction, Coord> = {
  N: { r: -1, c: 0 },
  E: { r: 0, c: 1 },
  S: { r: 1, c: 0 },
  W: { r: 0, c: -1 }
};

const DIR_ROTATION_DEG: Record<Direction, number> = {
  N: 0,
  E: 90,
  S: 180,
  W: 270
};

const TACTILE_CMD_COLORS: Record<SimpleCommandType | 'REPEAT', string> = {
  MOVE: 'bg-sky-200 text-sky-950 hover:bg-sky-300',
  LEFT: 'bg-amber-200 text-amber-950 hover:bg-amber-300',
  RIGHT: 'bg-orange-200 text-orange-950 hover:bg-orange-300',
  REPEAT: 'bg-violet-200 text-violet-950 hover:bg-violet-300',
  IF_WALL_RIGHT: 'bg-emerald-200 text-emerald-950 hover:bg-emerald-300',
  IF_WALL_LEFT: 'bg-teal-200 text-teal-950 hover:bg-teal-300'
};

function turnLeft(dir: Direction): Direction {
  const order: Direction[] = ['N', 'W', 'S', 'E'];
  return order[(order.indexOf(dir) + 1) % 4];
}

function turnRight(dir: Direction): Direction {
  const order: Direction[] = ['N', 'E', 'S', 'W'];
  return order[(order.indexOf(dir) + 1) % 4];
}

function countBlocks(blocks: ProgramBlock[]): number {
  return blocks.reduce(
    (sum, b) => sum + (b.type === 'REPEAT' ? 1 + b.children.length : 1),
    0
  );
}

interface CompiledStep {
  cmd: SimpleCommandType;
  blockId: string;
  childIdx?: number;
}

function compileProgram(blocks: ProgramBlock[]): CompiledStep[] {
  const steps: CompiledStep[] = [];
  for (const b of blocks) {
    if (b.type === 'REPEAT') {
      for (let i = 0; i < b.count; i++) {
        b.children.forEach((childCmd, childIdx) => {
          steps.push({ cmd: childCmd, blockId: b.id, childIdx });
        });
      }
    } else {
      steps.push({ cmd: b.type, blockId: b.id });
    }
  }
  return steps;
}

export const AlgoPathGame: React.FC = () => {
  const { completeLevel } = useGamification();

  const [currentLevel, setCurrentLevel] = useState<LevelNumber>(1);
  const [stageIdx, setStageIdx] = useState(0);
  const [program, setProgram] = useState<ProgramBlock[]>([]);
  const [activeRepeatId, setActiveRepeatId] = useState<string | null>(null);

  const [robotPos, setRobotPos] = useState<Coord>({ r: 4, c: 0 });
  const [robotDir, setRobotDir] = useState<Direction>('E');
  const [visitedTrail, setVisitedTrail] = useState<string[]>(['4,0']);
  const [isRunning, setIsRunning] = useState(false);
  const [activeExecStep, setActiveExecStep] = useState<{
    blockId: string;
    childIdx?: number;
  } | null>(null);

  const [runStatus, setRunStatus] = useState<{
    type: 'success' | 'error';
    message: string;
    gained?: number;
  } | null>(null);

  const [showHint, setShowHint] = useState(false);
  const [levelScore, setLevelScore] = useState(0);
  const [totalBlocksUsedInLevel, setTotalBlocksUsedInLevel] = useState(0);
  const [levelWon, setLevelWon] = useState(false);
  const [badgeToast, setBadgeToast] = useState<string[]>([]);
  const [shakeKey, setShakeKey] = useState(0);

  const levelPuzzles = useMemo(
    () => ALGO_PUZZLES.filter((p) => p.level === currentLevel),
    [currentLevel]
  );

  const puzzle = levelPuzzles[stageIdx] ?? levelPuzzles[0];
  const blocksUsed = useMemo(() => countBlocks(program), [program]);

  const timerRef = useRef<number | null>(null);

  const stopSimulation = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsRunning(false);
    setActiveExecStep(null);
  }, []);

  const resetRobotToStart = useCallback(
    (targetPuzzle = puzzle) => {
      stopSimulation();
      setRobotPos(targetPuzzle.start);
      setRobotDir(targetPuzzle.startDir);
      setVisitedTrail([`${targetPuzzle.start.r},${targetPuzzle.start.c}`]);
      setRunStatus(null);
    },
    [puzzle, stopSimulation]
  );

  const resetLevel = useCallback(
    (lvl: LevelNumber) => {
      stopSimulation();
      const firstPuzzle = ALGO_PUZZLES.find((p) => p.level === lvl)!;
      setCurrentLevel(lvl);
      setStageIdx(0);
      setProgram([]);
      setActiveRepeatId(null);
      setRobotPos(firstPuzzle.start);
      setRobotDir(firstPuzzle.startDir);
      setVisitedTrail([`${firstPuzzle.start.r},${firstPuzzle.start.c}`]);
      setRunStatus(null);
      setShowHint(false);
      setLevelScore(0);
      setTotalBlocksUsedInLevel(0);
      setLevelWon(false);
    },
    [stopSimulation]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const isWallOrOut = useCallback(
    (coord: Coord) => {
      if (
        coord.r < 0 ||
        coord.r >= puzzle.rows ||
        coord.c < 0 ||
        coord.c >= puzzle.cols
      ) {
        return true;
      }
      return puzzle.walls.some((w) => w.r === coord.r && w.c === coord.c);
    },
    [puzzle]
  );

  const handleAddCommand = (cmd: SimpleCommandType | 'REPEAT') => {
    if (isRunning || runStatus?.type === 'success') return;
    if (blocksUsed >= puzzle.maxBlocks) return;

    playPop();

    if (cmd === 'REPEAT') {
      const newId = `rep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setProgram((prev) => [
        ...prev,
        { id: newId, type: 'REPEAT', count: 3, children: [] }
      ]);
      setActiveRepeatId(newId);
      setRunStatus(null);
      return;
    }

    if (activeRepeatId) {
      const exists = program.some(
        (b) => b.id === activeRepeatId && b.type === 'REPEAT'
      );
      if (exists) {
        setProgram((prev) =>
          prev.map((b) =>
            b.id === activeRepeatId && b.type === 'REPEAT'
              ? { ...b, children: [...b.children, cmd] }
              : b
          )
        );
        setRunStatus(null);
        return;
      }
    }

    const newId = `cmd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setProgram((prev) => [...prev, { id: newId, type: cmd }]);
    setRunStatus(null);
  };

  const handleRemoveBlock = (blockId: string) => {
    if (isRunning) return;
    playClick();
    setProgram((prev) => prev.filter((b) => b.id !== blockId));
    if (activeRepeatId === blockId) {
      setActiveRepeatId(null);
    }
    setRunStatus(null);
  };

  const handleRemoveChild = (blockId: string, childIdx: number) => {
    if (isRunning) return;
    playClick();
    setProgram((prev) =>
      prev.map((b) =>
        b.id === blockId && b.type === 'REPEAT'
          ? { ...b, children: b.children.filter((_, i) => i !== childIdx) }
          : b
      )
    );
    setRunStatus(null);
  };

  const handleChangeRepeatCount = (blockId: string, delta: number) => {
    if (isRunning) return;
    playClick();
    setProgram((prev) =>
      prev.map((b) =>
        b.id === blockId && b.type === 'REPEAT'
          ? { ...b, count: Math.max(2, Math.min(15, b.count + delta)) }
          : b
      )
    );
    setRunStatus(null);
  };

  const handleRunProgram = () => {
    if (isRunning) return;
    const steps = compileProgram(program);
    if (steps.length === 0) {
      playWrong();
      setRunStatus({
        type: 'error',
        message: 'Tambahkan minimal 1 blok perintah sebelum menjalankan robot.'
      });
      return;
    }

    playClick();
    resetRobotToStart(puzzle);
    setIsRunning(true);

    let pos = { ...puzzle.start };
    let dir: Direction = puzzle.startDir;
    const trail = [`${pos.r},${pos.c}`];
    let stepIndex = 0;

    const executeNext = () => {
      if (stepIndex >= steps.length) {
        playWrong();
        setIsRunning(false);
        setActiveExecStep(null);
        setRunStatus({
          type: 'error',
          message:
            'Semua perintah selesai dijalankan, tetapi robot belum sampai ke bendera tujuan.'
        });
        return;
      }

      const current = steps[stepIndex];
      setActiveExecStep({ blockId: current.blockId, childIdx: current.childIdx });

      if (current.cmd === 'LEFT') {
        playStep();
        dir = turnLeft(dir);
        setRobotDir(dir);
      } else if (current.cmd === 'RIGHT') {
        playStep();
        dir = turnRight(dir);
        setRobotDir(dir);
      } else if (current.cmd === 'IF_WALL_RIGHT') {
        const ahead = {
          r: pos.r + DIR_DELTA[dir].r,
          c: pos.c + DIR_DELTA[dir].c
        };
        if (isWallOrOut(ahead)) {
          playStep();
          dir = turnRight(dir);
          setRobotDir(dir);
        }
      } else if (current.cmd === 'IF_WALL_LEFT') {
        const ahead = {
          r: pos.r + DIR_DELTA[dir].r,
          c: pos.c + DIR_DELTA[dir].c
        };
        if (isWallOrOut(ahead)) {
          playStep();
          dir = turnLeft(dir);
          setRobotDir(dir);
        }
      } else if (current.cmd === 'MOVE') {
        const nextPos = {
          r: pos.r + DIR_DELTA[dir].r,
          c: pos.c + DIR_DELTA[dir].c
        };
        if (isWallOrOut(nextPos)) {
          playWrong();
          setShakeKey((k) => k + 1);
          setIsRunning(false);
          setActiveExecStep(null);
          setRunStatus({
            type: 'error',
            message:
              'Robot menabrak tembok atau keluar area. Periksa arah belokan atau sensor tembok.'
          });
          return;
        }
        playStep();
        pos = nextPos;
        trail.push(`${pos.r},${pos.c}`);
        setRobotPos(pos);
        setVisitedTrail([...trail]);

        if (pos.r === puzzle.goal.r && pos.c === puzzle.goal.c) {
          playCorrect();
          setIsRunning(false);
          setActiveExecStep(null);
          const efficiencyBonus = Math.max(
            0,
            (puzzle.maxBlocks - blocksUsed) * 25
          );
          const optimalBonus = blocksUsed <= puzzle.optimalBlocks ? 60 : 0;
          const gained = 150 + efficiencyBonus + optimalBonus;

          setLevelScore((prev) => prev + gained);
          setTotalBlocksUsedInLevel((prev) => prev + blocksUsed);
          setRunStatus({
            type: 'success',
            message: `Robot mencapai tujuan dengan ${blocksUsed} blok.`,
            gained
          });
          return;
        }
      }

      stepIndex += 1;
      timerRef.current = window.setTimeout(executeNext, 240);
    };

    timerRef.current = window.setTimeout(executeNext, 180);
  };

  const handleNextStageOrFinish = () => {
    playClick();
    if (stageIdx + 1 < levelPuzzles.length) {
      const nextPuzzle = levelPuzzles[stageIdx + 1];
      setStageIdx((s) => s + 1);
      setProgram([]);
      setActiveRepeatId(null);
      setShowHint(false);
      resetRobotToStart(nextPuzzle);
    } else {
      const optimalSum = levelPuzzles.reduce(
        (sum, p) => sum + p.optimalBlocks,
        0
      );
      const diff = totalBlocksUsedInLevel - optimalSum;
      const stars = diff <= 1 ? 3 : diff <= 4 ? 2 : 1;
      const unlocked = completeLevel('algopath', currentLevel, levelScore, stars);
      if (unlocked.length > 0) {
        setBadgeToast(unlocked);
      }
      celebrateWin();
      setLevelWon(true);
    }
  };

  return (
    <GameShell
      gameId="algopath"
      currentLevel={currentLevel}
      onSelectLevel={resetLevel}
      liveScore={levelScore}
      badgeToast={badgeToast}
      onClearBadgeToast={() => setBadgeToast([])}
    >
      {/* Top Mission Banner */}
      <div className="tactile-card-soft mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-3.5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-xl border-2 border-[#16203A] bg-violet-200 px-2.5 py-0.5 text-xs font-extrabold text-violet-950">
              {puzzle.stageLabel} ({stageIdx + 1}/{levelPuzzles.length})
            </span>
            <h2 className="text-lg font-bold text-[#16203A]">{puzzle.title}</h2>
          </div>
          <p className="mt-1 text-xs font-medium text-[#52607D]">
            Konsep: <strong className="text-[#16203A]">{puzzle.concept}</strong> —{' '}
            {puzzle.description}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            playClick();
            setShowHint((h) => !h);
          }}
          className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-amber-200 px-3.5 py-2 text-xs font-bold text-[#16203A]"
        >
          <HelpCircle className="h-4 w-4" />
          {showHint ? 'Sembunyikan petunjuk' : 'Buka petunjuk'}
        </button>
      </div>

      {showHint && (
        <div className="animate-pop tactile-card-soft mb-5 rounded-2xl bg-amber-50 px-4 py-3 text-xs font-semibold text-[#16203A]">
          <strong>Petunjuk algoritma:</strong> {puzzle.hint}
        </div>
      )}

      {levelWon ? (
        <div className="animate-pop tactile-card rounded-3xl p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#16203A] bg-violet-200 text-violet-900">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h2 className="text-3xl font-bold text-[#16203A]">
            Level {currentLevel} tuntas!
          </h2>
          <p className="mt-1 text-sm font-medium text-[#52607D]">
            Seluruh misi algoritma selesai dengan total {totalBlocksUsedInLevel}{' '}
            blok perintah.
          </p>

          <div className="my-5 flex justify-center gap-2">
            {[1, 2, 3].map((s) => {
              const optimalSum = levelPuzzles.reduce(
                (sum, p) => sum + p.optimalBlocks,
                0
              );
              const diff = totalBlocksUsedInLevel - optimalSum;
              const earnedStars = diff <= 1 ? 3 : diff <= 4 ? 2 : 1;
              return (
                <Star
                  key={s}
                  className={`h-9 w-9 ${
                    s <= earnedStars
                      ? 'fill-amber-400 text-[#16203A]'
                      : 'fill-slate-200 text-slate-400'
                  }`}
                />
              );
            })}
          </div>

          <div className="mx-auto mb-6 max-w-xs rounded-2xl border-2 border-[#16203A] bg-amber-50 p-3.5">
            <p className="text-xs font-semibold text-[#52607D]">Skor level</p>
            <p className="font-display text-3xl font-bold text-amber-700">
              {levelScore}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                playClick();
                resetLevel(currentLevel);
              }}
              className="tactile-btn inline-flex items-center gap-2 rounded-2xl bg-slate-100 px-5 py-2.5 text-sm font-bold text-[#16203A]"
            >
              <RotateCcw className="h-4 w-4" />
              Main lagi
            </button>
            {currentLevel < 3 ? (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  resetLevel((currentLevel + 1) as LevelNumber);
                }}
                className="tactile-btn inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-5 py-2.5 text-sm font-bold text-white"
              >
                Lanjut ke Level {currentLevel + 1}
              </button>
            ) : (
              <Link
                to="/"
                onClick={() => playClick()}
                className="tactile-btn inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white"
              >
                Kembali ke portal
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: Blueprint Tactile Grid */}
          <div className="lg:col-span-6">
            <div
              key={shakeKey}
              className={`tactile-card rounded-3xl p-5 ${
                runStatus?.type === 'error' ? 'animate-shake' : ''
              }`}
            >
              <div className="mb-3 flex items-center justify-between text-xs font-bold text-[#52607D]">
                <span>
                  Papan arena ({puzzle.rows} × {puzzle.cols})
                </span>
                <span className="flex items-center gap-3">
                  <span className="flex items-center gap-1 text-violet-700">
                    <Bot className="h-4 w-4" /> Robot
                  </span>
                  <span className="flex items-center gap-1 text-emerald-700">
                    <Flag className="h-4 w-4" /> Tujuan
                  </span>
                </span>
              </div>

              <div
                className="mx-auto grid aspect-square max-w-[400px] gap-1.5 rounded-2xl border-2 border-[#16203A] bg-[#E8EEFF] p-2.5"
                style={{
                  gridTemplateColumns: `repeat(${puzzle.cols}, minmax(0, 1fr))`
                }}
              >
                {Array.from({ length: puzzle.rows * puzzle.cols }).map(
                  (_, idx) => {
                    const r = Math.floor(idx / puzzle.cols);
                    const c = idx % puzzle.cols;
                    const isWall = puzzle.walls.some(
                      (w) => w.r === r && w.c === c
                    );
                    const isGoal = puzzle.goal.r === r && puzzle.goal.c === c;
                    const isRobot = robotPos.r === r && robotPos.c === c;
                    const isVisited = visitedTrail.includes(`${r},${c}`);

                    return (
                      <div
                        key={`${r}-${c}`}
                        className={`relative flex items-center justify-center rounded-xl border-2 transition ${
                          isWall
                            ? 'border-[#16203A] bg-slate-700 shadow-[inset_0_-3px_0_#0f172a]'
                            : isGoal
                              ? 'border-emerald-700 bg-emerald-200'
                              : isVisited
                                ? 'border-violet-400 bg-violet-100'
                                : 'border-slate-300 bg-white'
                        }`}
                      >
                        {isWall && (
                          <div className="h-3.5 w-3.5 rounded-sm bg-slate-500/70" />
                        )}
                        {isGoal && !isRobot && (
                          <Flag className="h-6 w-6 fill-emerald-500 text-[#16203A]" />
                        )}
                        {isRobot && (
                          <div
                            className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#16203A] bg-violet-600 text-white shadow-[0_3px_0_#16203A] transition-transform duration-200"
                            style={{
                              transform: `rotate(${DIR_ROTATION_DEG[robotDir]}deg)`
                            }}
                          >
                            <span className="text-sm font-black">▲</span>
                          </div>
                        )}
                      </div>
                    );
                  }
                )}
              </div>

              {runStatus && (
                <div
                  className={`animate-pop mt-4 flex flex-col gap-3 rounded-2xl border-2 p-4 sm:flex-row sm:items-center sm:justify-between ${
                    runStatus.type === 'success'
                      ? 'border-emerald-700 bg-emerald-50'
                      : 'border-rose-700 bg-rose-50'
                  }`}
                >
                  <div className="flex items-start gap-2.5 text-xs font-semibold">
                    {runStatus.type === 'success' ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    )}
                    <div>
                      <p className="font-extrabold text-[#16203A]">
                        {runStatus.message}
                      </p>
                      {runStatus.gained !== undefined && (
                        <p className="mt-0.5 text-emerald-800">
                          +{runStatus.gained} poin (Target hemat:{' '}
                          {puzzle.optimalBlocks} blok)
                        </p>
                      )}
                    </div>
                  </div>

                  {runStatus.type === 'success' && (
                    <button
                      type="button"
                      onClick={handleNextStageOrFinish}
                      className="tactile-btn shrink-0 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
                    >
                      {stageIdx + 1 < levelPuzzles.length
                        ? 'Lanjut misi berikutnya'
                        : 'Selesaikan level'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right: Tactile Block Palette + Program Workspace */}
          <div className="flex flex-col gap-4 lg:col-span-6">
            <div className="tactile-card rounded-3xl p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#16203A]">
                  Palet blok perintah
                </h3>
                <span
                  className={`rounded-xl border-2 border-[#16203A] px-2.5 py-0.5 text-xs font-extrabold ${
                    blocksUsed >= puzzle.maxBlocks
                      ? 'bg-rose-200 text-rose-950'
                      : 'bg-slate-100 text-[#16203A]'
                  }`}
                >
                  Terpakai {blocksUsed} / {puzzle.maxBlocks} blok
                </span>
              </div>

              {activeRepeatId && (
                <div className="mb-3 flex items-center justify-between rounded-xl border-2 border-violet-700 bg-violet-100 px-3 py-1.5 text-xs font-bold text-violet-950">
                  <span>Menambahkan blok ke dalam Repeat aktif</span>
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setActiveRepeatId(null);
                    }}
                    className="underline hover:text-violet-700"
                  >
                    Keluar dari loop
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {puzzle.allowedCommands.map((cmd) => {
                  const meta = COMMAND_META[cmd];
                  const disabled =
                    isRunning ||
                    blocksUsed >= puzzle.maxBlocks ||
                    (cmd === 'REPEAT' && activeRepeatId !== null) ||
                    runStatus?.type === 'success';

                  return (
                    <button
                      key={cmd}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleAddCommand(cmd)}
                      title={meta.desc}
                      className={`tactile-btn flex items-center justify-center gap-1.5 rounded-2xl px-3 py-2.5 text-xs font-extrabold ${TACTILE_CMD_COLORS[cmd]}`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {meta.short}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="tactile-card flex flex-1 flex-col justify-between rounded-3xl p-4">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#16203A]">
                    Susunan algoritma
                  </h3>
                  <button
                    type="button"
                    disabled={isRunning || program.length === 0}
                    onClick={() => {
                      playClick();
                      setProgram([]);
                      setActiveRepeatId(null);
                      resetRobotToStart();
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#52607D] hover:text-rose-600 disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Bersihkan
                  </button>
                </div>

                {program.length === 0 ? (
                  <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs font-semibold text-[#52607D]">
                    Klik blok perintah di atas untuk menyusun langkah robot.
                  </div>
                ) : (
                  <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                    {program.map((block, idx) => {
                      if (block.type === 'REPEAT') {
                        const isTarget = activeRepeatId === block.id;
                        return (
                          <div
                            key={block.id}
                            onClick={() => {
                              if (!isRunning) {
                                playClick();
                                setActiveRepeatId(isTarget ? null : block.id);
                              }
                            }}
                            className={`cursor-pointer rounded-2xl border-2 p-3 transition ${
                              isTarget
                                ? 'border-[#16203A] bg-violet-200 ring-4 ring-violet-400/30'
                                : 'border-[#16203A] bg-violet-100'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 text-xs font-extrabold text-violet-950">
                                <span className="opacity-60">#{idx + 1}</span>
                                <span>Repeat</span>
                                <div
                                  className="inline-flex items-center rounded-xl border-2 border-[#16203A] bg-white"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <button
                                    type="button"
                                    disabled={isRunning}
                                    onClick={() =>
                                      handleChangeRepeatCount(block.id, -1)
                                    }
                                    className="px-2 py-0.5 text-[#16203A] hover:bg-slate-100"
                                  >
                                    -
                                  </button>
                                  <span className="px-2 text-blue-700">
                                    {block.count}x
                                  </span>
                                  <button
                                    type="button"
                                    disabled={isRunning}
                                    onClick={() =>
                                      handleChangeRepeatCount(block.id, 1)
                                    }
                                    className="px-2 py-0.5 text-[#16203A] hover:bg-slate-100"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>

                              <button
                                type="button"
                                disabled={isRunning}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRemoveBlock(block.id);
                                }}
                                className="rounded-lg p-1 text-violet-900 hover:bg-white/60"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <div className="mt-2 space-y-1.5 border-l-4 border-[#16203A]/25 pl-3">
                              {block.children.length === 0 ? (
                                <p className="text-xs italic text-violet-900/70">
                                  Klik blok ini lalu pilih perintah untuk diisi di dalam loop.
                                </p>
                              ) : (
                                block.children.map((child, cIdx) => {
                                  const isExecuting =
                                    activeExecStep?.blockId === block.id &&
                                    activeExecStep?.childIdx === cIdx;
                                  return (
                                    <div
                                      key={cIdx}
                                      className={`flex items-center justify-between rounded-xl border-2 border-[#16203A] px-2.5 py-1.5 text-xs font-bold ${
                                        TACTILE_CMD_COLORS[child]
                                      } ${
                                        isExecuting
                                          ? 'ring-4 ring-amber-400'
                                          : ''
                                      }`}
                                    >
                                      <span>{COMMAND_META[child].label}</span>
                                      <button
                                        type="button"
                                        disabled={isRunning}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleRemoveChild(block.id, cIdx);
                                        }}
                                        className="rounded p-0.5 hover:bg-white/60"
                                      >
                                        <X className="h-3 w-3" />
                                      </button>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        );
                      }

                      const isExecuting = activeExecStep?.blockId === block.id;
                      return (
                        <div
                          key={block.id}
                          className={`flex items-center justify-between rounded-2xl border-2 border-[#16203A] px-3 py-2 text-xs font-extrabold ${
                            TACTILE_CMD_COLORS[block.type]
                          } ${isExecuting ? 'ring-4 ring-amber-400' : ''}`}
                        >
                          <span>
                            <span className="mr-2 opacity-60">#{idx + 1}</span>
                            {COMMAND_META[block.type].label}
                          </span>
                          <button
                            type="button"
                            disabled={isRunning}
                            onClick={() => handleRemoveBlock(block.id)}
                            className="rounded p-0.5 hover:bg-white/50"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="mt-4 flex gap-2.5 border-t-2 border-slate-200 pt-4">
                {isRunning ? (
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      resetRobotToStart();
                    }}
                    className="tactile-btn flex flex-1 items-center justify-center gap-2 rounded-2xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white"
                  >
                    <Square className="h-4 w-4 fill-current" />
                    Hentikan robot
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={runStatus?.type === 'success'}
                    onClick={handleRunProgram}
                    className="tactile-btn flex flex-1 items-center justify-center gap-2 rounded-2xl bg-violet-600 px-4 py-2.5 text-sm font-bold text-white"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Jalankan robot
                  </button>
                )}

                <button
                  type="button"
                  disabled={isRunning}
                  onClick={() => {
                    playClick();
                    resetRobotToStart();
                  }}
                  className="tactile-btn inline-flex items-center gap-1.5 rounded-2xl bg-slate-100 px-4 py-2.5 text-xs font-bold text-[#16203A]"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset posisi
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </GameShell>
  );
};
