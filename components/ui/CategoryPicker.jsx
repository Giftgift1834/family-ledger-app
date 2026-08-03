'use client';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Plus } from 'lucide-react';

const PALETTE = ['#8B5E34', '#4A7FA6', '#5E8C4A', '#D9A441', '#A6432B', '#6B5CA5'];

export default function CategoryPicker({ categories, value, onChange, error }) {
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newEmoji, setNewEmoji] = useState('🏷️');
  const ref = useRef(null);

  useEffect(() => {
    function onClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) { setOpen(false); setAdding(false); }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const selected = categories.rows.find(c => c.key === value);

  function submitNew() {
    const label = newLabel.trim();
    if (!label) return;
    const key = `cat-${Date.now()}`;
    const color = PALETTE[categories.rows.length % PALETTE.length];
    categories.addRow({ key, label, emoji: newEmoji || '🏷️', color });
    onChange(key);
    setNewLabel('');
    setNewEmoji('🏷️');
    setAdding(false);
    setOpen(false);
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className={`w-full px-3 py-2 rounded-lg border bg-[#FBF8F2] text-sm flex items-center justify-between text-left ${error ? 'border-[#A6432B]' : 'border-[#8B5E34]/25'}`}
      >
        <span className={selected ? '' : 'text-[#8B7E68]'}>
          {selected ? `${selected.emoji} ${selected.label}` : 'เลือกหมวดหมู่...'}
        </span>
        <ChevronDown size={16} className="text-[#8B7E68] shrink-0" />
      </button>
      {open && (
        <div className="absolute z-20 mt-1 w-full bg-white border border-[#8B5E34]/25 rounded-lg shadow-lg overflow-hidden">
          <div className="max-h-48 overflow-y-auto">
            {categories.rows.map(c => (
              <div
                key={c.key}
                onClick={() => { onChange(c.key); setOpen(false); }}
                className="px-3 py-2 text-sm hover:bg-[#FBF8F2] cursor-pointer flex items-center gap-2"
              >
                <span>{c.emoji}</span>
                <span>{c.label}</span>
              </div>
            ))}
          </div>
          {!adding ? (
            <div
              onClick={() => setAdding(true)}
              className="px-3 py-2 text-sm hover:bg-[#FBF8F2] cursor-pointer flex items-center gap-1.5 text-[#8B5E34] font-medium border-t border-[#8B5E34]/10"
            >
              <Plus size={14} /> เพิ่มหมวดหมู่ใหม่
            </div>
          ) : (
            <div className="p-2.5 border-t border-[#8B5E34]/10 flex flex-col gap-2">
              <div className="flex gap-2">
                <input
                  value={newEmoji}
                  onChange={e => setNewEmoji(e.target.value)}
                  className="w-12 px-2 py-1.5 border border-[#8B5E34]/25 rounded-md text-sm text-center"
                  placeholder="🏷️"
                />
                <input
                  autoFocus
                  value={newLabel}
                  onChange={e => setNewLabel(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); submitNew(); } }}
                  placeholder="ชื่อหมวดหมู่ใหม่"
                  className="flex-1 px-2 py-1.5 border border-[#8B5E34]/25 rounded-md text-sm"
                />
              </div>
              <button
                type="button"
                onClick={submitNew}
                className="px-3 py-1.5 rounded-md bg-[#8B5E34] text-white text-xs font-medium"
              >
                เพิ่ม
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
