'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Pencil, Trash2, Bell } from 'lucide-react';
import { Button, Field, TextInput, NumberInput, DateInput, Select, Modal, TableWrap, Th, Td, EmptyState, MoneyText, Badge, todayStr } from './ui/primitives';
import CategoryPicker from './ui/CategoryPicker';
import { round2 } from '../lib/calc';

const EMPTY = { date: todayStr(), category: '', item: '', type: 'variable', amount: '', note: '', recurring: false, frequency: 'monthly', nextDue: '' };

function isRecurring(row) {
  return String(row.recurring).toLowerCase() === 'true';
}

function daysUntil(dateStr) {
  if (!dateStr) return Infinity;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const due = new Date(dateStr); due.setHours(0, 0, 0, 0);
  return Math.round((due - today) / (1000 * 60 * 60 * 24));
}

function advanceDate(dateStr, frequency) {
  const d = new Date(dateStr);
  if (frequency === 'weekly') d.setDate(d.getDate() + 7);
  else d.setMonth(d.getMonth() + 1);
  return d.toISOString().slice(0, 10);
}

export default function CostsPage({ costs, categories }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [bellOpen, setBellOpen] = useState(false);
  const processedRef = useRef(new Set());

  // ต้นทุนคงที่แบบทำซ้ำอัตโนมัติ: เมื่อถึงกำหนด nextDue ให้บันทึกรายการจริงของงวดนั้น แล้วเลื่อน nextDue ไปงวดถัดไป
  useEffect(() => {
    const today = todayStr();
    for (const row of costs.rows) {
      if (!isRecurring(row) || !row.nextDue || row.nextDue > today) continue;
      const key = `${row.id}:${row.nextDue}`;
      if (processedRef.current.has(key)) continue;
      processedRef.current.add(key);
      costs.addRow({
        id: `COST-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        date: row.nextDue,
        category: row.category,
        item: row.item,
        type: row.type,
        amount: row.amount,
        note: row.note,
        recurring: 'false',
        frequency: '',
        nextDue: '',
      });
      costs.updateRow({ ...row, nextDue: advanceDate(row.nextDue, row.frequency) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [costs.rows]);

  const dueSoon = useMemo(() => costs.rows.filter(r => {
    const d = daysUntil(r.nextDue);
    return d >= 0 && d <= 7;
  }), [costs.rows]);

  function openAdd() {
    setEditing(null);
    setForm(EMPTY);
    setErrors({});
    setModalOpen(true);
  }

  function openEdit(c) {
    setEditing(c);
    setForm({
      date: c.date || todayStr(),
      category: c.category,
      item: c.item,
      type: c.type || 'variable',
      amount: String(c.amount ?? ''),
      note: c.note || '',
      recurring: isRecurring(c),
      frequency: c.frequency || 'monthly',
      nextDue: c.nextDue || '',
    });
    setErrors({});
    setModalOpen(true);
  }

  function validate() {
    const e = {};
    if (!form.date) e.date = 'กรุณาเลือกวันที่';
    if (!form.category) e.category = 'กรุณาเลือกหมวดหมู่';
    if (!form.item.trim()) e.item = 'กรุณากรอกรายการ';
    if (form.amount === '' || isNaN(Number(form.amount)) || Number(form.amount) < 0) e.amount = 'กรุณากรอกจำนวนเงินที่ถูกต้อง';
    if (form.recurring && !form.nextDue) e.nextDue = 'กรุณาเลือกวันครบกำหนดถัดไป';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit() {
    if (!validate()) return;
    const data = {
      id: editing ? editing.id : `COST-${Date.now()}`,
      date: form.date,
      category: form.category,
      item: form.item.trim(),
      type: form.type,
      amount: round2(form.amount),
      note: form.note.trim(),
      recurring: form.recurring ? 'true' : 'false',
      frequency: form.recurring ? form.frequency : '',
      nextDue: form.recurring ? form.nextDue : '',
    };
    if (editing) costs.updateRow(data);
    else costs.addRow(data);
    setModalOpen(false);
  }

  function categoryLabel(key) {
    const c = categories.rows.find(c => c.key === key);
    return c ? `${c.emoji} ${c.label}` : key;
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl text-[#2E2A22]">ต้นทุน</h1>
        <div className="flex items-center gap-3">
          <div className="relative">
            <button onClick={() => setBellOpen(o => !o)} className="relative p-2 rounded-lg hover:bg-[#EFE6D6] text-[#8B5E34]">
              <Bell size={20} />
              {dueSoon.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#A6432B] text-white text-[10px] font-bold rounded-full min-w-[16px] h-4 px-1 flex items-center justify-center">
                  {dueSoon.length}
                </span>
              )}
            </button>
            {bellOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white border border-[#8B5E34]/20 rounded-xl shadow-lg z-20 p-3">
                <div className="text-xs font-medium text-[#8B7E68] mb-2">รายการใกล้ครบกำหนด (ภายใน 7 วัน)</div>
                {dueSoon.length === 0 && <div className="text-sm text-[#8B7E68] py-2">ไม่มีรายการใกล้ครบกำหนด</div>}
                {dueSoon.map(r => (
                  <div key={r.id} className="flex justify-between items-center py-1.5 text-sm border-b border-[#8B5E34]/8 last:border-0">
                    <span>{r.item}</span>
                    <span className="text-xs text-[#8B7E68] font-mono-num">{r.nextDue}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <Button onClick={openAdd}><Plus size={16} className="inline mr-1 -mt-0.5" />เพิ่มต้นทุน</Button>
        </div>
      </div>

      <TableWrap>
        <thead>
          <tr>
            <Th>วันที่</Th>
            <Th>หมวดหมู่</Th>
            <Th>รายการ</Th>
            <Th>ประเภท</Th>
            <Th>จำนวนเงิน</Th>
            <Th>ทำซ้ำ</Th>
            <Th></Th>
          </tr>
        </thead>
        <tbody>
          {costs.rows.map(c => (
            <tr key={c.id}>
              <Td className="font-mono-num">{c.date}</Td>
              <Td>{categoryLabel(c.category)}</Td>
              <Td>{c.item}</Td>
              <Td><Badge tone={c.type === 'fixed' ? 'neutral' : 'warn'}>{c.type === 'fixed' ? 'คงที่' : 'ผันแปร'}</Badge></Td>
              <Td><MoneyText value={c.amount} /></Td>
              <Td>{isRecurring(c) ? <Badge tone="success">{c.frequency === 'weekly' ? 'รายสัปดาห์' : 'รายเดือน'}</Badge> : '—'}</Td>
              <Td>
                <div className="flex gap-2 justify-end">
                  <button onClick={() => openEdit(c)} className="text-[#8B5E34] hover:opacity-70"><Pencil size={16} /></button>
                  <button onClick={() => setConfirmDelete(c)} className="text-[#A6432B] hover:opacity-70"><Trash2 size={16} /></button>
                </div>
              </Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      {costs.rows.length === 0 && <EmptyState>ยังไม่มีรายการต้นทุน กด "เพิ่มต้นทุน" เพื่อเริ่มต้น</EmptyState>}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'แก้ไขต้นทุน' : 'เพิ่มต้นทุน'}>
        <div className="flex flex-col gap-4">
          <Field label="วันที่" error={errors.date}>
            <DateInput value={form.date} onChange={v => setForm({ ...form, date: v })} />
          </Field>
          <Field label="หมวดหมู่" error={errors.category}>
            <CategoryPicker categories={categories} value={form.category} onChange={v => setForm({ ...form, category: v })} error={errors.category} />
          </Field>
          <Field label="รายการ" error={errors.item}>
            <TextInput value={form.item} onChange={v => setForm({ ...form, item: v })} placeholder="เช่น ค่าน้ำ, ค่าอาหารปลา" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="ประเภท">
              <Select value={form.type} onChange={v => setForm({ ...form, type: v })} placeholder="" options={[{ value: 'fixed', label: 'คงที่' }, { value: 'variable', label: 'ผันแปร' }]} />
            </Field>
            <Field label="จำนวนเงิน (บาท)" error={errors.amount}>
              <NumberInput value={form.amount} onChange={v => setForm({ ...form, amount: v })} min="0" step="0.01" />
            </Field>
          </div>
          <Field label="หมายเหตุ">
            <TextInput value={form.note} onChange={v => setForm({ ...form, note: v })} placeholder="(ไม่บังคับ)" />
          </Field>

          <label className="flex items-center gap-2 text-sm text-[#2E2A22] cursor-pointer">
            <input type="checkbox" checked={form.recurring} onChange={e => setForm({ ...form, recurring: e.target.checked })} className="accent-[#8B5E34]" />
            ต้นทุนคงที่ ทำซ้ำอัตโนมัติ
          </label>

          {form.recurring && (
            <div className="grid grid-cols-2 gap-4 bg-[#FBF8F2] rounded-lg p-3 border border-[#8B5E34]/10">
              <Field label="ความถี่">
                <Select value={form.frequency} onChange={v => setForm({ ...form, frequency: v })} placeholder="" options={[{ value: 'monthly', label: 'รายเดือน' }, { value: 'weekly', label: 'รายสัปดาห์' }]} />
              </Field>
              <Field label="ครบกำหนดถัดไป" error={errors.nextDue}>
                <DateInput value={form.nextDue} onChange={v => setForm({ ...form, nextDue: v })} />
              </Field>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>ยกเลิก</Button>
            <Button onClick={handleSubmit}>บันทึก</Button>
          </div>
        </div>
      </Modal>

      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="ยืนยันการลบ">
        <div className="flex flex-col gap-4">
          <p className="text-sm text-[#2E2A22]">ต้องการลบรายการ "{confirmDelete?.item}" ใช่หรือไม่?</p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirmDelete(null)}>ยกเลิก</Button>
            <Button variant="danger" onClick={() => { costs.removeRow(confirmDelete.id); setConfirmDelete(null); }}>ลบ</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
