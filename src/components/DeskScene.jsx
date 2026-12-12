import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { cozyAudio } from '../utils/audio';
import SunlightBeam from './Ambient/SunlightBeam';
import DustMotesCanvas from './Ambient/DustMotesCanvas';
import SideTabs from './SideTabs';
import NotesWidget from './LeftPage/NotesWidget';
import TodoListWidget from './LeftPage/TodoListWidget';
import MusicWidget from './RightPage/MusicWidget';
import EmbeddedYouTubeWidget from './RightPage/EmbeddedYouTubeWidget';
import TimerDisplayWidget from './RightPage/TimerDisplayWidget';
import TimerControlsWidget from './RightPage/TimerControlsWidget';
import StatsModal from './Modals/StatsModal';

/**
 * DeskScene:
 * Master retro pixel-art Adventure Handbook Pomodoro Scene.
 * - Big, prominent handbook filling 100% of viewport height (16:10 aspect ratio).
 * - 6 distinct bordered page slots matching mockup coordinates 1:1.
 * - 7 bookmark side tabs anchored strictly within the purple working zones.
 * - White, Brown, and Pink noise generator with spinning vinyl and volume slider.
 * - Mini YouTube video player with stream switcher and resize control.
 * - Digital Pomodoro timer with + / - buttons, Start, Pause, Reset, Settings, and Short/Long break buttons.
 * - Ambient breathing sunlight / moonbeam with interactive dust motes repelling from the cursor.
 * - Stats character sheet pop-up tracking work time, break time, and 5-session cycle progression.
 * - Zero emojis.
 */
