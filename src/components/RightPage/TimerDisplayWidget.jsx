import React from 'react';

/**
 * TimerDisplayWidget:
 * Sized proportionally with container units (cqw) to lock in the 125% mockup scale across all zoom levels.
 * - LCD digital display fills the entire center bezel with large 25:00 digits
 * - Pixelated '+' and '-' buttons fill the left and right sides
 * - Zero emojis
 */
export default function TimerDisplayWidget({
  formattedTime,
  isRunning,
  isDarkMode,
  phase,
  onIncreaseTime,
  onDecreaseTime,
}) {
  return (
    <div
      className="w-full h-full flex items-center justify-between box-border select-none relative overflow-hidden bg-[#e69d6a]/15 dark:bg-[#1a0f26]/40"
      style={{
        padding: 'clamp(4px, 0.7cqw, 12px) clamp(6px, 1.0cqw, 16px)',
      }}
    >
      {/* Left Side Buttons (+ and -) */}
      <div
        className="flex flex-col justify-between h-full flex-shrink-0"
        style={{ width: 'clamp(20px, 2.5cqw, 38px)' }}
      >
        <button
          onClick={onIncreaseTime}
          style={{
            height: '46%',
            fontSize: 'clamp(14px, 1.8cqw, 26px)',
          }}
          className="w-full bg-[#db8e5c] hover:bg-[#e89966] active:translate-y-[2px] border-2 border-[#542413] rounded-[2px] flex items-center justify-center font-pixel font-bold text-[#35150a] shadow-[inset_0_1px_0_rgba(255,235,210,0.5)] transition-all hover:drop-shadow-[0_0_6px_rgba(245,180,90,0.6)] cursor-pointer leading-none"
          title="Increase Time (+1 min)"
          aria-label="Increase Time"
        >
          +
        </button>
        <button
          onClick={onDecreaseTime}
          style={{
            height: '46%',
            fontSize: 'clamp(14px, 1.8cqw, 26px)',
          }}
          className="w-full bg-[#db8e5c] hover:bg-[#e89966] active:translate-y-[2px] border-2 border-[#542413] rounded-[2px] flex items-center justify-center font-pixel font-bold text-[#35150a] shadow-[inset_0_1px_0_rgba(255,235,210,0.5)] transition-all hover:drop-shadow-[0_0_6px_rgba(245,180,90,0.6)] cursor-pointer leading-none"
          title="Decrease Time (-1 min)"
          aria-label="Decrease Time"
        >
          -
        </button>
      </div>

      {/* Center LCD Clock Frame - Fills the central area matching the mockup */}
      <div
        className="relative bg-[#ebd2ab] dark:bg-[#2e1710] border-[3px] sm:border-[4px] border-[#5b2f1e] rounded-sm shadow-[inset_0_2px_4px_rgba(0,0,0,0.35),0_3px_0_#381c12] flex-1 h-full mx-2 flex items-center justify-center overflow-hidden"
        style={{
          padding: 'clamp(3px, 0.5cqw, 8px) clamp(6px, 1.0cqw, 16px)',
        }}
      >
        {/* LCD Inset Bezel */}
        <div className="w-full h-full bg-[#fcedcf] dark:bg-[#180a08] border-2 border-[#81452e] dark:border-[#522312] rounded-[2px] shadow-inner flex items-center justify-center px-2">
          <span
            style={{
              fontSize: 'clamp(28px, 4.4cqw, 68px)',
              lineHeight: '1',
              letterSpacing: 'clamp(1px, 0.3cqw, 4px)',
            }}
            className={`font-timer font-bold text-[#2e140d] dark:text-[#ffba66] select-none transition-all ${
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
      <div
        className="flex flex-col justify-between h-full flex-shrink-0"
        style={{ width: 'clamp(20px, 2.5cqw, 38px)' }}
      >
        <button
          onClick={onIncreaseTime}
          style={{
            height: '46%',
            fontSize: 'clamp(14px, 1.8cqw, 26px)',
          }}
          className="w-full bg-[#db8e5c] hover:bg-[#e89966] active:translate-y-[2px] border-2 border-[#542413] rounded-[2px] flex items-center justify-center font-pixel font-bold text-[#35150a] shadow-[inset_0_1px_0_rgba(255,235,210,0.5)] transition-all hover:drop-shadow-[0_0_6px_rgba(245,180,90,0.6)] cursor-pointer leading-none"
          title="Increase Time (+1 min)"
          aria-label="Increase Time"
        >
          +
        </button>
        <button
          onClick={onDecreaseTime}
          style={{
            height: '46%',
            fontSize: 'clamp(14px, 1.8cqw, 26px)',
          }}
          className="w-full bg-[#db8e5c] hover:bg-[#e89966] active:translate-y-[2px] border-2 border-[#542413] rounded-[2px] flex items-center justify-center font-pixel font-bold text-[#35150a] shadow-[inset_0_1px_0_rgba(255,235,210,0.5)] transition-all hover:drop-shadow-[0_0_6px_rgba(245,180,90,0.6)] cursor-pointer leading-none"
          title="Decrease Time (-1 min)"
          aria-label="Decrease Time"
        >
          -
        </button>
      </div>
    </div>
  );
}
