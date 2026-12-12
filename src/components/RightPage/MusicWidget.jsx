import React, { useState } from 'react';
import { cozyAudio } from '../../utils/audio';

const NOISE_TRACKS = [
  { id: 'brown', title: 'Brown Noise', subtitle: 'Deep Cozy Hum' },
  { id: 'pink', title: 'Pink Noise', subtitle: 'Balanced Rain Rustle' },
  { id: 'white', title: 'White Noise', subtitle: 'Crisp Static Flow' },
];

/**
 * MusicWidget:
 * Sized proportionally with container units (cqw) to match the 125% mockup scale across all zoom levels.
 * - Prominent vinyl record spinning on the left
 * - Waveform visualization & noise controls
 * - Draggable volume slider with left mute and right full volume
 * - Zero emojis
 */
export default function MusicWidget() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [volume, setVolume] = useState(0.5);

  const currentTrack = NOISE_TRACKS[trackIndex];

  const handleTogglePlay = () => {
    cozyAudio.playClick();
    const active = cozyAudio.togglePlay(currentTrack.id);
    setIsPlaying(active);
  };

  const handleNextTrack = () => {
    cozyAudio.playClick();
    const nextIdx = (trackIndex + 1) % NOISE_TRACKS.length;
    setTrackIndex(nextIdx);
    if (isPlaying) {
      cozyAudio.startNoise(NOISE_TRACKS[nextIdx].id);
    }
  };

  const handlePrevTrack = () => {
    cozyAudio.playClick();
    const prevIdx = (trackIndex - 1 + NOISE_TRACKS.length) % NOISE_TRACKS.length;
    setTrackIndex(prevIdx);
    if (isPlaying) {
      cozyAudio.startNoise(NOISE_TRACKS[prevIdx].id);
    }
  };

  const handleVolumeChange = (e) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    cozyAudio.setVolume(val);
  };

  return (
    <div
      className="w-full h-full flex flex-col justify-between box-border select-none overflow-hidden bg-[#e69d6a]/20 dark:bg-[#20152b]/50"
      style={{
        padding: 'clamp(5px, 0.8cqw, 14px) clamp(6px, 1.0cqw, 16px)',
      }}
    >
      {/* Top section: Large Vinyl Record + Track Info & Controls */}
      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-h-0">
        {/* Pixel Spinning Vinyl Record */}
        <div
          style={{
            width: 'clamp(46px, 5.8cqw, 92px)',
            height: 'clamp(46px, 5.8cqw, 92px)',
          }}
          className="relative flex-shrink-0 flex items-center justify-center"
        >
          <div
            className={`w-full h-full rounded-full bg-[#181212] border-2 border-[#3d271d] shadow-md flex items-center justify-center relative overflow-hidden transition-transform ${
              isPlaying ? 'animate-[spin_4s_linear_infinite]' : ''
            }`}
          >
            {/* Vinyl grooves */}
            <div className="absolute inset-1 rounded-full border border-[#2e201b]/70" />
            <div className="absolute inset-2.5 rounded-full border border-[#3b2b24]/60" />
            {/* Center label */}
            <div
              style={{
                width: 'clamp(14px, 1.8cqw, 28px)',
                height: 'clamp(14px, 1.8cqw, 28px)',
              }}
              className="rounded-full bg-[#d78248] border border-[#582c19] flex items-center justify-center"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-[#181212]" />
            </div>
          </div>
        </div>

        {/* Track Title, Waveform & Buttons */}
        <div className="flex-1 min-w-0 flex flex-col justify-center">
          <div className="flex items-center justify-between gap-1">
            <span
              className="font-pixel font-bold text-[#3d1a0e] dark:text-[#ffedd5] truncate leading-tight"
              style={{ fontSize: 'clamp(11px, 1.35cqw, 20px)' }}
            >
              {currentTrack.title}
            </span>

            {/* Waveform graphic */}
            <div
              style={{ height: 'clamp(10px, 1.3cqw, 20px)' }}
              className="flex items-end gap-0.5 flex-shrink-0"
            >
              <span
                style={{ width: 'clamp(2px, 0.25cqw, 4px)' }}
                className={`bg-[#8b452b] dark:bg-[#f59e0b] rounded-[1px] transition-all duration-200 ${
                  isPlaying ? 'h-full animate-pulse' : 'h-1/3'
                }`}
              />
              <span
                style={{ width: 'clamp(2px, 0.25cqw, 4px)' }}
                className={`bg-[#8b452b] dark:bg-[#f59e0b] rounded-[1px] transition-all duration-300 ${
                  isPlaying ? 'h-2/3 animate-bounce' : 'h-1/2'
                }`}
              />
              <span
                style={{ width: 'clamp(2px, 0.25cqw, 4px)' }}
                className={`bg-[#8b452b] dark:bg-[#f59e0b] rounded-[1px] transition-all duration-150 ${
                  isPlaying ? 'h-full animate-pulse' : 'h-1/4'
                }`}
              />
              <span
                style={{ width: 'clamp(2px, 0.25cqw, 4px)' }}
                className={`bg-[#8b452b] dark:bg-[#f59e0b] rounded-[1px] transition-all duration-250 ${
                  isPlaying ? 'h-4/5 animate-bounce' : 'h-1/3'
                }`}
              />
            </div>
          </div>

          <div
            style={{ fontSize: 'clamp(9px, 1.0cqw, 15px)' }}
            className="text-[#733e28]/75 dark:text-[#fed7aa]/60 font-mono truncate mb-1"
          >
            {currentTrack.subtitle}
          </div>

          {/* Mini Play/Pause and Skip buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrevTrack}
              style={{ fontSize: 'clamp(10px, 1.1cqw, 16px)' }}
              className="text-[#5c2817] hover:text-[#2d1107] dark:text-[#f8d2b0] active:translate-y-[1px] font-pixel px-1 cursor-pointer"
              title="Previous Noise"
              aria-label="Previous Noise"
            >
              |&#9664;
            </button>

            <button
              onClick={handleTogglePlay}
              style={{
                fontSize: 'clamp(10px, 1.15cqw, 17px)',
                padding: 'clamp(2px, 0.3cqw, 6px) clamp(8px, 1.0cqw, 16px)',
              }}
              className={`border-2 rounded-[2px] font-bold font-pixel transition-all cursor-pointer ${
                isPlaying
                  ? 'bg-[#c96937] text-white border-[#592716] shadow-inner'
                  : 'bg-[#e59966] text-[#34170c] border-[#5e2b17] hover:bg-[#efa675]'
              } active:translate-y-[1px]`}
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? 'PAUSE' : 'PLAY'}
            </button>

            <button
              onClick={handleNextTrack}
              style={{ fontSize: 'clamp(10px, 1.1cqw, 16px)' }}
              className="text-[#5c2817] hover:text-[#2d1107] dark:text-[#f8d2b0] active:translate-y-[1px] font-pixel px-1 cursor-pointer"
              title="Skip to Next Noise"
              aria-label="Skip to Next Noise"
            >
              &#9654;|
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Section: Volume Slider with Left (Mute) and Right (Full) */}
      <div className="flex items-center gap-2 pt-1 border-t border-[#82442d]/25 mt-1">
        <button
          onClick={() => {
            setVolume(0);
            cozyAudio.setVolume(0);
          }}
          className="text-[#733e28] dark:text-[#fed7aa]/70 hover:text-[#3d1a0e] select-none cursor-pointer"
          title="Mute"
          aria-label="Mute"
        >
          <svg
            style={{ width: 'clamp(12px, 1.3cqw, 20px)', height: 'clamp(12px, 1.3cqw, 20px)' }}
            className="fill-current"
            viewBox="0 0 16 16"
          >
            <path d="M2 5v6h3l4 4V1L5 5H2zm11.5 3c0-1.77-1.02-3.29-2.5-4.03v1.79c.67.51 1.1 1.32 1.1 2.24s-.43 1.73-1.1 2.24v1.79c1.48-.74 2.5-2.26 2.5-4.03z" />
          </svg>
        </button>

        <input
          type="range"
          min="0"
          max="1"
          step="0.02"
          value={volume}
          onChange={handleVolumeChange}
          style={{ height: 'clamp(5px, 0.7cqw, 10px)' }}
          className="flex-1 bg-[#965436]/40 dark:bg-[#4d2716] rounded-none appearance-none cursor-pointer accent-[#cf7640] border border-[#6b3520]/50"
          title={`Volume: ${Math.round(volume * 100)}%`}
          aria-label="Volume Slider"
        />

        <button
          onClick={() => {
            setVolume(1);
            cozyAudio.setVolume(1);
          }}
          className="text-[#733e28] dark:text-[#fed7aa]/70 hover:text-[#3d1a0e] select-none cursor-pointer"
          title="Max Volume"
          aria-label="Max Volume"
        >
          <svg
            style={{ width: 'clamp(13px, 1.4cqw, 22px)', height: 'clamp(13px, 1.4cqw, 22px)' }}
            className="fill-current"
            viewBox="0 0 16 16"
          >
            <path d="M2 5v6h3l4 4V1L5 5H2zm9 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM9 1.07v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