export default function DeskScene() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isAnimationEnabled, setIsAnimationEnabled] = useState(true);
  const [isStatsOpen, setIsStatsOpen] = useState(false);

  // Widget visibility toggles via left tabs
  const [showNotes, setShowNotes] = useState(true);
  const [showTodo, setShowTodo] = useState(true);
  const [showMusic, setShowMusic] = useState(true);
  const [showYouTube, setShowYouTube] = useState(true);

  // YouTube size readjustment
  const [isYouTubeExpanded, setIsYouTubeExpanded] = useState(false);

  // ================= TIMER & DURATIONS STATE =================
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

  const [phase, setPhase] = useState('WORK'); // 'WORK' or 'BREAK'
  const [selectedBreakType, setSelectedBreakType] = useState('SHORT'); // 'SHORT' (5m) or 'LONG' (15m)
  const [timeLeft, setTimeLeft] = useState(() => durations.work * 60);
  const [isRunning, setIsRunning] = useState(false);

  const timerRef = useRef(null);

  // ================= STATS TRACKING =================
  const [totalWorkSeconds, setTotalWorkSeconds] = useState(() => {
    return parseInt(localStorage.getItem('cozy_total_work_seconds') || '0', 10);
  });

  const [totalBreakSeconds, setTotalBreakSeconds] = useState(() => {
    return parseInt(localStorage.getItem('cozy_total_break_seconds') || '0', 10);
  });

  const [completedSessions, setCompletedSessions] = useState(() => {
    return parseInt(localStorage.getItem('cozy_completed_sessions') || '0', 10);
  });

  const [sessionHistory, setSessionHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('cozy_session_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Save durations & stats
  useEffect(() => {
    localStorage.setItem('cozy_pomo_durations', JSON.stringify(durations));
  }, [durations]);

  useEffect(() => {
    localStorage.setItem('cozy_total_work_seconds', totalWorkSeconds.toString());
  }, [totalWorkSeconds]);

  useEffect(() => {
    localStorage.setItem('cozy_total_break_seconds', totalBreakSeconds.toString());
  }, [totalBreakSeconds]);

  useEffect(() => {
    localStorage.setItem('cozy_completed_sessions', completedSessions.toString());
  }, [completedSessions]);

  useEffect(() => {
    localStorage.setItem('cozy_session_history', JSON.stringify(sessionHistory));
  }, [sessionHistory]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  // Update browser document title without emojis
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

  // Timer Tick Interval
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (phase === 'WORK') {
            setTotalWorkSeconds((s) => s + 1);
          } else {
            setTotalBreakSeconds((s) => s + 1);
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

  // Period end transition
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
      setIsRunning(true);
    } else {
      // Rest period complete -> Full session completed! (work + break)
      setCompletedSessions((prev) => {
        const next = prev + 1;
        const newEntry = {
          sessionNumber: next,
          workMinutes: durations.work,
          breakMinutes: selectedBreakType === 'SHORT' ? durations.short : durations.long,
          timeString: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setSessionHistory((h) => [newEntry, ...h.slice(0, 9)]);
        return next;
      });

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

  // Plus & Minus time adjustments
  const handleIncreaseTime = () => {
    cozyAudio.playClick();
    setTimeLeft((prev) => Math.min(180 * 60, prev + 60));
  };

  const handleDecreaseTime = () => {
    cozyAudio.playClick();
    setTimeLeft((prev) => Math.max(60, prev - 60));
  };

  // Break selections
  const handleSelectShortBreak = () => {
    cozyAudio.playClick();
    setSelectedBreakType('SHORT');
    if (phase === 'BREAK') {
      setIsRunning(false);
      setTimeLeft(durations.short * 60);
    }
  };

  const handleSelectLongBreak = () => {
    cozyAudio.playClick();
    setSelectedBreakType('LONG');
    if (phase === 'BREAK') {
      setIsRunning(false);
      setTimeLeft(durations.long * 60);
    }
  };

  const handleUpdateDurations = (newDurations) => {
    setDurations(newDurations);
    if (!isRunning) {
      if (phase === 'WORK') {
        setTimeLeft(newDurations.work * 60);
      } else {
        const bMins = selectedBreakType === 'SHORT' ? newDurations.short : newDurations.long;
        setTimeLeft(bMins * 60);
      }
    }
  };

  const handleResetStats = () => {
    setTotalWorkSeconds(0);
    setTotalBreakSeconds(0);
    setCompletedSessions(0);
    setSessionHistory([]);
    localStorage.removeItem('cozy_total_work_seconds');
    localStorage.removeItem('cozy_total_break_seconds');
    localStorage.removeItem('cozy_completed_sessions');
    localStorage.removeItem('cozy_session_history');
  };

  return (
    <div
      className={`w-screen h-screen min-h-screen overflow-hidden relative flex items-center justify-center bg-[#1c1109] select-none transition-colors duration-700 ${
        isDarkMode ? 'dark' : ''
      }`}
    >
      {/* 1. Fullscreen Wooden Desk Background: fills the display edge-to-edge */}
      <img
        src="/table.jpg"
        alt="Wooden Table"
        className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none pixel-crisp z-0"
        style={{ imageRendering: 'pixelated' }}
        onError={(e) => {
          e.currentTarget.src = '/table.png';
        }}
      />

      {/* Dark Mode Desk Dimmer */}
      {isDarkMode && (
        <div className="absolute inset-0 w-full h-full pointer-events-none z-5 bg-indigo-950/40 mix-blend-multiply transition-opacity duration-700" />
      )}

      {/* 2. Scaled-Up Prominent Handbook Stage (Fills 100vh on 16:9 displays!) */}
      <div
        className="relative z-10 w-full h-full max-w-[calc(100vh*1.6)] max-h-[calc(100vw/1.6)] aspect-[16/10] flex items-center justify-center"
        style={{
          containerType: 'inline-size',
        }}
      >
        {/* Handbook Artwork Image Layer: /book pomo.jpg */}
        <img
          src="/book pomo.jpg"
          alt="Open Adventure Handbook"
          className="absolute inset-0 w-full h-full object-contain pixel-crisp pointer-events-none select-none z-0"
          style={{ imageRendering: 'pixelated' }}
          onError={(e) => {
            e.currentTarget.src = '/book pomo.png';
          }}
        />

        {/* 3. Book Bookmark Side Tabs: Anchored strictly within the purple working zones */}
        <SideTabs
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
          isAnimationEnabled={isAnimationEnabled}
          setIsAnimationEnabled={setIsAnimationEnabled}
          showNotes={showNotes}
          onToggleNotes={() => setShowNotes((prev) => !prev)}
          showTodo={showTodo}
          onToggleTodo={() => setShowTodo((prev) => !prev)}
          showMusic={showMusic}
          onToggleMusic={() => setShowMusic((prev) => !prev)}
          showYouTube={showYouTube}
          onToggleYouTube={() => setShowYouTube((prev) => !prev)}
          onOpenStats={() => setIsStatsOpen(true)}
        />

        {/* ================= 4. FUNCTIONAL PAGE SECTIONS ================= */}
        <div className="absolute inset-0 z-10 pointer-events-auto">
          {/* ----- LEFT PAGE: NOTES & TO-DO ----- */}
          {/* Notes Slot (Left half of left page) */}
          {showNotes && (
            <section
              className="absolute parchment-slot rounded-[2px] overflow-hidden transition-all duration-150"
              style={{
                left: '14.8%',
                top: '17.3%',
                width: '18.8%',
                height: '62.0%',
              }}
              aria-label="Notes Journal"
            >
              <NotesWidget />
            </section>
          )}

          {/* To-Do Slot (Right half of left page) */}
          {showTodo && (
            <section
              className="absolute parchment-slot rounded-[2px] overflow-hidden transition-all duration-150"
              style={{
                left: '34.0%',
                top: '17.3%',
                width: '12.0%',
                height: '62.0%',
              }}
              aria-label="Quest To-Do List"
            >
              <TodoListWidget />
            </section>
          )}

          {/* ----- RIGHT PAGE: MEDIA & POMODORO TIMER ----- */}
          {/* Top-Left Slot: Music Widget (White / Brown / Pink Noise only) */}
          {showMusic && !isYouTubeExpanded && (
            <section
              className="absolute parchment-slot rounded-[2px] overflow-hidden transition-all duration-150"
              style={{
                left: '55.3%',
                top: '17.3%',
                width: '15.6%',
                height: '23.0%',
              }}
              aria-label="Noise Sound Generator"
            >
              <MusicWidget />
            </section>
          )}

          {/* Top-Right Slot: Mini YouTube Player with size readjustment */}
          {showYouTube && (
            <section
              className="absolute parchment-slot rounded-[2px] overflow-hidden transition-all duration-150"
              style={{
                left: isYouTubeExpanded ? '55.3%' : '71.5%',
                top: '17.3%',
                width: isYouTubeExpanded ? '31.5%' : '15.3%',
                height: isYouTubeExpanded ? '30.0%' : '23.0%',
                zIndex: isYouTubeExpanded ? 25 : 10,
              }}
              aria-label="YouTube Stream Player"
            >
              <EmbeddedYouTubeWidget
                isExpanded={isYouTubeExpanded}
                onToggleExpand={() => setIsYouTubeExpanded((prev) => !prev)}
              />
            </section>
          )}

          {/* Middle Slot: Digital Clock Display with +/- buttons */}
          <section
            className="absolute parchment-slot rounded-[2px] overflow-hidden transition-all duration-150"
            style={{
              left: '55.3%',
              top: isYouTubeExpanded ? '48.5%' : '41.2%',
              width: '31.5%',
              height: isYouTubeExpanded ? '15.5%' : '18.2%',
            }}
            aria-label="Pomodoro Digital Clock"
          >
            <TimerDisplayWidget
              formattedTime={formattedTime}
              isRunning={isRunning}
              isDarkMode={isDarkMode}
              phase={phase}
              onIncreaseTime={handleIncreaseTime}
              onDecreaseTime={handleDecreaseTime}
            />
          </section>

          {/* Bottom Slot: Start, Pause, Reset, Settings & Break Selector buttons */}
          <section
            className="absolute parchment-slot rounded-[2px] overflow-hidden transition-all duration-150"
            style={{
              left: '55.3%',
              top: isYouTubeExpanded ? '65.0%' : '60.5%',
              width: '31.5%',
              height: isYouTubeExpanded ? '14.5%' : '18.8%',
            }}
            aria-label="Timer Controls"
          >
            <TimerControlsWidget
              isRunning={isRunning}
              onStart={toggleStart}
              onPause={handlePause}
              onReset={handleReset}
              selectedBreakType={selectedBreakType}
              onSelectShortBreak={handleSelectShortBreak}
              onSelectLongBreak={handleSelectLongBreak}
              durations={durations}
              onUpdateDurations={handleUpdateDurations}
            />
          </section>
        </div>
      </div>

      {/* 5. Fullscreen Ambient Sunlight & Interactive Dust Motes across the entire application */}
      <SunlightBeam
        isDarkMode={isDarkMode}
        isAnimationEnabled={isAnimationEnabled}
      />
      <DustMotesCanvas
        isDarkMode={isDarkMode}
        isAnimationEnabled={isAnimationEnabled}
      />

      {/* 6. Adventurer Stats Modal Pop-up */}
      <StatsModal
        isOpen={isStatsOpen}
        onClose={() => setIsStatsOpen(false)}
        totalWorkSeconds={totalWorkSeconds}
        totalBreakSeconds={totalBreakSeconds}
        completedSessions={completedSessions}
        sessionHistory={sessionHistory}
        onResetStats={handleResetStats}
      />
    </div>
  );
}
