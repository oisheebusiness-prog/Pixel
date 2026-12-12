import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { cozyAudio } from '../../utils/audio';

/**
 * Custom hook to manage Pomodoro state, customizable durations, and timer logic
 */
export function usePomodoroTimer({ onSessionComplete }) {
  // Configurable durations in minutes
  const [durations, setDurations] = useState(() => {
    const saved = localStorage.getItem('cozy_pomo_durations');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          pomo: Math.min(120, Math.max(1, Number(parsed.pomo) || 25)),
          short: Math.min(60, Math.max(1, Number(parsed.short) || 5)),
          long: Math.min(60, Math.max(1, Number(parsed.long) || 15)),
        };
      } catch {}
    }
    return { pomo: 25, short: 5, long: 15 };
  });

  const [mode, setMode] = useState('POMO'); // 'POMO', 'SHORT', 'LONG'
  const [timeLeft, setTimeLeft] = useState(() => durations.pomo * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isEditingTime, setIsEditingTime] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const timerRef = useRef(null);

  // Save custom durations
  useEffect(() => {
    localStorage.setItem('cozy_pomo_durations', JSON.stringify(durations));
  }, [durations]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  // Update page title
  useEffect(() => {
    document.title = `${formattedTime} - ${isRunning ? '⏳ ' : ''}Cozy Progression Poms`;
  }, [formattedTime, isRunning]);

  // Keyboard shortcut: Spacebar to Start/Pause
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
  }, [isRunning, timeLeft, mode]);

  // Tick effect
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setIsRunning(false);
            handleComplete();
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
  }, [isRunning, mode]);

  const handleComplete = () => {
    cozyAudio.playCompleteChime();

    try {
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.6 },
        colors: ['#e2944b', '#f5c378', '#994a2b', '#ffffff'],
        disableForReducedMotion: true,
      });
    } catch {}

    if (mode === 'POMO') {
      if (onSessionComplete) onSessionComplete();
      // Prompt short break but do NOT auto-start
      setTimeout(() => {
        setMode('SHORT');
        setTimeLeft(durations.short * 60);
        setIsRunning(false);
      }, 1000);
    } else {
      // Return to focus mode without auto-starting
      setTimeout(() => {
        setMode('POMO');
        setTimeLeft(durations.pomo * 60);
        setIsRunning(false);
      }, 1000);
    }
  };

  const toggleStart = () => {
    cozyAudio.playClick();
    if (timeLeft === 0) {
      const modeKey = mode.toLowerCase();
      setTimeLeft(durations[modeKey] * 60);
    }
    setIsRunning((prev) => !prev);
  };

  const handleReset = () => {
    cozyAudio.playClick();
    setIsRunning(false);
    const modeKey = mode.toLowerCase();
    setTimeLeft(durations[modeKey] * 60);
  };

  /**
   * Switch mode: loads duration without starting automatically until Start is pressed
   */
  const switchMode = (newMode) => {
    cozyAudio.playClick();
    setIsRunning(false);
    setMode(newMode);
    const modeKey = newMode.toLowerCase();
    setTimeLeft((durations[modeKey] || 25) * 60);
  };

  /**
   * Inline time edit handler (MM:SS or MM)
   */
  const applyInlineTime = (val) => {
    if (!val) {
      setIsEditingTime(false);
      return;
    }
    const clean = val.trim();
    let mins = 0;
    let secs = 0;

    if (clean.includes(':')) {
      const parts = clean.split(':');
      mins = parseInt(parts[0], 10) || 0;
      secs = parseInt(parts[1], 10) || 0;
    } else {
      mins = parseInt(clean, 10) || 0;
      secs = 0;
    }

    mins = Math.max(0, Math.min(180, mins));
    secs = Math.max(0, Math.min(59, secs));
    const totalSecs = mins * 60 + secs;

    if (totalSecs > 0) {
      setTimeLeft(totalSecs);
      setIsRunning(false);
    }
    setIsEditingTime(false);
  };

  /**
   * Save customized durations from settings panel
   */
  const updateDurations = (newDurations) => {
    setDurations(newDurations);
    if (!isRunning) {
      const modeKey = mode.toLowerCase();
      if (newDurations[modeKey]) {
        setTimeLeft(newDurations[modeKey] * 60);
      }
    }
  };

  return {
    mode,
    timeLeft,
    isRunning,
    formattedTime,
    durations,
    updateDurations,
    toggleStart,
    handleReset,
    switchMode,
    isEditingTime,
    setIsEditingTime,
    applyInlineTime,
    isSettingsOpen,
    setIsSettingsOpen,
  };
}

/**
 * TimerDisplay:
 * Renders into the Middle Timer Slot.
 * Supports clicking digits for inline MM:SS editing, settings panel, and active bloom glow.
 */
