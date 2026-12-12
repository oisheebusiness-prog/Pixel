import React, { useState } from 'react';
import { cozyAudio } from '../../utils/audio';

const PRESETS = [
  { id: 'jfKfPfyJRdk', title: 'Lofi Girl - Beats to relax/study' },
  { id: '5qap5aO4i9A', title: 'Lofi Hip Hop Radio - Beats to sleep/chill' },
  { id: 'WPni755-Krg', title: 'Cozy Tavern & Hearth Ambience' },
];

/**
 * YouTubeModal:
 * Retro parchment popup for YouTube lofi ambient streams.
 */
export default function YouTubeModal({ isOpen, onClose }) {
  const [videoId, setVideoId] = useState(PRESETS[0].id);
  const [customInput, setCustomInput] = useState('');

  if (!isOpen) return null;

  const handleClose = () => {
    cozyAudio.playClick();
    onClose();
  };

  const handleSelectPreset = (id) => {
    cozyAudio.playClick();
    setVideoId(id);
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    cozyAudio.playClick();
    // Extract video ID if full URL pasted
    const match = customInput.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([^&?/\s]+)/);
    if (match && match[1]) {
      setVideoId(match[1]);
    } else {
      setVideoId(customInput.trim());
    }
    setCustomInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none">
      <div className="relative w-full max-w-xl bg-[#eec89e] border-4 border-[#592c19] rounded-lg p-4 shadow-[0_12px_36px_rgba(0,0,0,0.6)] font-pixel text-[#3a180d]">
        {/* Header */}
        <div className="flex items-center justify-between pb-2 mb-3 border-b-2 border-[#783e28]/40">
          <div className="flex items-center gap-2">
            <span className="text-xl"></span>
            <h3 className="text-lg font-bold tracking-wider">
              Cozy Adventure Radio
            </h3>
          </div>
          <button
            onClick={handleClose}
            className="w-7 h-7 flex items-center justify-center bg-[#cf7945] hover:bg-[#e08953] active:translate-y-[2px] border-2 border-[#542413] rounded text-white font-bold"
          >
            
          </button>
        </div>

        {/* Video Frame */}
        <div className="relative w-full aspect-video bg-black rounded border-2 border-[#592c19] overflow-hidden mb-3">
          <iframe
            className="w-full h-full"
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`}
            title="YouTube cozy player"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>

        {/* Preset Channels */}
        <div className="space-y-1.5 mb-3">
          <div className="text-xs font-bold text-[#642f1a] uppercase">Presets:</div>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                onClick={() => handleSelectPreset(p.id)}
                className={`px-2 py-1 text-xs rounded border transition-all ${
                  videoId === p.id
                    ? 'bg-[#bc612c] text-white border-[#54210e]'
                    : 'bg-[#f7dfbe] text-[#421d10] border-[#81462f] hover:bg-[#faebd4]'
                }`}
              >
                {p.title}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Video input */}
        <form onSubmit={handleCustomSubmit} className="flex gap-2">
          <input
            type="text"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="Paste YouTube Video ID or URL..."
            className="flex-1 bg-[#faebd4] border-2 border-[#773a21] rounded px-2.5 py-1 text-xs text-[#3a180d] outline-none"
          />
          <button
            type="submit"
            className="px-3 py-1 bg-[#df8d57] hover:bg-[#e99a66] border-2 border-[#592714] rounded text-xs font-bold text-[#2d1208]"
          >
            Play
          </button>
        </form>
      </div>
    </div>
  );
}
