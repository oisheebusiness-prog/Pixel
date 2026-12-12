import React from 'react';

/**
 * StatsWidget:
 * Slot on the top-right of the right page.
 * Displays completed Pomodoro session counts, streak, and cozy adventurer level progress.
 */
export default function StatsWidget({ completedSessions, onOpenStatsModal }) {
  const level = Math.floor(completedSessions / 4) + 1;
  const progressInLevel = completedSessions % 4;

  return (
    <div
      onClick={onOpenStatsModal}
      className="w-full h-full flex flex-col justify-between p-[2.5%] box-border select-none cursor-pointer group hover:bg-[#e4a370]/10 transition-colors overflow-hidden"
      title="Click to view detailed Adventurer Stats"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#82442d]/30 pb-0.5">
        <h3
          className="font-pixel font-bold text-[#442217] tracking-wide"
          style={{ fontSize: 'clamp(10px, 1.25cqw, 13.5px)' }}
        >
          Sessions
        </h3>
        <span
          className="font-pixel text-[#7a422d] bg-[#f7d6af]/60 px-1 py-0.2 border border-[#85452f]/30 rounded"
          style={{ fontSize: 'clamp(8px, 0.9cqw, 10px)' }}
        >
          Lvl {level}
        </span>
      </div>

      {/* Main Count Display */}
      <div className="flex items-center justify-center gap-1.5 my-auto py-0.5">
        <div className="text-center leading-none">
          <div
            className="font-pixel font-black text-[#3a180d]"
            style={{ fontSize: 'clamp(18px, 2.4cqw, 26px)' }}
          >
            {completedSessions}
          </div>
          <div
            className="text-[#733e28]/80 font-pixel uppercase tracking-wider mt-0.5"
            style={{ fontSize: 'clamp(7.5px, 0.85cqw, 9.5px)' }}
          >
            Poms done
          </div>
        </div>

        {/* 4-dot milestone indicator */}
        <div className="grid grid-cols-2 gap-0.5 p-0.5 bg-[#ecd0ab]/40 border border-[#834631]/30 rounded-[3px]">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`rounded-[2px] border transition-colors ${
                idx < progressInLevel
                  ? 'bg-[#c75b27] border-[#6b2c11] shadow-xs'
                  : 'bg-[#fadcb8]/50 border-[#94553b]/30'
              }`}
              style={{
                width: 'clamp(8px, 0.9cqw, 11px)',
                height: 'clamp(8px, 0.9cqw, 11px)',
              }}
            />
          ))}
        </div>
      </div>

      {/* Footer bar */}
      <div
        className="pt-0.5 border-t border-[#82442d]/25 flex items-center justify-between text-[#6d3623]"
        style={{ fontSize: 'clamp(8px, 0.9cqw, 10px)' }}
      >
        <span className="truncate">Streak: {Math.max(1, completedSessions)} </span>
        <span className="underline group-hover:text-[#421b0e]">Stats ↗</span>
      </div>
    </div>
  );
}
