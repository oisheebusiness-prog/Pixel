import React from 'react';

/**
 * SunlightBeam:
 * Fullscreen ambient lighting overlay across the entire application:
 * - Day Mode: Rich warm amber & golden sunbeam casting vibrant, cozy sunlight from the top-right.
 *   - Extended across 100% of the screen with ZERO cutoffs (full width & height edge-to-edge).
 *   - Utilizes `mix-blend-mode: overlay` and `mix-blend-mode: soft-light` to completely eliminate
 *     the milky washed-out haze while keeping dark ink crisp and boosting warm color saturation.
 * - Dark Mode: Ambient celestial blue moonbeam extending smoothly across the midnight scene.
 * - Gentle breathing animation simulating sunlight filtering through tree leaves.
 * - pointer-events: none so it never interferes with clicks.
 */
export default function SunlightBeam({ isDarkMode, isAnimationEnabled }) {
  if (isDarkMode) {
    return (
      <div className="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-hidden">
        {/* 1. Fullscreen Cool Moonlight Ambiance (Extends across 100% of the screen) */}
        <div
          className={`absolute inset-0 w-full h-full transition-all duration-700 ${
            isAnimationEnabled ? 'animate-sunlight' : ''
          }`}
          style={{
            background:
              'radial-gradient(ellipse 130% 120% at 88% 6%, rgba(125, 180, 255, 0.22) 0%, rgba(80, 135, 245, 0.14) 40%, rgba(35, 70, 175, 0.08) 70%, rgba(20, 40, 120, 0.04) 100%)',
            mixBlendMode: 'screen',
          }}
        />

        {/* 2. Deep Mystical Midnight Overlay (Enhances rich blues and shadows) */}
        <div
          className="absolute inset-0 w-full h-full"
          style={{
            background:
              'linear-gradient(220deg, rgba(140, 190, 255, 0.15) 0%, rgba(70, 110, 230, 0.10) 45%, rgba(30, 50, 150, 0.05) 80%, transparent 100%)',
            mixBlendMode: 'overlay',
          }}
        />
      </div>
    );
  }

  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-hidden">
      {/* 1. Fullscreen Vibrant Warmth & Saturation (Overlay Mode)
          - Extends across 100% of the screen from top-right to bottom-left with zero cutoffs
          - Uses `overlay` to enrich warm wood and parchment tones without washing out black ink or dark outlines */}
      <div
        className={`absolute inset-0 w-full h-full transition-all duration-700 ${
          isAnimationEnabled ? 'animate-sunlight' : ''
        }`}
        style={{
          background:
            'radial-gradient(ellipse 140% 130% at 90% 5%, rgba(251, 165, 36, 0.24) 0%, rgba(245, 135, 25, 0.18) 35%, rgba(225, 105, 18, 0.12) 65%, rgba(195, 80, 12, 0.07) 100%)',
          mixBlendMode: 'overlay',
        }}
      />

      {/* 2. Fullscreen Ambient Golden Diffusion (Soft-Light Mode)
          - Bathes the entire scene in soft, cozy afternoon sunlight
          - Covers edge-to-edge seamlessly */}
      <div
        className="absolute inset-0 w-full h-full"
        style={{
          background:
            'linear-gradient(225deg, rgba(255, 195, 60, 0.22) 0%, rgba(251, 165, 36, 0.15) 30%, rgba(245, 130, 20, 0.10) 65%, rgba(217, 95, 15, 0.05) 100%)',
          mixBlendMode: 'soft-light',
        }}
      />

      {/* 3. Luminous Sunbeam Core (Top-right window light source)
          - Gentle golden glow focused at the top-right foliage
          - Low opacity so it highlights without causing any milky or washed out film */}
      <div
        className={`absolute inset-0 w-full h-full transition-all duration-700 ${
          isAnimationEnabled ? 'animate-sunlight' : ''
        }`}
        style={{
          background:
            'radial-gradient(ellipse 70% 60% at 92% 4%, rgba(255, 205, 90, 0.22) 0%, rgba(250, 160, 40, 0.12) 40%, rgba(235, 115, 25, 0.04) 70%, transparent 85%)',
          mixBlendMode: 'screen',
        }}
      />

      {/* 4. Subtle Golden Ray Shafts (Simulates light passing through window panes / tree branches)
          - Stretches across the full diagonal with zero cutoff */}
      <div
        className="absolute inset-0 w-full h-full opacity-60"
        style={{
          background:
            'repeating-linear-gradient(220deg, transparent, transparent 120px, rgba(255, 185, 55, 0.04) 120px, rgba(255, 185, 55, 0.04) 220px)',
          mixBlendMode: 'overlay',
        }}
      />
    </div>
  );
}
