import React, { useState, useEffect } from 'react';
import { cozyAudio } from '../../utils/audio';

// Reliable, evergreen lofi & ambient video embeds
const RELIABLE_STREAMS = [
  { id: 'jfKfPfyJRdk', title: 'lofi hip hop radio - beats to relax/study to' },
  { id: '5yx6BWlEVcY', title: 'chillhop radio - jazzy beats' },
  { id: 'S4_xZ-8wS7c', title: 'cozy ambient coffee shop' },
  { id: '4xDzrJKXOOY', title: 'synthwave chill radio' },
];

/**
 * EmbeddedYouTubeWidget:
 * Sized proportionally with container units (cqw) to match the 125% mockup scale across all zoom levels.
 * - Mini YouTube video player for the top-right page slot
 * - Channel switcher, custom URL input, and expand toggle
 * - Dependable video IDs
 * - Zero emojis
 */
export default function EmbeddedYouTubeWidget({ isExpanded, onToggleExpand }) {
  const [streamIndex, setStreamIndex] = useState(0);
  const [customId, setCustomId] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const activeVideoId = customId || RELIABLE_STREAMS[streamIndex].id;
  const currentTitle = customId
    ? 'custom stream'
    : RELIABLE_STREAMS[streamIndex].title;

  // Pause synthesized ambient sound while YouTube is active
  useEffect(() => {
    if (cozyAudio.isPlaying) {
      cozyAudio.stopNoise();
    }
  }, []);

  const handleNextStream = (e) => {
    e.stopPropagation();
    cozyAudio.playClick();
    setCustomId('');
    setStreamIndex((prev) => (prev + 1) % RELIABLE_STREAMS.length);
  };

  const handleApplyCustom = (e) => {
    e.preventDefault();
    cozyAudio.playClick();
    const clean = customId.trim();
    if (clean) {
      // Extract video ID if full URL was pasted
      const match = clean.match(/(?:youtu\.be\/|v=|\/embed\/|\/live\/)([a-zA-Z0-9_-]{11})/);
      if (match) {
        setCustomId(match[1]);
      }
    }
    setIsEditing(false);
  };

  return (
    <div
      className="w-full h-full flex flex-col justify-between box-border select-none overflow-hidden bg-[#241712]/95 border border-[#6d3723]/50"
      style={{
        padding: 'clamp(4px, 0.6cqw, 10px)',
      }}
    >
      {/* Header bar: Title and Resize / Switch Stream buttons */}
      <div className="flex items-center justify-between pb-1 px-1 border-b border-[#82442d]/40 flex-shrink-0">
        <span
          className="font-pixel font-bold text-[#f2cb9f] truncate max-w-[55%]"
          style={{ fontSize: 'clamp(9.5px, 1.1cqw, 16px)' }}
          title={currentTitle}
        >
          {currentTitle}
        </span>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            onClick={() => setIsEditing((prev) => !prev)}
            style={{
              fontSize: 'clamp(8.5px, 0.95cqw, 14px)',
              padding: 'clamp(1px, 0.2cqw, 4px) clamp(5px, 0.6cqw, 10px)',
            }}
            className="bg-[#c9713b] hover:bg-[#d87f48] active:translate-y-[1px] text-white border border-[#5d2a17] rounded-[2px] font-pixel font-bold cursor-pointer"
            title="Custom Video URL / ID"
          >
            URL
          </button>

          <button
            onClick={handleNextStream}
            style={{
              fontSize: 'clamp(8.5px, 0.95cqw, 14px)',
              padding: 'clamp(1px, 0.2cqw, 4px) clamp(5px, 0.6cqw, 10px)',
            }}
            className="bg-[#df8f58] hover:bg-[#eaa06b] active:translate-y-[1px] text-[#2c1308] border border-[#5d2a17] rounded-[2px] font-pixel font-bold cursor-pointer"
            title="Switch Video Stream"
            aria-label="Switch Video Stream"
          >
            NEXT &#9654;
          </button>

          {onToggleExpand && (
            <button
              onClick={() => {
                cozyAudio.playClick();
                onToggleExpand();
              }}
              style={{
                fontSize: 'clamp(8.5px, 0.95cqw, 14px)',
                padding: 'clamp(1px, 0.2cqw, 4px) clamp(5px, 0.6cqw, 10px)',
              }}
              className="bg-[#b86938] hover:bg-[#c97843] active:translate-y-[1px] text-white border border-[#5d2a17] rounded-[2px] font-pixel font-bold cursor-pointer"
              title={isExpanded ? 'Minimize Player' : 'Expand Player Size'}
              aria-label="Resize YouTube Player"
            >
              {isExpanded ? 'MIN' : 'EXPAND'}
            </button>
          )}
        </div>
      </div>

      {/* Optional custom URL input drawer */}
      {isEditing && (
        <form onSubmit={handleApplyCustom} className="flex gap-1 py-1 px-1 bg-[#1a0f0a] border-b border-[#713925]">
          <input
            type="text"
            value={customId}
            onChange={(e) => setCustomId(e.target.value)}
            placeholder="Paste YouTube URL or ID..."
            className="flex-1 min-w-0 bg-[#2d160e] text-[#ffedd5] text-[10px] px-1 py-0.5 border border-[#834731] font-pixel outline-none"
          />
          <button
            type="submit"
            className="px-2 py-0.5 bg-[#df8f58] text-[#2c1308] font-bold text-[9px] font-pixel"
          >
            SET
          </button>
        </form>
      )}

      {/* Embedded Video Iframe */}
      <div className="relative w-full flex-1 mt-1 rounded-[2px] overflow-hidden bg-black border border-[#713925]">
        <iframe
          className="absolute inset-0 w-full h-full object-cover"
          src={`https://www.youtube-nocookie.com/embed/${activeVideoId}?autoplay=0&enablejsapi=1`}
          title={currentTitle}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </div>
  );
}
