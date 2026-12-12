import React from 'react';
import { cozyAudio } from '../../utils/audio';

/**
 * StatsModal:
 * Retro Adventurer Handbook character sheet pop-up in pixel art style.
 * Displays:
 * - Working time (total time spent in focus)
 * - Break time (total rest time taken)
 * - Completed sessions count (1 session = work + break full cycle, stacking up to 5)
 * - Visual 5-session milestone tracker (Session 1 to Session 5)
 * - Previous session history log
 * - Zero emojis
 */
export default function StatsModal({
  isOpen,
  onClose,
  totalWorkSeconds = 0,
  totalBreakSeconds = 0,
  completedSessions = 0,
  sessionHistory = [],
  onResetStats,
}) {
  if (!isOpen) return null;

  const handleClose = () => {
    cozyAudio.playClick();
    onClose();
  };

  const formatHoursMinutes = (totalSecs) => {
    const hours = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    if (mins > 0) {
      return `${mins}m ${secs}s`;
    }
    return `${secs}s`;
  };

  // Stack up to 5 sessions
  const cappedSessions = Math.min(5, completedSessions);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs select-none">
      <div className="relative w-full max-w-md bg-[#ebd0ab] border-4 border-[#562917] rounded-sm p-4 sm:p-5 shadow-[0_12px_36px_rgba(0,0,0,0.6)] font-pixel text-[#3a180d] pixel-crisp">
        {/* Header */}
        <div className="flex items-center justify-between pb-2 mb-3 border-b-2 border-[#783e28]/40">
          <div className="flex items-center gap-2">
            {/* Pixel Chart SVG */}
            <svg className="w-5 h-5 fill-[#632b17]" viewBox="0 0 16 16">
              <path d="M0 14h16v2H0v-2zm2-4h3v3H2v-3zm5-5h3v8H7V5zm5-4h3v12h-3V1z" />
            </svg>
            <h3 className="text-base sm:text-lg font-bold tracking-wider uppercase text-[#35150a]">
              Adventurer Session Log
            </h3>
          </div>
          <button
            onClick={handleClose}
            className="w-7 h-7 flex items-center justify-center bg-[#cf7945] hover:bg-[#e08953] active:translate-y-[2px] border-2 border-[#542413] rounded-[2px] text-white font-bold"
            aria-label="Close Stats Modal"
          >
            X
          </button>
        </div>

        {/* 5-Session Progression Tracker (Stacks up till Session 5) */}
        <div className="bg-[#f5ddbd] border-2 border-[#783e28]/50 rounded-[2px] p-2.5 mb-3 text-center">
          <div className="flex items-center justify-between text-xs font-bold text-[#6a321d] uppercase mb-1.5 px-1">
            <span>Cycle Progression (Work + Break)</span>
            <span className="text-[#3a160b]">{cappedSessions} / 5 COMPLETED</span>
          </div>

          {/* 5 Session slots */}
          <div className="grid grid-cols-5 gap-1.5">
            {[1, 2, 3, 4, 5].map((sessionNum) => {
              const isDone = completedSessions >= sessionNum;
              return (
                <div
                  key={sessionNum}
                  className={`flex flex-col items-center justify-center py-2 px-1 rounded-[2px] border transition-all ${
                    isDone
                      ? 'bg-[#c9713b] border-[#592716] text-white shadow-inner'
                      : 'bg-[#e5c097]/40 border-[#8d5438]/30 text-[#85533d]/70'
                  }`}
                >
                  <span className="text-[9px] font-bold">SESSION</span>
                  <span className="text-sm font-bold">{sessionNum}</span>
                  <span className="text-[8px] mt-0.5 font-mono">
                    {isDone ? '[DONE]' : '[PENDING]'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Core Stats Grid: Working Time, Break Time, Full Sessions */}
        <div className="grid grid-cols-3 gap-2 text-center mb-3">
          {/* Working Time */}
          <div className="bg-[#f5ddbd] border border-[#783e28]/50 rounded-[2px] p-2 shadow-xs">
            <div className="text-sm sm:text-base font-bold text-[#3a160b]">
              {formatHoursMinutes(totalWorkSeconds)}
            </div>
            <div className="text-[9.5px] uppercase text-[#733a23] font-bold mt-0.5">
              Working Time
            </div>
          </div>

          {/* Break Time */}
          <div className="bg-[#f5ddbd] border border-[#783e28]/50 rounded-[2px] p-2 shadow-xs">
            <div className="text-sm sm:text-base font-bold text-[#3a160b]">
              {formatHoursMinutes(totalBreakSeconds)}
            </div>
            <div className="text-[9.5px] uppercase text-[#733a23] font-bold mt-0.5">
              Break Time
            </div>
          </div>

          {/* Completed Cycles */}
          <div className="bg-[#f5ddbd] border border-[#783e28]/50 rounded-[2px] p-2 shadow-xs">
            <div className="text-sm sm:text-base font-bold text-[#3a160b]">
              {completedSessions}
            </div>
            <div className="text-[9.5px] uppercase text-[#733a23] font-bold mt-0.5">
              Full Cycles
            </div>
          </div>
        </div>

        {/* Previous Sessions Log */}
        <div className="bg-[#f5ddbd] border border-[#783e28]/50 rounded-[2px] p-2.5 mb-3 max-h-36 overflow-y-auto">
          <div className="text-xs font-bold text-[#6a321d] uppercase mb-1">
            Session History Log:
          </div>

          {sessionHistory.length === 0 ? (
            <div className="text-[10px] text-[#783e28]/70 italic text-center py-2">
              No full sessions finished yet. Complete 1 work cycle + rest break to record your first milestone!
            </div>
          ) : (
            <div className="space-y-1">
              {sessionHistory.map((s, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between bg-[#ebd0ab]/80 px-2 py-1 rounded-[2px] border border-[#8f563d]/30 text-[10px]"
                >
                  <span className="font-bold text-[#3a160b]">
                    Session #{s.sessionNumber || idx + 1}
                  </span>
                  <span className="text-[#6d331f]">
                    Focus: {s.workMinutes}m | Rest: {s.breakMinutes}m
                  </span>
                  <span className="font-mono text-[9px] text-[#85452d]">
                    {s.timeString || 'Completed'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-1 border-t border-[#783e28]/30">
          <button
            onClick={() => {
              if (onResetStats && window.confirm('Reset all adventurer session stats?')) {
                onResetStats();
              }
            }}
            className="text-[9px] text-[#85452d] hover:text-[#521c0b] underline cursor-pointer"
          >
            Clear stats log
          </button>

          <button
            onClick={handleClose}
            className="px-4 py-1 bg-[#c9713b] hover:bg-[#d87f48] active:translate-y-[1px] text-white font-bold text-xs border border-[#542413] rounded-[2px]"
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
}
