'use client';
import { useState, useRef, useEffect } from 'react';
import { X, ChevronDown, Plus } from 'lucide-react';
import { fmtMoney } from '../../lib/calc';

export function Field({ label, error, children, hint }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-[#2E2A22]">{label}</label>
      {children}
      {hint && !error && <span className="text-xs text-[#8B7E68]">{hint}</span>}
      {error && <span className="text-xs text-[#A6432B]">{error}</span>}
    </div>
  );
}

const inputBase = 'w-full px-3 py-2 rounded-lg border bg-[#FBF8F2] text-[#2E2A22] text-sm outline-none transition focus:bg-white focus:ring-2 font-normal';

export function TextInput({ value, onChange, error, className = '', ...props }) {
  return (
    <input
      value={value}
      onChange={e => onChange(e.target.value)}
      className={`${inputBase} ${error ? 'border-[#A6432B] focus:ring-[#A6432B]/20' : 'border-[#8B5E34]/25 focus:border-[#8B5E34] focus:ring-[#8B5E34]/15'} ${className}`}
      {...props}
    />
  );
}

export function NumberInput({ value, onChange, error, className = '', ...props }) {
  return (
    <input
      type="number"
      inputMode="decimal"
      value={value}
      onChange={e => onChange(e.target.value)}
      className={`${inputBase} font-mono-num ${error ? 'border-[#A6432B] focus:ring-[#A6432B]/20' : 'border-[#8B5E34]/25 focus:border-[#8B5E34] focus:ring-[#8B5E34]/15'} ${className}`}
      {...props}
    />
  );
}

export function DateInput({ value, onChange, error, className = '', ...props }) {
  return (
    <input
      type="date"
      value={value}
      onChange={e => onChange(e.target.value)}
      className={`${inputBase} font-mono-num ${error ? 'border-[#A6432B] focus:ring-[#A6432B]/20' : 'border-[#8B5E34]/25 focus:border-[#8B5E34] focus:ring-[#8B5E34]/15'} ${className}`}
      {...props}
    />
  );
}

export function Select({ value, onChange, options, error, placeholder = 'เลือก...', className = '' }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className={`${inputBase} ${error ? 'border-[#A6432B]' : 'border-[#8B5E34]/25 focus:border-[#8B5E34] focus:ring-[#8B5E34]/15'} ${className}`}
    >
      <option value="">{placeholder}</option>
      {options.map(o => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

// dropdown ที่เพิ่มค่าใหม่ได้ทันที แล้วเลือกใช้ค่านั้นต่อ
export function ComboBoxAddNew({ value, onChange, options, onAddNew, placeholder = 'เลือกหรือเพิ่มใหม่...', error }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    function onClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const filtered = options.filter(o => o.toLowerCase().includes(query.toLowerCase()));
  const exact = options.some(o => o.toLowerCase() === query.trim().toLowerCase());

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className={`${inputBase} flex items-center justify-between text-left ${error ? 'border-[#A6432B]' : 'border-[#8B5E34]/25'}`}
      >
        <span className={value ? '' : 'text-[#8B7E68]'}>{value || placeholder}</span>
        <ChevronDown size={16} className="text-[#8B7E68] shrink-0" />
      </button>
      {open && (
        <div className="absolute z-20 mt-1 w-full bg-white border border-[#8B5E34]/25 rounded-lg shadow-lg overflow-hidden">
          <input
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="ค้นหา หรือพิมพ์ชื่อใหม่..."
            className="w-full px-3 py-2 text-sm border-b border-[#8B5E34]/15 outline-none"
          />
          <div className="max-h-48 overflow-y-auto">
            {filtered.map(o => (
              <div
                key={o}
                onClick={() => { onChange(o); setOpen(false); setQuery(''); }}
                className="px-3 py-2 text-sm hover:bg-[#FBF8F2] cursor-pointer"
              >
                {o}
              </div>
            ))}
            {query.trim() && !exact && (
              <div
                onClick={() => { onAddNew(query.trim()); onChange(query.trim()); setOpen(false); setQuery(''); }}
                className="px-3 py-2 text-sm hover:bg-[#FBF8F2] cursor-pointer flex items-center gap-1.5 text-[#8B5E34] font-medium border-t border-[#8B5E34]/10"
              >
                <Plus size={14} /> เพิ่ม "{query.trim()}"
              </div>
            )}
            {filtered.length === 0 && !query.trim() && (
              <div className="px-3 py-2 text-sm text-[#8B7E68]">ไม่มีรายการ พิมพ์เพื่อเพิ่มใหม่</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function Button({ children, variant = 'primary', className = '', ...props }) {
  const variants = {
    primary: 'bg-[#8B5E34] text-white hover:bg-[#744c29]',
    secondary: 'bg-white text-[#2E2A22] border border-[#8B5E34]/25 hover:bg-[#FBF8F2]',
    danger: 'bg-white text-[#A6432B] border border-[#A6432B]/30 hover:bg-[#A6432B]/5',
  };
  return (
    <button
      className={`px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#8B5E34]/12">
          <h3 className="font-heading text-lg text-[#2E2A22]">{title}</h3>
          <button onClick={onClose} className="text-[#8B7E68] hover:text-[#2E2A22]">
            <X size={20} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function Badge({ children, tone = 'neutral' }) {
  const tones = {
    neutral: 'bg-[#EFE6D6] text-[#2E2A22]',
    warn: 'bg-[#D9A441]/15 text-[#8B6A1E]',
    danger: 'bg-[#A6432B]/12 text-[#A6432B]',
    success: 'bg-[#5E8C4A]/15 text-[#3E6030]',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function MoneyText({ value, className = '' }) {
  return <span className={`font-mono-num ${className}`}>{fmtMoney(value)}</span>;
}

export function Card({ children, className = '' }) {
  return (
    <div className={`bg-white rounded-2xl border border-[#8B5E34]/12 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

export function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export function TableWrap({ children }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[#8B5E34]/12 bg-white">
      <table className="w-full text-sm">{children}</table>
    </div>
  );
}

export function Th({ children, className = '' }) {
  return (
    <th className={`text-left font-medium text-[#8B7E68] px-4 py-3 border-b border-[#8B5E34]/12 whitespace-nowrap ${className}`}>
      {children}
    </th>
  );
}

export function Td({ children, className = '' }) {
  return (
    <td className={`px-4 py-3 border-b border-[#8B5E34]/8 text-[#2E2A22] ${className}`}>
      {children}
    </td>
  );
}

export function EmptyState({ children }) {
  return (
    <div className="text-center py-12 text-[#8B7E68] text-sm">{children}</div>
  );
}