export function TimerDisplay({
  formattedTime,
  isDarkMode,
  isRunning,
  isEditingTime,
  setIsEditingTime,
  applyInlineTime,
  durations,
  updateDurations,
  isSettingsOpen,
  setIsSettingsOpen,
}) {
  const [inlineVal, setInlineVal] = useState(formattedTime);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isEditingTime) {
      setInlineVal(formattedTime);
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
          inputRef.current.select();
        }
      }, 50);
    }
  }, [isEditingTime, formattedTime]);

  const handleInputKeyDown = (e) => {
    if (e.key === 'Enter') {
      applyInlineTime(inlineVal);
    } else if (e.key === 'Escape') {
      setIsEditingTime(false);
    }
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center select-none overflow-hidden">
      {/* Settings Gear Button (Top-Right of timer box) */}
      <button
        onClick={() => {
          cozyAudio.playClick();
          setIsSettingsOpen(!isSettingsOpen);
        }}
        className={`absolute top-1 right-1.5 z-20 text-[#69311d] hover:text-[#38150a] active:translate-y-[1px] p-0.5 rounded transition-opacity ${
          isSettingsOpen ? 'opacity-100 text-[#38150a]' : 'opacity-55 hover:opacity-100'
        }`}
        title="Customize Focus & Break Durations"
        aria-label="Timer Settings"
      >
        <span style={{ fontSize: 'clamp(11px, 1.3cqw, 15px)' }}></span>
      </button>

      {/* Inline Time Editor OR Display Digits */}
      {isEditingTime ? (
        <input
          ref={inputRef}
          type="text"
          value={inlineVal}
          onChange={(e) => setInlineVal(e.target.value)}
          onKeyDown={handleInputKeyDown}
          onBlur={() => applyInlineTime(inlineVal)}
          placeholder="MM:SS"
          className="w-full text-center bg-transparent border-none outline-none font-timer font-black tracking-widest text-[#441f12] selection:bg-[#e49257]"
          style={{
            fontSize: 'clamp(28px, 4.4cqw, 52px)',
            lineHeight: 1,
            fontFamily: '"VT323", "Pixelify Sans", monospace',
          }}
        />
      ) : (
        <div
          onClick={() => setIsEditingTime(true)}
          className={`cursor-pointer font-timer font-black tracking-widest transition-all duration-300 group hover:scale-[1.02] ${
            isDarkMode
              ? 'text-[#f58d34]'
              : 'text-[#441f12]'
          } ${
            isRunning
              ? isDarkMode
                ? 'timer-glow-night animate-pulse'
                : 'timer-glow-active'
              : isDarkMode
              ? 'timer-glow-night'
              : 'timer-glow-day'
          }`}
          title="Click to manually edit timer (MM:SS)"
          style={{
            fontFamily: '"VT323", "Pixelify Sans", monospace',
            fontSize: 'clamp(28px, 4.4cqw, 52px)',
            lineHeight: 1,
            // Subtle CSS bloom glow on active countdown numbers
            filter: isRunning
              ? isDarkMode
                ? 'drop-shadow(0 0 10px rgba(255, 140, 40, 0.75)) drop-shadow(0 0 20px rgba(255, 100, 20, 0.45))'
                : 'drop-shadow(0 0 8px rgba(245, 180, 90, 0.5)) drop-shadow(0 0 16px rgba(245, 170, 70, 0.3))'
              : isDarkMode
              ? 'drop-shadow(0 0 6px rgba(255, 140, 40, 0.4))'
              : 'drop-shadow(0 0 4px rgba(245, 180, 90, 0.25))',
            textShadow: isDarkMode
              ? '0 0 12px rgba(255, 120, 20, 0.7), 2px 2px 0px #311105'
              : '1px 1px 0px rgba(255, 235, 200, 0.7), 2px 2px 0px rgba(70, 30, 15, 0.25)',
          }}
        >
          {formattedTime}
          {/* Subtle edit hint on hover */}
          <span className="hidden group-hover:inline text-[9px] font-pixel text-[#7b3e28] ml-1 tracking-normal align-top">
            
          </span>
        </div>
      )}

      {/* Compact Settings Panel Overlay */}
      {isSettingsOpen && (
        <div className="absolute inset-0 z-30 bg-[#ecd0b0] border-2 border-[#6d3420] rounded-[3px] p-[2%] flex flex-col justify-between shadow-md">
          <div className="flex items-center justify-between border-b border-[#7d4129]/30 pb-0.5">
            <span
              className="font-pixel font-bold text-[#441f12]"
              style={{ fontSize: 'clamp(9px, 1.1cqw, 12px)' }}
            >
               Timer Durations (mins)
            </span>
            <button
              onClick={() => {
                cozyAudio.playClick();
                setIsSettingsOpen(false);
              }}
              className="text-[#642f1a] hover:text-[#3a180d] font-bold text-[10px] px-1"
            >
              
            </button>
          </div>

          <div
            className="grid grid-cols-3 gap-1 my-auto font-pixel text-center"
            style={{ fontSize: 'clamp(8.5px, 1cqw, 11px)' }}
          >
            {/* Focus */}
            <div className="flex flex-col items-center">
              <span className="text-[#65321f]">Focus</span>
              <input
                type="number"
                min="1"
                max="120"
                value={durations.pomo}
                onChange={(e) =>
                  updateDurations({
                    ...durations,
                    pomo: Math.max(1, Math.min(120, parseInt(e.target.value, 10) || 1)),
                  })
                }
                className="w-10 text-center bg-[#fae8d3] border border-[#763d27] rounded-[2px] font-bold text-[#35150a] outline-none"
              />
            </div>

            {/* Short Break */}
            <div className="flex flex-col items-center">
              <span className="text-[#65321f]">Short</span>
              <input
                type="number"
                min="1"
                max="60"
                value={durations.short}
                onChange={(e) =>
                  updateDurations({
                    ...durations,
                    short: Math.max(1, Math.min(60, parseInt(e.target.value, 10) || 1)),
                  })
                }
                className="w-10 text-center bg-[#fae8d3] border border-[#763d27] rounded-[2px] font-bold text-[#35150a] outline-none"
              />
            </div>

            {/* Long Break */}
            <div className="flex flex-col items-center">
              <span className="text-[#65321f]">Long</span>
              <input
                type="number"
                min="1"
                max="60"
                value={durations.long}
                onChange={(e) =>
                  updateDurations({
                    ...durations,
                    long: Math.max(1, Math.min(60, parseInt(e.target.value, 10) || 1)),
                  })
                }
                className="w-10 text-center bg-[#fae8d3] border border-[#763d27] rounded-[2px] font-bold text-[#35150a] outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-0.5 border-t border-[#7d4129]/30">
            <button
              onClick={() => {
                cozyAudio.playClick();
                setIsSettingsOpen(false);
              }}
              className="px-2 py-0.5 bg-[#df9765] hover:bg-[#e9a473] active:translate-y-[1px] border border-[#582715] rounded-[2px] font-pixel font-bold text-[#35150a] text-[9px]"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * TimerControls:
 * Renders into the Bottom Controls Slot
 */
export function TimerControls({
  isRunning,
  mode,
  toggleStart,
  handleReset,
  switchMode,
}) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-[4%] px-[2%] py-[1%] select-none overflow-hidden">
      {/* Row 1: Start and Reset pill buttons */}
      <div className="flex items-center justify-center gap-[4%] w-full">
        <button
          onClick={toggleStart}
          className={`pixel-pill-btn rounded-full font-pixel font-bold uppercase tracking-wider transition-all ${
            isRunning ? 'bg-[#c96937]' : ''
          }`}
          style={{
            padding: 'clamp(2px, 0.4cqw, 5px) clamp(10px, 1.6cqw, 20px)',
            fontSize: 'clamp(9.5px, 1.15cqw, 13.5px)',
          }}
        >
          {isRunning ? 'Pause' : 'Start'}
        </button>

        <button
          onClick={handleReset}
          className="pixel-pill-btn rounded-full font-pixel font-bold uppercase tracking-wider transition-all"
          style={{
            padding: 'clamp(2px, 0.4cqw, 5px) clamp(10px, 1.6cqw, 20px)',
            fontSize: 'clamp(9.5px, 1.15cqw, 13.5px)',
          }}
        >
          Reset
        </button>
      </div>

      {/* Row 2: Short Break and Long Break buttons */}
      <div className="flex items-center justify-center gap-[3%] w-full">
        <button
          onClick={() => switchMode(mode === 'SHORT' ? 'POMO' : 'SHORT')}
          className={`pixel-break-btn rounded-full font-pixel font-bold transition-all ${
            mode === 'SHORT' ? 'active' : ''
          }`}
          style={{
            padding: 'clamp(1.5px, 0.35cqw, 4px) clamp(6px, 1.1cqw, 13px)',
            fontSize: 'clamp(8.5px, 1cqw, 12px)',
          }}
        >
          Short Break
        </button>

        <button
          onClick={() => switchMode(mode === 'LONG' ? 'POMO' : 'LONG')}
          className={`pixel-break-btn rounded-full font-pixel font-bold transition-all ${
            mode === 'LONG' ? 'active' : ''
          }`}
          style={{
            padding: 'clamp(1.5px, 0.35cqw, 4px) clamp(6px, 1.1cqw, 13px)',
            fontSize: 'clamp(8.5px, 1cqw, 12px)',
          }}
        >
          Long Break
        </button>
      </div>
    </div>
  );
}
