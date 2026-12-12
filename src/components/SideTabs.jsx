import React from 'react';
import { cozyAudio } from '../utils/audio';

/**
 * SideTabs:
 * Positions all 7 book tabs strictly within the purple working areas identified in the reference mockups:
 * - Left Edge Tabs (anchored flush to the book spine margin):
 *   1. Music / Record: /BUTTON 1 MUSIC.png
 *   2. Notes: /BUTTON 2 NOTES.png
 *   3. To-Do / Checklist: /BUTTON 3 TO-DO.png
 *   4. YouTube / Video: /BUTTON 3 YOUTUBE.png
 * - Right Edge Tabs (anchored flush to the right book edge, pointing outward):
 *   1. Animation Toggle: /BUTTON 7 ANIMATION TOGGLE.png (top)
 *   2. Theme Mode Tab: /BUTTON 6 DARK MODE.png (Day) / /BUTTON 8 LIGHT MODE.png (Dark) (middle)
 *   3. Stats Tab: /BUTTON 5 STATS.png (bottom)
 *
 * Micro-interactions:
 * - cursor: pointer
 * - :hover -> scale lift (1.05) & brightness
 * - :active -> tactile 2px downward nudge (translate-y-[2px])
 */
export default function SideTabs({
  isDarkMode,
  setIsDarkMode,
  isAnimationEnabled,
  setIsAnimationEnabled,
  showNotes,
  onToggleNotes,
  showTodo,
  onToggleTodo,
  showMusic,
  onToggleMusic,
  showYouTube,
  onToggleYouTube,
  onOpenStats,
}) {
  const handleTabClick = (callback) => {
    cozyAudio.playClick();
    if (callback) callback();
  };

  return (
    <>
      {/* ================= LEFT EDGE TABS ================= */}
      {/* 1. Music / Record Tab */}
      <button
        onClick={() => handleTabClick(onToggleMusic)}
        style={{
          left: '3.3%',
          top: '36.8%',
          width: '7.5%',
          height: '10.5%',
        }}
        className={`absolute z-20 cursor-pointer group focus:outline-none transition-all duration-150 hover:scale-105 hover:brightness-110 active:translate-y-[2px] ${
          showMusic ? 'opacity-100' : 'opacity-70 saturate-80'
        }`}
        title={`Music Player: ${showMusic ? 'Open' : 'Minimized'}`}
        aria-label="Toggle Music Player"
      >
        <img
          src="/BUTTON 1 MUSIC.png"
          alt="Music Tab"
          className={`w-full h-full object-contain pixel-crisp transition-all ${
            showMusic
              ? 'drop-shadow-[0_0_8px_rgba(245,180,90,0.7)]'
              : 'drop-shadow-sm group-hover:drop-shadow-[0_0_6px_rgba(245,180,90,0.5)]'
          }`}
        />
      </button>

      {/* 2. Notes Tab */}
      <button
        onClick={() => handleTabClick(onToggleNotes)}
        style={{
          left: 'calc(3.3% + 4px)',
          top: '47.7%',
          width: '7.5%',
          height: '9.8%',
        }}
        className={`absolute z-20 cursor-pointer group focus:outline-none transition-all duration-150 hover:scale-105 hover:brightness-110 active:translate-y-[2px] ${
          showNotes ? 'opacity-100' : 'opacity-70 saturate-80'
        }`}
        title={`Adventure Notes: ${showNotes ? 'Open' : 'Minimized'}`}
        aria-label="Toggle Adventure Notes"
      >
        <img
          src="/BUTTON 2 NOTES.png"
          alt="Notes Tab"
          className={`w-full h-full object-contain pixel-crisp transition-all ${
            showNotes
              ? 'drop-shadow-[0_0_8px_rgba(245,180,90,0.7)]'
              : 'drop-shadow-sm group-hover:drop-shadow-[0_0_6px_rgba(245,180,90,0.5)]'
          }`}
        />
      </button>

      {/* 3. To-Do Tab */}
      <button
        onClick={() => handleTabClick(onToggleTodo)}
        style={{
          left: 'calc(2.8% + 6px)',
          top: '57.2%',
          width: '7.8%',
          height: '9.8%',
        }}
        className={`absolute z-20 cursor-pointer group focus:outline-none transition-all duration-150 hover:scale-105 hover:brightness-110 active:translate-y-[2px] ${
          showTodo ? 'opacity-100' : 'opacity-70 saturate-80'
        }`}
        title={`Quest Checklist: ${showTodo ? 'Open' : 'Minimized'}`}
        aria-label="Toggle To-Do Checklist"
      >
        <img
          src="/BUTTON 3 TO-DO.png"
          alt="To-Do Tab"
          className={`w-full h-full object-contain pixel-crisp transition-all ${
            showTodo
              ? 'drop-shadow-[0_0_8px_rgba(245,180,90,0.7)]'
              : 'drop-shadow-sm group-hover:drop-shadow-[0_0_6px_rgba(245,180,90,0.5)]'
          }`}
        />
      </button>

      {/* 4. YouTube Tab */}
      <button
        onClick={() => handleTabClick(onToggleYouTube)}
        style={{
          left: 'calc(2.8% + 6px)',
          top: '67.4%',
          width: '7.8%',
          height: '9.8%',
        }}
        className={`absolute z-20 cursor-pointer group focus:outline-none transition-all duration-150 hover:scale-105 hover:brightness-110 active:translate-y-[2px] ${
          showYouTube ? 'opacity-100' : 'opacity-70 saturate-80'
        }`}
        title={`YouTube Stream: ${showYouTube ? 'Open' : 'Minimized'}`}
        aria-label="Toggle YouTube Stream"
      >
        <img
          src="/BUTTON 3 YOUTUBE.png"
          alt="YouTube Tab"
          className={`w-full h-full object-contain pixel-crisp transition-all ${
            showYouTube
              ? 'drop-shadow-[0_0_8px_rgba(245,180,90,0.7)]'
              : 'drop-shadow-sm group-hover:drop-shadow-[0_0_6px_rgba(245,180,90,0.5)]'
          }`}
        />
      </button>

      {/* ================= RIGHT EDGE TABS ================= */}
      {/* 5. Animation Toggle Tab (Top) */}
      <button
        onClick={() => handleTabClick(() => setIsAnimationEnabled(!isAnimationEnabled))}
        style={{
          left: '89.8%',
          top: '32.0%',
          width: '7.0%',
          height: '10.0%',
        }}
        className="absolute z-20 cursor-pointer group focus:outline-none transition-all duration-150 hover:scale-105 hover:brightness-110 active:translate-y-[2px]"
        title={`Ambient Light Breath & Dust Motes: ${isAnimationEnabled ? 'Enabled' : 'Paused'}`}
        aria-label="Toggle Ambient Animations"
      >
        <div className="w-full h-full scale-x-[-1]">
          <img
            src="/BUTTON 7 ANIMATION TOGGLE.png"
            alt="Animation Toggle"
            className={`w-full h-full object-contain pixel-crisp transition-all ${
              isAnimationEnabled
                ? 'drop-shadow-[0_0_8px_rgba(245,180,90,0.6)]'
                : 'opacity-65 saturate-60 drop-shadow-sm'
            }`}
          />
        </div>
      </button>

      {/* 6. Theme Mode Toggle Tab (Middle) */}
      <button
        onClick={() => handleTabClick(() => setIsDarkMode(!isDarkMode))}
        style={{
          left: '89.8%',
          top: '44.5%',
          width: '7.0%',
          height: '9.8%',
        }}
        className="absolute z-20 cursor-pointer group focus:outline-none transition-all duration-150 hover:scale-105 hover:brightness-110 active:translate-y-[2px]"
        title={isDarkMode ? 'Switch to Sunlit Day Mode' : 'Switch to Midnight Candlelight Mode'}
        aria-label="Toggle Day / Night Mode"
      >
        <div className="w-full h-full scale-x-[-1]">
          {isDarkMode ? (
            <img
              src="/BUTTON 8 LIGHT MODE.png"
              alt="Switch to Light Mode"
              className="w-full h-full object-contain pixel-crisp drop-shadow-[0_0_10px_rgba(255,200,100,0.85)]"
            />
          ) : (
            <img
              src="/BUTTON 6 DARK MODE.png"
              alt="Switch to Dark Mode"
              className="w-full h-full object-contain pixel-crisp drop-shadow-sm group-hover:drop-shadow-[0_0_8px_rgba(245,180,90,0.5)]"
            />
          )}
        </div>
      </button>

      {/* 7. Stats Tab (Bottom) */}
      <button
        onClick={() => handleTabClick(onOpenStats)}
        style={{
          left: '89.8%',
          top: '54.7%',
          width: '7.0%',
          height: '10.0%',
        }}
        className="absolute z-20 cursor-pointer group focus:outline-none transition-all duration-150 hover:scale-105 hover:brightness-110 active:translate-y-[2px]"
        title="Open Adventurer Session Log"
        aria-label="Open Adventurer Stats"
      >
        <div className="w-full h-full scale-x-[-1]">
          <img
            src="/BUTTON 5 STATS.png"
            alt="Stats Tab"
            className="w-full h-full object-contain pixel-crisp drop-shadow-sm group-hover:drop-shadow-[0_0_8px_rgba(245,180,90,0.5)]"
          />
        </div>
      </button>
    </>
  );
}
