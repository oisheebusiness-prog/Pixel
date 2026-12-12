import React, { useState } from 'react';
import { cozyAudio } from '../../utils/audio';

/**
 * TimerControlsWidget:
 * Sized proportionally with container units (cqw) to lock in the 125% mockup scale across all zoom levels.
 * - Row 1: Start [ ▶ ], Pause [ || ], Reset [ reset ], and Settings button
 * - Row 2: Short Break (5m) & Long Break (15m) selector buttons
 * - Zero emojis
 */
export default function TimerControlsWidget({
  isRunning,
  onStart,
  onPause,
  onReset,
  selectedBreakType,
  onSelectShortBreak,
  onSelectLongBreak,
  durations,
  onUpdateDurations,
}) {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [draftDurations, setDraftDurations] = useState(durations);

  const handleOpenSettings = () => {
    cozyAudio.playClick();
    setDraftDurations(durations);
    setIsSettingsOpen(true);
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    cozyAudio.playClick();
    onUpdateDurations(draftDurations);
    setIsSettingsOpen(false);
  };

  return (
    <div
      className="w-full h-full flex flex-col justify-between box-border select-none relative overflow-hidden bg-[#e69d6a]/15 dark:bg-[#1a0f26]/40"
      style={{
        padding: 'clamp(5px, 0.8cqw, 14px) clamp(8px, 1.2cqw, 20px)',
      }}
    >
      {/* Row 1: Start, Pause, Reset, Settings button */}
      <div
        className="flex items-center justify-between w-full"
        style={{ height: '46%' }}
      >
        {/* Start / Play Button */}
        <button
          onClick={onStart}
          style={{
            height: '100%',
            width: '27%',
            fontSize: 'clamp(11px, 1.3cqw, 20px)',
          }}
          className={`pixel-pill-btn rounded-[3px] font-pixel font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
            isRunning ? 'bg-[#c9713b] text-white shadow-inner' : ''
          }`}
          title="Start / Resume Session"
          aria-label="Start Timer"
        >
          <span style={{ fontSize: 'clamp(9px, 1.0cqw, 16px)' }}>&#9654;</span> START
        </button>

        {/* Pause Button */}
        <button
          onClick={onPause}
          style={{
            height: '100%',
            width: '27%',
            fontSize: 'clamp(11px, 1.3cqw, 20px)',
          }}
          className="pixel-pill-btn rounded-[3px] font-pixel font-bold flex items-center justify-center gap-1 cursor-pointer"
          title="Pause Session"
          aria-label="Pause Timer"
        >
          <span>||</span> PAUSE
        </button>

        {/* Reset Button */}
        <button
          onClick={onReset}
          style={{
            height: '100%',
            width: '28%',
            fontSize: 'clamp(11px, 1.3cqw, 20px)',
          }}
          className="pixel-pill-btn rounded-[3px] font-pixel font-bold flex items-center justify-center cursor-pointer"
          title="Reset Timer"
          aria-label="Reset Timer"
        >
          RESET
        </button>

        {/* Settings Button */}
        <button
          onClick={handleOpenSettings}
          style={{
            height: '100%',
            width: '12%',
          }}
          className="pixel-pill-btn rounded-[3px] flex items-center justify-center cursor-pointer font-pixel text-[#3a160b]"
          title="Adjust Timer & Break Durations"
          aria-label="Timer Settings"
        >
          <svg
            style={{ width: 'clamp(12px, 1.3cqw, 22px)', height: 'clamp(12px, 1.3cqw, 22px)' }}
            className="fill-current"
            viewBox="0 0 16 16"
          >
            <path d="M7 0h2v2.1a5.9 5.9 0 011.6.66l1.5-1.5 1.4 1.4-1.5 1.5c.3.5.5.9.66 1.6H16v2h-2.1a5.9 5.9 0 01-.66 1.6l1.5 1.5-1.4 1.4-1.5-1.5c-.5.3-.9.5-1.6.66V16H7v-2.1a5.9 5.9 0 01-1.6-.66l-1.5 1.5-1.4-1.4 1.5-1.5A5.9 5.9 0 013.34 9H0V7h2.1c.16-.7.38-1.1.66-1.6L1.26 3.9l1.4-1.4 1.5 1.5c.5-.3.9-.5 1.6-.66V0zm1 5a3 3 0 100 6 3 3 0 000-6z" />
          </svg>
        </button>
      </div>

      {/* Row 2: Short Break & Long Break buttons */}
      <div
        className="flex items-center justify-between w-full"
        style={{ height: '46%' }}
      >
        <button
          onClick={onSelectShortBreak}
          style={{
            height: '100%',
            width: '48.5%',
            fontSize: 'clamp(10.5px, 1.2cqw, 18px)',
          }}
          className={`pixel-break-btn rounded-[3px] font-pixel font-bold flex items-center justify-center cursor-pointer ${
            selectedBreakType === 'SHORT' ? 'active' : ''
          }`}
          title={`Short Break (${durations.short}m)`}
          aria-label="Select Short Break"
        >
          Short Break ({durations.short}m)
        </button>

        <button
          onClick={onSelectLongBreak}
          style={{
            height: '100%',
            width: '48.5%',
            fontSize: 'clamp(10.5px, 1.2cqw, 18px)',
          }}
          className={`pixel-break-btn rounded-[3px] font-pixel font-bold flex items-center justify-center cursor-pointer ${
            selectedBreakType === 'LONG' ? 'active' : ''
          }`}
          title={`Long Break (${durations.long}m)`}
          aria-label="Select Long Break"
        >
          Long Break ({durations.long}m)
        </button>
      </div>

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="absolute inset-0 z-30 bg-[#2d160e]/85 backdrop-blur-[1px] flex items-center justify-center p-2.5">
          <form
            onSubmit={handleSaveSettings}
            className="w-full max-w-[280px] bg-[#ecd0ac] border-3 sm:border-4 border-[#5b2f1e] p-2.5 rounded-[2px] shadow-xl text-[#3b1c11] font-pixel"
          >
            <div className="flex items-center justify-between pb-1 mb-2 border-b-2 border-[#7c3f27]/40">
              <span className="font-bold text-xs sm:text-sm">TIMER SETTINGS</span>
              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                className="text-[#642d1a] font-bold text-xs px-1 hover:text-[#2d1209]"
              >
                X
              </button>
            </div>

            <div className="space-y-1.5 text-xs mb-2.5">
              <div className="flex items-center justify-between">
                <span>Focus (minutes):</span>
                <input
                  type="number"
                  min="1"
                  max="180"
                  value={draftDurations.work}
                  onChange={(e) =>
                    setDraftDurations((d) => ({
                      ...d,
                      work: Math.max(1, parseInt(e.target.value, 10) || 1),
                    }))
                  }
                  className="w-14 px-1 py-0.5 bg-[#fbedd5] border border-[#783e28] text-center font-bold"
                />
              </div>

              <div className="flex items-center justify-between">
                <span>Short Break (min):</span>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={draftDurations.short}
                  onChange={(e) =>
                    setDraftDurations((d) => ({
                      ...d,
                      short: Math.max(1, parseInt(e.target.value, 10) || 1),
                    }))
                  }
                  className="w-14 px-1 py-0.5 bg-[#fbedd5] border border-[#783e28] text-center font-bold"
                />
              </div>

              <div className="flex items-center justify-between">
                <span>Long Break (min):</span>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={draftDurations.long}
                  onChange={(e) =>
                    setDraftDurations((d) => ({
                      ...d,
                      long: Math.max(1, parseInt(e.target.value, 10) || 1),
                    }))
                  }
                  className="w-14 px-1 py-0.5 bg-[#fbedd5] border border-[#783e28] text-center font-bold"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                className="flex-1 py-0.5 bg-[#d5986e] hover:bg-[#e0a67d] border border-[#5d2a17] text-xs font-bold"
              >
                CANCEL
              </button>
              <button
                type="submit"
                className="flex-1 py-0.5 bg-[#c9713b] hover:bg-[#d87f48] text-white border border-[#5d2a17] text-xs font-bold"
              >
                SAVE
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
