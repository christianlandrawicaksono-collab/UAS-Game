import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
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

  const [robotPos, setRobotPos] = useState<Coord>({ r: 0, c: 0 });
  const [robotDir, setRobotDir] = useState<Direction>('E');
  const [visitedTrail, setVisitedTrail] = useState<string[]>([]);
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
    setProgram((prev) => prev.filter((b) => b.id !== blockId));
    if (activeRepeatId === blockId) {
      setActiveRepeatId(null);
    }
    setRunStatus(null);
  };

  const handleRemoveChild = (blockId: string, childIdx: number) => {
    if (isRunning) return;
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
      setRunStatus({
        type: 'error',
        message: 'Tambahkan minimal 1 blok perintah sebelum menjalankan robot!'
      });
      return;
    }

    resetRobotToStart(puzzle);
    setIsRunning(true);

    let pos = { ...puzzle.start };
    let dir: Direction = puzzle.startDir;
    const trail = [`${pos.r},${pos.c}`];
    let stepIndex = 0;

    const executeNext = () => {
      if (stepIndex >= steps.length) {
        setIsRunning(false);
        setActiveExecStep(null);
        setRunStatus({
          type: 'error',
          message:
            'Semua perintah selesai dijalankan, tetapi robot belum mencapai bendera tujuan.'
        });
        return;
      }

      const current = steps[stepIndex];
      setActiveExecStep({ blockId: current.blockId, childIdx: current.childIdx });

      if (current.cmd === 'LEFT') {
        dir = turnLeft(dir);
        setRobotDir(dir);
      } else if (current.cmd === 'RIGHT') {
        dir = turnRight(dir);
        setRobotDir(dir);
      } else if (current.cmd === 'IF_WALL_RIGHT') {
        const ahead = {
          r: pos.r + DIR_DELTA[dir].r,
          c: pos.c + DIR_DELTA[dir].c
        };
        if (isWallOrOut(ahead)) {
          dir = turnRight(dir);
          setRobotDir(dir);
        }
      } else if (current.cmd === 'IF_WALL_LEFT') {
        const ahead = {
          r: pos.r + DIR_DELTA[dir].r,
          c: pos.c + DIR_DELTA[dir].c
        };
        if (isWallOrOut(ahead)) {
          dir = turnLeft(dir);
          setRobotDir(dir);
        }
      } else if (current.cmd === 'MOVE') {
        const nextPos = {
          r: pos.r + DIR_DELTA[dir].r,
          c: pos.c + DIR_DELTA[dir].c
        };
        if (isWallOrOut(nextPos)) {
          setIsRunning(false);
          setActiveExecStep(null);
          setRunStatus({
            type: 'error',
            message:
              'Robot menabrak tembok atau keluar area! Periksa arah belokan atau sensor tembok.'
          });
          return;
        }
        pos = nextPos;
        trail.push(`${pos.r},${pos.c}`);
        setRobotPos(pos);
        setVisitedTrail([...trail]);

        if (pos.r === puzzle.goal.r && pos.c === puzzle.goal.c) {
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
            message: `Berhasil! Robot mencapai tujuan dengan ${blocksUsed} blok.`,
            gained
          });
          return;
        }
      }

      stepIndex += 1;
      timerRef.current = window.setTimeout(executeNext, 250);
    };

    timerRef.current = window.setTimeout(executeNext, 200);
  };

  const handleNextStageOrFinish = () => {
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
      {/* Top Info Strip */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-violet-500/20 px-2 py-0.5 text-xs font-bold text-violet-300">
              {puzzle.stageLabel} ({stageIdx + 1}/{levelPuzzles.length})
            </span>
            <h2 className="text-base font-bold text-white">{puzzle.title}</h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Konsep: <strong className="text-slate-200">{puzzle.concept}</strong>{' '}
            — {puzzle.description}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowHint((h) => !h)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-slate-700"
        >
          <HelpCircle className="h-4 w-4" />
          {showHint ? 'Tutup Hint' : 'Lihat Hint'}
        </button>
      </div>

      {showHint && (
        <div className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          <strong>Petunjuk Algoritma:</strong> {puzzle.hint}
        </div>
      )}

      {levelWon ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/20 text-violet-400">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h2 className="text-2xl font-extrabold text-white">
            Level {currentLevel} Tuntas!
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Seluruh misi algoritma Level {currentLevel} berhasil diselesaikan
            dengan total {totalBlocksUsedInLevel} blok perintah.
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
                  className={`h-8 w-8 ${
                    s <= earnedStars
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-slate-700'
                  }`}
                />
              );
            })}
          </div>

          <div className="mx-auto mb-6 max-w-xs rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            <p className="text-xs text-slate-400">Skor Level</p>
            <p className="font-mono text-2xl font-bold text-amber-300">
              {levelScore}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => resetLevel(currentLevel)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
            >
              <RotateCcw className="h-4 w-4" />
              Main Lagi
            </button>
            {currentLevel < 3 ? (
              <button
                type="button"
                onClick={() => resetLevel((currentLevel + 1) as LevelNumber)}
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
              >
                Lanjut ke Level {currentLevel + 1}
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                Kembali ke Portal Game
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: Interactive Grid World */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
              <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
                <span>Arena Simulasi ({puzzle.rows}×{puzzle.cols})</span>
                <span className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Bot className="h-3.5 w-3.5 text-violet-400" /> Robot
                  </span>
                  <span className="flex items-center gap-1">
                    <Flag className="h-3.5 w-3.5 text-emerald-400" /> Tujuan
                  </span>
                </span>
              </div>

              <div
                className="mx-auto grid aspect-square max-w-[400px] gap-1.5 rounded-xl border border-slate-800 bg-slate-950 p-2.5"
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
                        className={`relative flex items-center justify-center rounded-lg border transition ${
                          isWall
                            ? 'border-slate-700 bg-slate-800'
                            : isGoal
                              ? 'border-emerald-500/50 bg-emerald-500/15'
                              : isVisited
                                ? 'border-violet-500/30 bg-violet-500/10'
                                : 'border-slate-800/80 bg-slate-900/70'
                        }`}
                      >
                        {isWall && (
                          <div className="h-4 w-4 rounded-sm bg-slate-600/80" />
                        )}
                        {isGoal && !isRobot && (
                          <Flag className="h-6 w-6 text-emerald-400" />
                        )}
                        {isRobot && (
                          <div
                            className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 text-white shadow-lg transition-transform duration-200"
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

              {/* Run Result Banner */}
              {runStatus && (
                <div
                  className={`mt-4 flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                    runStatus.type === 'success'
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-rose-500/40 bg-rose-500/10'
                  }`}
                >
                  <div className="flex items-start gap-2.5 text-xs">
                    {runStatus.type === 'success' ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    )}
                    <div>
                      <p
                        className={`font-bold ${
                          runStatus.type === 'success'
                            ? 'text-emerald-200'
                            : 'text-rose-200'
                        }`}
                      >
                        {runStatus.message}
                      </p>
                      {runStatus.gained !== undefined && (
                        <p className="mt-0.5 text-emerald-300">
                          +{runStatus.gained} poin (Target optimal:{' '}
                          {puzzle.optimalBlocks} blok)
                        </p>
                      )}
                    </div>
                  </div>

                  {runStatus.type === 'success' && (
                    <button
                      type="button"
                      onClick={handleNextStageOrFinish}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                    >
                      {stageIdx + 1 < levelPuzzles.length
                        ? 'Misi Berikutnya'
                        : 'Selesaikan Level'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right: Block Palette + Program Builder */}
          <div className="flex flex-col gap-4 lg:col-span-6">
            {/* Command Palette */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4">
              <div className="mb-2.5 flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Palet Blok Perintah
                </h3>
                <span
                  className={`font-mono text-xs font-bold ${
                    blocksUsed >= puzzle.maxBlocks
                      ? 'text-rose-400'
                      : 'text-slate-300'
                  }`}
                >
                  Blok: {blocksUsed} / {puzzle.maxBlocks}
                </span>
              </div>

              {activeRepeatId && (
                <div className="mb-3 flex items-center justify-between rounded-lg border border-violet-500/40 bg-violet-500/15 px-3 py-1.5 text-xs text-violet-200">
                  <span>Mode isi di dalam blok Repeat aktif</span>
                  <button
                    type="button"
                    onClick={() => setActiveRepeatId(null)}
                    className="font-bold underline hover:text-white"
                  >
                    Kembali ke Program Utama
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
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
                      className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 ${meta.color}`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {meta.short}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Program Workspace */}
            <div className="flex flex-1 flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/90 p-4">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Susunan Algoritma
                  </h3>
                  <button
                    type="button"
                    disabled={isRunning || program.length === 0}
                    onClick={() => {
                      setProgram([]);
                      setActiveRepeatId(null);
                      resetRobotToStart();
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-rose-300 disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Bersihkan
                  </button>
                </div>

                {program.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/60 p-6 text-center text-xs text-slate-500">
                    Klik blok perintah di atas untuk menyusun algoritma robot.
                  </div>
                ) : (
                  <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                    {program.map((block, idx) => {
                      if (block.type === 'REPEAT') {
                        const isTarget = activeRepeatId === block.id;
                        return (
                          <div
                            key={block.id}
                            onClick={() =>
                              !isRunning &&
                              setActiveRepeatId(isTarget ? null : block.id)
                            }
                            className={`cursor-pointer rounded-xl border p-3 transition ${
                              isTarget
                                ? 'border-violet-400 bg-violet-500/15 ring-1 ring-violet-400/50'
                                : 'border-violet-500/40 bg-violet-950/30'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 text-xs font-bold text-violet-200">
                                <span className="text-slate-500">#{idx + 1}</span>
                                <span>Repeat</span>
                                <div
                                  className="inline-flex items-center rounded-lg border border-violet-500/40 bg-slate-950"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <button
                                    type="button"
                                    disabled={isRunning}
                                    onClick={() =>
                                      handleChangeRepeatCount(block.id, -1)
                                    }
                                    className="px-2 py-0.5 text-slate-300 hover:text-white"
                                  >
                                    -
                                  </button>
                                  <span className="px-2 font-mono text-amber-300">
                                    {block.count}x
                                  </span>
                                  <button
                                    type="button"
                                    disabled={isRunning}
                                    onClick={() =>
                                      handleChangeRepeatCount(block.id, 1)
                                    }
                                    className="px-2 py-0.5 text-slate-300 hover:text-white"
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
                                className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-rose-300"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <div className="mt-2 space-y-1.5 border-l-2 border-violet-500/40 pl-3">
                              {block.children.length === 0 ? (
                                <p className="text-[11px] italic text-violet-300/70">
                                  Klik blok ini lalu pilih perintah untuk diisi di dalam loop...
                                </p>
                              ) : (
                                block.children.map((child, cIdx) => {
                                  const isExecuting =
                                    activeExecStep?.blockId === block.id &&
                                    activeExecStep?.childIdx === cIdx;
                                  return (
                                    <div
                                      key={cIdx}
                                      className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                                        COMMAND_META[child].color
                                      } ${
                                        isExecuting
                                          ? 'ring-2 ring-amber-400'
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
                                        className="text-slate-300 hover:text-white"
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

                      const isExecuting =
                        activeExecStep?.blockId === block.id;
                      return (
                        <div
                          key={block.id}
                          className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-bold ${
                            COMMAND_META[block.type].color
                          } ${isExecuting ? 'ring-2 ring-amber-400' : ''}`}
                        >
                          <span>
                            <span className="mr-2 opacity-60">#{idx + 1}</span>
                            {COMMAND_META[block.type].label}
                          </span>
                          <button
                            type="button"
                            disabled={isRunning}
                            onClick={() => handleRemoveBlock(block.id)}
                            className="rounded p-0.5 hover:bg-black/20"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Execution Controls */}
              <div className="mt-4 flex gap-2.5 border-t border-slate-800 pt-4">
                {isRunning ? (
                  <button
                    type="button"
                    onClick={() => resetRobotToStart()}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-500"
                  >
                    <Square className="h-4 w-4 fill-current" />
                    Hentikan & Reset Posisi
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={runStatus?.type === 'success'}
                    onClick={handleRunProgram}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-bold text-white shadow-md hover:bg-violet-500 disabled:opacity-40"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Jalankan Algoritma
                  </button>
                )}

                <button
                  type="button"
                  disabled={isRunning}
                  onClick={() => resetRobotToStart()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-40"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset Posisi
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </GameShell>
  );
};
