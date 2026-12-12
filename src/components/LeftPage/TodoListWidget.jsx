import React, { useState, useEffect } from 'react';
import { cozyAudio } from '../../utils/audio';

/**
 * TodoListWidget:
 * Sized proportionally with container units (cqw) to match the 125% mockup scale across all zoom levels.
 * - Interactive checklist with checkboxes
 * - Centered journey placeholder in clean state
 * - Full-width bottom input bar
 * - Zero emojis
 */
export default function TodoListWidget() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('cozy_pomo_tasks');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : [];
      } catch {}
    }
    return [];
  });

  const [inputVal, setInputVal] = useState('');

  useEffect(() => {
    localStorage.setItem('cozy_pomo_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e) => {
    e.preventDefault();
    const trimmed = inputVal.trim();
    if (!trimmed) return;
    cozyAudio.playClick();
    setTasks((prev) => [
      ...prev,
      { id: Date.now(), text: trimmed, completed: false },
    ]);
    setInputVal('');
  };

  const toggleTask = (id) => {
    cozyAudio.playClick();
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTask = (id, e) => {
    e.stopPropagation();
    cozyAudio.playClick();
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div
      className="w-full h-full flex flex-col justify-between box-border select-text overflow-hidden bg-[#e69d6a]/15 dark:bg-[#1f132b]/40"
      style={{
        padding: 'clamp(5px, 0.8cqw, 14px) clamp(6px, 1.0cqw, 16px)',
      }}
    >
      {/* Slot Header matching mockup: "To-do" with line */}
      <div className="flex items-center justify-between pb-1 border-b-2 border-[#82442d]/40 flex-shrink-0">
        <h2
          className="font-pixel font-bold text-[#442217] dark:text-[#ffedd5] tracking-wider select-none"
          style={{ fontSize: 'clamp(13px, 1.6cqw, 24px)' }}
        >
          To-do
        </h2>
        {tasks.length > 0 && (
          <span
            style={{ fontSize: 'clamp(9px, 1.0cqw, 14px)' }}
            className="text-[#733e28]/70 dark:text-[#fed7aa]/60 font-mono select-none"
          >
            {tasks.filter((t) => t.completed).length}/{tasks.length}
          </span>
        )}
      </div>

      {/* Task List or Centered Placeholder */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-1.5 my-1 font-pixel select-none flex flex-col">
        {tasks.map((task) => (
          <div
            key={task.id}
            onClick={() => toggleTask(task.id)}
            className={`group flex items-start gap-1.5 p-1 rounded cursor-pointer transition-colors ${
              task.completed
                ? 'text-[#7e4f3c]/60 dark:text-[#eed5b3]/50 bg-[#eed5b3]/20'
                : 'text-[#3b1c11] dark:text-[#ffedd5] hover:bg-[#ebd0ab]/40 dark:hover:bg-[#8f4b26]/30'
            }`}
          >
            {/* Custom Pixel Checkbox */}
            <div
              style={{
                width: 'clamp(14px, 1.5cqw, 22px)',
                height: 'clamp(14px, 1.5cqw, 22px)',
              }}
              className={`mt-0.5 flex-shrink-0 border-2 rounded-[2px] flex items-center justify-center transition-all ${
                task.completed
                  ? 'border-[#5a2e1d] bg-[#a95d37] text-white'
                  : 'border-[#6c3924] dark:border-[#a35636] bg-[#f5d5b0] dark:bg-[#4d2311]'
              }`}
            >
              {task.completed && (
                <svg
                  style={{ width: 'clamp(8px, 0.9cqw, 14px)', height: 'clamp(8px, 0.9cqw, 14px)' }}
                  className="fill-current stroke-current"
                  viewBox="0 0 12 12"
                >
                  <path
                    d="M2 6l3 3 5-5"
                    fill="none"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </div>

            {/* Task text */}
            <span
              style={{ fontSize: 'clamp(11px, 1.25cqw, 18px)' }}
              className={`flex-1 break-words min-w-0 leading-snug ${
                task.completed ? 'line-through decoration-[#703b28]' : ''
              }`}
            >
              {task.text}
            </span>

            {/* Delete button on hover */}
            <button
              onClick={(e) => deleteTask(task.id, e)}
              style={{ fontSize: 'clamp(10px, 1.1cqw, 16px)' }}
              className="opacity-0 group-hover:opacity-100 text-[#853c23] hover:text-[#551d0b] dark:text-[#f8b284] px-0.5 font-bold transition-opacity cursor-pointer"
              title="Delete task"
            >
              X
            </button>
          </div>
        ))}

        {tasks.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center p-3 text-[#582613]/85 dark:text-[#ffedd5]/85 font-pixel my-auto">
            <span
              style={{ fontSize: 'clamp(12px, 1.4cqw, 20px)', lineHeight: '1.4' }}
              className="font-bold"
            >
              Your journey begins one step at a time
            </span>
          </div>
        )}
      </div>

      {/* Add Task Input Form matching mockup: "+ add task" */}
      <form
        onSubmit={addTask}
        className="flex gap-1 pt-1.5 border-t border-[#82442d]/30 w-full flex-shrink-0 select-none"
      >
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="+ add task"
          style={{
            fontSize: 'clamp(10.5px, 1.2cqw, 17px)',
            padding: 'clamp(2px, 0.3cqw, 6px) clamp(6px, 0.7cqw, 12px)',
          }}
          className="flex-1 min-w-0 bg-[#f9dec0]/60 dark:bg-[#3d1c0f]/60 border border-[#834731]/40 dark:border-[#a35636]/50 rounded-[2px] font-pixel text-[#3b1c11] dark:text-[#ffedd5] placeholder-[#8a5640]/70 dark:placeholder-[#e0a279]/60 outline-none focus:border-[#67301c]"
        />
        <button
          type="submit"
          style={{
            fontSize: 'clamp(10px, 1.15cqw, 16px)',
            padding: 'clamp(2px, 0.3cqw, 6px) clamp(8px, 1.0cqw, 14px)',
          }}
          className="bg-[#df9765] hover:bg-[#e9a473] active:translate-y-[1px] border border-[#582715] rounded-[2px] font-bold text-[#35150a] font-pixel transition-all flex-shrink-0 cursor-pointer"
        >
          ADD
        </button>
      </form>
    </div>
  );
}
