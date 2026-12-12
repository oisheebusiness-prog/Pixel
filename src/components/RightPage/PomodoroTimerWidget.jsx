import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { cozyAudio } from '../../utils/audio';

/**
 * PomodoroTimerWidget:
 * Authentic pixel-art Pomodoro Timer matching the mockup reference:
 * - Big digital 7-segment / pixel LCD display (defaulting to 25:00)
 * - Pixelated plus (+) button on the left to increase time
 * - Pixelated minus (-) button on the right to decrease time
 * - Controls:
 *   - Play / Start [ > ]
 *   - Pause [ || ]
 *   - Reset [ reset ]
 *   - Settings button directly beside reset button
 *   - [ Short Break ] (5m) and [ Long Break ] (15m) buttons
 * - Work + Break full cycle tracking (stacks up to 5 sessions)
 * - Real-time working time & break time tracking for the character sheet stats
 * - Pure pixel styling, zero emojis
 */
export default function PomodoroTimerWidget({ isDarkMode, onSessionComplete, onTimeTick }) {
  // Configurable durations in minutes
  const [durations, setDurations] = useState(() => {
    const saved = localStorage.getItem('cozy_pomo_durations');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          work: Math.max(1, Math.min(180, Number(parsed.work) || 25)),
          short: Math.max(1, Math.min(60, Number(parsed.short) || 5)),
          long: Math.max(1, Math.min(60, Number(parsed.long) || 15)),
        };
      } catch {}
    }
    return { work: 25, short: 5, long: 15 };
  });

  // 'WORK' or 'BREAK'
  const [phase, setPhase] = useState('WORK');
  // Which break is armed: 'SHORT' (5m) or 'LONG' (15m)
  const [selectedBreakType, setSelectedBreakType] = useState('SHORT');

  const [timeLeft, setTimeLeft] = useState(() => durations.work * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Settings form draft state
  const [draftDurations, setDraftDurations] = useState(durations);

  const timerRef = useRef(null);

  // Save durations to localStorage
  useEffect(() => {
    localStorage.setItem('cozy_pomo_durations', JSON.stringify(durations));
  }, [durations]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  // Update document title without emojis
  useEffect(() => {
    document.title = `${formattedTime} - ${isRunning ? '[Active] ' : ''}Cozy Progression Poms`;
  }, [formattedTime, isRunning]);

  // Spacebar shortcut to Start / Pause
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['TEXTAREA', 'INPUT'].includes(e.target.tagName)) return;
      if (e.code === 'Space') {
        e.preventDefault();
        toggleStart();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isRunning, timeLeft, phase]);

  // Main countdown tick interval
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          // Track 1 second of working or break time
          if (onTimeTick) {
            onTimeTick(phase);
          }

          if (prev <= 1) {
            clearInterval(timerRef.current);
            setIsRunning(false);
            handlePeriodEnd();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, phase, selectedBreakType, durations]);

  // Period completion transition
  const handlePeriodEnd = () => {
    cozyAudio.playCompleteChime();

    try {
      confetti({
        particleCount: 55,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#f59e0b', '#fbbf24', '#fde047', '#ffffff'],
        disableForReducedMotion: true,
      });
    } catch {}

    if (phase === 'WORK') {
      // Work session complete -> Transition to Rest Period
      const breakMinutes = selectedBreakType === 'SHORT' ? durations.short : durations.long;
      setPhase('BREAK');
      setTimeLeft(breakMinutes * 60);
      setIsRunning(true); // Automatically starts break as requested
    } else {
      // Rest period complete -> Full session completed! (work + break)
      if (onSessionComplete) {
        onSessionComplete(durations.work, selectedBreakType === 'SHORT' ? durations.short : durations.long);
      }
      setPhase('WORK');
      setTimeLeft(durations.work * 60);
      setIsRunning(false);
    }
  };

  const toggleStart = () => {
    cozyAudio.playClick();
    if (timeLeft === 0) {
      if (phase === 'WORK') {
        setTimeLeft(durations.work * 60);
      } else {
        const breakMins = selectedBreakType === 'SHORT' ? durations.short : durations.long;
        setTimeLeft(breakMins * 60);
      }
    }
    setIsRunning((prev) => !prev);
  };

  const handlePause = () => {
    cozyAudio.playClick();
    setIsRunning(false);
  };

  const handleReset = () => {
    cozyAudio.playClick();
    setIsRunning(false);
    if (phase === 'WORK') {
      setTimeLeft(durations.work * 60);
    } else {
      const breakMins = selectedBreakType === 'SHORT' ? durations.short : durations.long;
      setTimeLeft(breakMins * 60);
    }
  };

  // Plus button on left of timer: increases by 1 min
  const handleIncreaseTime = () => {
    cozyAudio.playClick();
    setTimeLeft((prev) => Math.min(180 * 60, prev + 60));
  };

  // Minus button on right of timer: decreases by 1 min
  const handleDecreaseTime = () => {
    cozyAudio.playClick();
    setTimeLeft((prev) => Math.max(60, prev - 60));
  };

  // Short break selection
  const handleSelectShortBreak = () => {
    cozyAudio.playClick();
    setSelectedBreakType('SHORT');
    if (phase === 'BREAK') {
      setIsRunning(false);
      setTimeLeft(durations.short * 60);
    }
  };

  // Long break selection
  const handleSelectLongBreak = () => {
    cozyAudio.playClick();
    setSelectedBreakType('LONG');
    if (phase === 'BREAK') {
      setIsRunning(false);
      setTimeLeft(durations.long * 60);
    }
  };

  // Settings handlers
  const handleSaveSettings = (e) => {
    e.preventDefault();
    cozyAudio.playClick();
    setDurations(draftDurations);
    if (!isRunning) {
      if (phase === 'WORK') {
        setTimeLeft(draftDurations.work * 60);
      } else {
        const bMins = selectedBreakType === 'SHORT' ? draftDurations.short : draftDurations.long;
        setTimeLeft(bMins * 60);
      }
    }
    setIsSettingsOpen(false);
  };

  return (
    <div className="w-full h-full flex flex-col justify-between p-2 sm:p-2.5 box-border select-none relative overflow-hidden bg-[#e69d6a]/15 dark:bg-[#1a0f26]/40">
      {/* Phase status indicator (NO emojis) */}
      <div className="flex items-center justify-between pb-1 border-b border-[#82442d]/30">
        <div className="flex items-center gap-1.5">
          <span className="font-pixel text-[10px] sm:text-[11px] font-bold text-[#442217] dark:text-[#ffedd5] bg-[#ebd0ab]/80 dark:bg-[#4b2214]/80 px-2 py-0.5 rounded-[2px] border border-[#783e28]/40">
            {phase === 'WORK' ? 'FOCUS' : 'REST BREAK'}
          </span>
          <span className="font-mono text-[9px] text-[#733e28]/80 dark:text-[#f8b988]/80">
            {isRunning ? '[RUNNING]' : '[PAUSED]'}
          </span>
        </div>

        <span className="font-pixel text-[9px] text-[#733e28]/80 dark:text-[#f8b988]/80">
          BREAK: {selectedBreakType === 'SHORT' ? `${durations.short}m` : `${durations.long}m`}
        </span>
      </div>

      {/* Middle: Retro Digital Clock Frame with Left Plus and Right Minus buttons */}
      <div className="flex items-center justify-center gap-2 sm:gap-3 my-auto py-1">
        {/* Left Side Buttons (+ and -) */}
        <div className="flex flex-col gap-1.5">
          <button
            onClick={handleIncreaseTime}
            className="w-6 h-6 sm:w-7 sm:h-7 bg-[#db8e5c] hover:bg-[#e89966] active:translate-y-[2px] border-2 border-[#542413] rounded-[2px] flex items-center justify-center font-pixel font-bold text-[#35150a] shadow-[inset_0_1px_0_rgba(255,235,210,0.5)] transition-all hover:drop-shadow-[0_0_6px_rgba(245,180,90,0.6)]"
            title="Increase Timer (+1 min)"
            aria-label="Increase Timer"
          >
            +
          </button>
          <button
            onClick={handleDecreaseTime}
            className="w-6 h-6 sm:w-7 sm:h-7 bg-[#db8e5c] hover:bg-[#e89966] active:translate-y-[2px] border-2 border-[#542413] rounded-[2px] flex items-center justify-center font-pixel font-bold text-[#35150a] shadow-[inset_0_1px_0_rgba(255,235,210,0.5)] transition-all hover:drop-shadow-[0_0_6px_rgba(245,180,90,0.6)]"
            title="Decrease Timer (-1 min)"
            aria-label="Decrease Timer"
          >
            -
          </button>
        </div>

        {/* Retro Pixel Clock Body */}
        <div className="relative bg-[#ebd2ab] dark:bg-[#2e1710] border-4 border-[#5b2f1e] rounded-sm px-4 py-1.5 sm:px-6 sm:py-2.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.35),0_3px_0_#381c12]">
          {/* LCD Bezel inset */}
          <div className="bg-[#fcedcf] dark:bg-[#180a08] border-2 border-[#81452e] dark:border-[#522312] px-3 py-1 rounded-[2px] shadow-inner flex items-center justify-center">
            <span
              className={`font-timer text-3xl sm:text-4xl md:text-5xl font-bold tracking-widest text-[#2e140d] dark:text-[#ffba66] select-none transition-all ${
                isRunning
                  ? 'timer-glow-active'
                  : isDarkMode
                  ? 'timer-glow-night'
                  : 'timer-glow-day'
              }`}
            >
              {formattedTime}
            </span>
          </div>
        </div>

        {/* Right Side Buttons (+ and -) */}
        <div className="flex flex-col gap-1.5">
          <button
            onClick={handleIncreaseTime}
            className="w-6 h-6 sm:w-7 sm:h-7 bg-[#db8e5c] hover:bg-[#e89966] active:translate-y-[2px] border-2 border-[#542413] rounded-[2px] flex items-center justify-center font-pixel font-bold text-[#35150a] shadow-[inset_0_1px_0_rgba(255,235,210,0.5)] transition-all hover:drop-shadow-[0_0_6px_rgba(245,180,90,0.6)]"
            title="Increase Timer (+1 min)"
            aria-label="Increase Timer"
          >
            +
          </button>
          <button
            onClick={handleDecreaseTime}
            className="w-6 h-6 sm:w-7 sm:h-7 bg-[#db8e5c] hover:bg-[#e89966] active:translate-y-[2px] border-2 border-[#542413] rounded-[2px] flex items-center justify-center font-pixel font-bold text-[#35150a] shadow-[inset_0_1px_0_rgba(255,235,210,0.5)] transition-all hover:drop-shadow-[0_0_6px_rgba(245,180,90,0.6)]"
            title="Decrease Timer (-1 min)"
            aria-label="Decrease Timer"
          >
            -
          </button>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="flex flex-col gap-1.5 pt-1 border-t border-[#82442d]/30">
        {/* Row 1: Start, Pause, Reset, Settings Button */}
        <div className="flex items-center justify-center gap-2">
          {/* Start / Play Button */}
          <button
            onClick={toggleStart}
            className={`px-3 py-1 pixel-pill-btn rounded-[3px] font-pixel font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer ${
              isRunning ? 'bg-[#c9713b] text-white shadow-inner' : ''
            }`}
            title="Start / Resume Session"
            aria-label="Start Timer"
          >
            <span className="text-[10px]">&#9654;</span> START
          </button>

          {/* Pause Button */}
          <button
            onClick={handlePause}
            className="px-3 py-1 pixel-pill-btn rounded-[3px] font-pixel font-bold text-xs sm:text-sm flex items-center gap-1 cursor-pointer"
            title="Pause Session"
            aria-label="Pause Timer"
          >
            <span>||</span> PAUSE
          </button>

          {/* Reset Button */}
          <button
            onClick={handleReset}
            className="px-3 py-1 pixel-pill-btn rounded-[3px] font-pixel font-bold text-xs sm:text-sm cursor-pointer"
            title="Reset Clock to Starting Duration"
            aria-label="Reset Timer"
          >
            RESET
          </button>

          {/* Small Settings Button directly beside Reset button */}
          <button
            onClick={() => {
              cozyAudio.playClick();
              setDraftDurations(durations);
              setIsSettingsOpen(true);
            }}
            className="w-7 h-7 sm:w-8 sm:h-8 pixel-pill-btn rounded-[3px] flex items-center justify-center cursor-pointer font-pixel text-xs text-[#3a160b]"
            title="Adjust Timer & Break Durations"
            aria-label="Timer Settings"
          >
            {/* Pixel Gear SVG */}
            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 16 16">
              <path d="M7 0h2v2.1a5.9 5.9 0 011.6.66l1.5-1.5 1.4 1.4-1.5 1.5c.3.5.5.9.66 1.6H16v2h-2.1a5.9 5.9 0 01-.66 1.6l1.5 1.5-1.4 1.4-1.5-1.5c-.5.3-.9.5-1.6.66V16H7v-2.1a5.9 5.9 0 01-1.6-.66l-1.5 1.5-1.4-1.4 1.5-1.5A5.9 5.9 0 013.34 9H0V7h2.1c.16-.7.38-1.1.66-1.6L1.26 3.9l1.4-1.4 1.5 1.5c.5-.3.9-.5 1.6-.66V0zm1 5a3 3 0 100 6 3 3 0 000-6z" />
            </svg>
          </button>
        </div>

        {/* Row 2: Short Break (5m) & Long Break (15m) */}
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={handleSelectShortBreak}
            className={`flex-1 py-1 pixel-break-btn rounded-[3px] font-pixel font-bold text-[10px] sm:text-xs cursor-pointer ${
              selectedBreakType === 'SHORT' ? 'active' : ''
            }`}
            title={`Select Short Break (${durations.short}m)`}
            aria-label="Select Short Break"
          >
            Short Break ({durations.short}m)
          </button>

          <button
            onClick={handleSelectLongBreak}
            className={`flex-1 py-1 pixel-break-btn rounded-[3px] font-pixel font-bold text-[10px] sm:text-xs cursor-pointer ${
              selectedBreakType === 'LONG' ? 'active' : ''
            }`}
            title={`Select Long Break (${durations.long}m)`}
            aria-label="Select Long Break"
          >
            Long Break ({durations.long}m)
          </button>
        </div>
      </div>

      {/* Manual Durations Settings Modal */}
      {isSettingsOpen && (
        <div className="absolute inset-0 z-30 bg-[#2d160e]/85 backdrop-blur-[1px] flex items-center justify-center p-3 animate-fade-in">
          <form
            onSubmit={handleSaveSettings}
            className="w-full max-w-[280px] bg-[#ecd0ac] border-4 border-[#5b2f1e] p-3 rounded shadow-xl text-[#3b1c11] font-pixel"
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

            <div className="space-y-1.5 text-xs mb-3">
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
                className="flex-1 py-1 bg-[#d5986e] hover:bg-[#e0a67d] border border-[#5d2a17] text-xs font-bold"
              >
                CANCEL
              </button>
              <button
                type="submit"
                className="flex-1 py-1 bg-[#c9713b] hover:bg-[#d87f48] text-white border border-[#5d2a17] text-xs font-bold"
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
