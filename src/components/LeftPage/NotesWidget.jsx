import React, { useState, useEffect } from 'react';
import { cozyAudio } from '../../utils/audio';

/**
 * NotesWidget:
 * Sized proportionally with container units (cqw) to match the 125% mockup scale across all zoom levels.
 * - Scrollable lined notepad textarea
 * - Save button and New Note button matching mockup
 * - Ruled lines matching text baseline
 * - Zero emojis
 */
export default function NotesWidget() {
  const [notes, setNotes] = useState(() => {
    return localStorage.getItem('cozy_pomo_notes') || '';
  });

  const [savedStatus, setSavedStatus] = useState(false);

  useEffect(() => {
    localStorage.setItem('cozy_pomo_notes', notes);
  }, [notes]);

  const handleSave = () => {
    cozyAudio.playClick();
    localStorage.setItem('cozy_pomo_notes', notes);
    setSavedStatus(true);
    setTimeout(() => setSavedStatus(false), 2000);
  };

  const handleNewNote = () => {
    cozyAudio.playClick();
    if (notes.trim() && !window.confirm('Start a new blank note page?')) {
      return;
    }
    setNotes('');
    localStorage.setItem('cozy_pomo_notes', '');
  };

  return (
    <div
      className="w-full h-full flex flex-col justify-between box-border select-text overflow-hidden bg-[#e69d6a]/15 dark:bg-[#1f132b]/40"
      style={{
        padding: 'clamp(5px, 0.8cqw, 14px) clamp(6px, 1.0cqw, 18px)',
      }}
    >
      {/* Slot Header: "Notes" with dashed separator matching mockup */}
      <div className="flex items-center justify-between pb-1 border-b-2 border-dashed border-[#82442d]/40 flex-shrink-0">
        <h2
          className="font-pixel font-bold text-[#442217] dark:text-[#ffedd5] tracking-wider select-none"
          style={{ fontSize: 'clamp(13px, 1.6cqw, 24px)' }}
        >
          Notes
        </h2>
        {savedStatus ? (
          <span
            style={{ fontSize: 'clamp(9px, 1.0cqw, 14px)' }}
            className="text-[#4d7c0f] dark:text-[#84cc16] font-mono select-none font-bold"
          >
            [SAVED]
          </span>
        ) : (
          notes.length > 0 && (
            <span
              style={{ fontSize: 'clamp(9px, 1.0cqw, 14px)' }}
              className="text-[#733e28]/70 dark:text-[#fed7aa]/60 font-mono select-none"
            >
              {notes.length} ch
            </span>
          )
        )}
      </div>

      {/* Retro freeform lined notepad textarea */}
      <div className="relative flex-1 w-full my-1 min-h-0 overflow-hidden">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Document thoughts, quests, and study goals here..."
          spellCheck={false}
          className="w-full h-full bg-transparent resize-none border-none outline-none font-pixel text-[#30140b] dark:text-[#ffedd5] placeholder-[#5a2715]/75 dark:placeholder-[#fed7aa]/60 overflow-y-auto pr-1 selection:bg-[#c47743] selection:text-white"
          style={{
            fontSize: 'clamp(11px, 1.3cqw, 19px)',
            lineHeight: 'clamp(22px, 2.5cqw, 36px)',
            backgroundImage:
              'repeating-linear-gradient(transparent, transparent clamp(21px, 2.4cqw, 35px), rgba(130, 68, 45, 0.2) clamp(22px, 2.5cqw, 36px))',
            backgroundAttachment: 'local',
          }}
        />
      </div>

      {/* Bottom Action Bar: Save and New Note matching mockup */}
      <div className="flex items-center justify-between pt-1 border-t border-[#82442d]/30 flex-shrink-0 select-none">
        <button
          onClick={handleSave}
          style={{
            fontSize: 'clamp(10px, 1.15cqw, 16px)',
            padding: 'clamp(2px, 0.3cqw, 6px) clamp(6px, 0.8cqw, 12px)',
          }}
          className="flex items-center gap-1 bg-[#df9765] hover:bg-[#e9a473] active:translate-y-[1px] border-2 border-[#582715] rounded-[2px] font-bold text-[#35150a] font-pixel transition-all cursor-pointer"
          title="Save note to storage"
        >
          <svg
            style={{ width: 'clamp(10px, 1.1cqw, 16px)', height: 'clamp(10px, 1.1cqw, 16px)' }}
            className="fill-current"
            viewBox="0 0 16 16"
          >
            <path d="M2 1h10l3 3v11H1V1h1zm1 1v4h8V2H3zm9 12V8H4v6h8z" />
          </svg>
          SAVE
        </button>

        <button
          onClick={handleNewNote}
          style={{
            fontSize: 'clamp(10px, 1.15cqw, 16px)',
            padding: 'clamp(2px, 0.3cqw, 6px) clamp(6px, 0.8cqw, 12px)',
          }}
          className="flex items-center gap-1 bg-[#e8b58f]/70 hover:bg-[#f0c29f] active:translate-y-[1px] border-2 border-[#783e28]/50 rounded-[2px] font-bold text-[#442217] font-pixel transition-all cursor-pointer"
          title="Start a new blank note"
        >
          + NEW NOTE
        </button>
      </div>
    </div>
  );
}
