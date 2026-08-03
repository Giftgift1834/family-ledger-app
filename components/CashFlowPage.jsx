'use client';
import { useRef, useState } from 'react';
import { Plus, Pencil, Trash2, Paperclip, X, Loader2 } from 'lucide-react';
import { Button, Field, TextInput, NumberInput, DateInput, Select, Modal, TableWrap, Th, Td, EmptyState, MoneyText, Badge, todayStr } from './ui/primitives';
import { round2 } from '../lib/calc';

const METHODS = ['เงินสด', 'โอน', 'พร้อมเพย์'];

function emptyForm() {
  return { date: todayStr(), type: 'in', amount: '', method: 'เงินสด', ref: '', note: '', slipUrl: '' };
}

export default function CashFlowPage({ cashflow }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [errors, setErrors] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileRef = useRef(null);

  function openAdd() {
    setEditing(null);
    setForm(emptyForm());
    setErrors({});
    setUploadError('');
    setModalOpen(true);
  }

  function openEdit(c) {
    setEditing(c);
    setForm({
      date: c.date || todayStr(),
      type: c.type || 'in',
      amount: String(c.amount ?? ''),
      method: c.method || 'เงินสด',
      ref: c.ref || '',
      note: c.note || '',
      slipUrl: c.slipUrl || '',
    });
    setErrors({});
    setUploadError('');
    setModalOpen(true);
  }

  function validate() {
    const e = {};
    if (!form.date) e.date = 'กรุณาเลือกวันที่';
    if (form.amount === '' || isNaN(Number(form.amount)) || Number(form.amount) < 0) e.amount = 'กรุณากรอกจำนวนเงินที่ถูกต้อง';
    if (!form.method) e.method = 'กรุณาเลือกช่องทาง';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit() {
    if (!validate()) return;
    const data = {
      id: editing ? editing.id : `CF-${Date.now()}`,
      date: form.date,
      type: form.type,
      amount: round2(form.amount),
      method: form.method,
      ref: form.ref.trim(),
      note: form.note.trim(),
      slipUrl: form.slipUrl,
    };
    if (editing) cashflow.updateRow(data);
    else cashflow.addRow(data);
    setModalOpen(false);
  }

  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/drive/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'อัปโหลดไม่สำเร็จ');
      setForm(f => ({ ...f, slipUrl: data.previewUrl || data.viewLink }));
    } catch (err) {
      setUploadError('อัปโหลดสลิปไม่สำเร็จ กรุณาลองใหม่ (เช็คการเชื่อมต่ออินเทอร์เน็ต)');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl text-[#2E2A22]">กระแสเงินสด</h1>
        <Button onClick={openAdd}><Plus size={16} className="inline mr-1 -mt-0.5" />เพิ่มรายการ</Button>
      </div>

      <TableWrap>
        <thead>
          <tr>
            <Th>วันที่</Th>
            <Th>ประเภท</Th>
            <Th>จำนวนเงิน</Th>
            <Th>ช่องทาง</Th>
            <Th>อ้างอิง</Th>
            <Th>สลิป</Th>
            <Th></Th>
          </tr>
        </thead>
        <tbody>
          {cashflow.rows.map(c => (
            <tr key={c.id}>
              <Td className="font-mono-num">{c.date}</Td>
              <Td><Badge tone={c.type === 'in' ? 'success' : 'danger'}>{c.type === 'in' ? 'รับเข้า' : 'จ่ายออก'}</Badge></Td>
              <Td><MoneyText value={c.amount} className={c.type === 'in' ? 'text-[#3E6030]' : 'text-[#A6432B]'} /></Td>
              <Td>{c.method}</Td>
              <Td>{c.ref}</Td>
              <Td>
                {c.slipUrl
                  ? <a href={c.slipUrl} target="_blank" rel="noreferrer" className="text-[#8B5E34] underline text-sm">ดูสลิป</a>
                  : <span className="text-[#8B7E68] text-sm">—</span>}
              </Td>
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
      {cashflow.rows.length === 0 && <EmptyState>ยังไม่มีรายการกระแสเงินสด กด "เพิ่มรายการ" เพื่อเริ่มต้น</EmptyState>}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'แก้ไขรายการเงินสด' : 'เพิ่มรายการเงินสด'}>
        <div className="flex flex-col gap-4">
          <Field label="วันที่" error={errors.date}>
            <DateInput value={form.date} onChange={v => setForm({ ...form, date: v })} />
          </Field>
          <Field label="ประเภท">
            <Select value={form.type} onChange={v => setForm({ ...form, type: v })} placeholder="" options={[{ value: 'in', label: 'รับเข้า' }, { value: 'out', label: 'จ่ายออก' }]} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="จำนวนเงิน (บาท)" error={errors.amount}>
              <NumberInput value={form.amount} onChange={v => setForm({ ...form, amount: v })} min="0" step="0.01" />
            </Field>
            <Field label="ช่องทาง" error={errors.method}>
              <Select value={form.method} onChange={v => setForm({ ...form, method: v })} placeholder="" options={METHODS.map(m => ({ value: m, label: m }))} />
            </Field>
          </div>
          <Field label="อ้างอิง">
            <TextInput value={form.ref} onChange={v => setForm({ ...form, ref: v })} placeholder="(ไม่บังคับ)" />
          </Field>
          <Field label="หมายเหตุ">
            <TextInput value={form.note} onChange={v => setForm({ ...form, note: v })} placeholder="(ไม่บังคับ)" />
          </Field>

          <Field label="สลิป/หลักฐานการจ่ายเงิน">
            <div className="flex items-center gap-3">
              <input ref={fileRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" id="slip-upload" />
              <label htmlFor="slip-upload" className="cursor-pointer px-3 py-2 rounded-lg border border-[#8B5E34]/25 bg-[#FBF8F2] text-sm flex items-center gap-2 hover:bg-white">
                {uploading ? <Loader2 size={16} className="animate-spin" /> : <Paperclip size={16} />}
                {uploading ? 'กำลังอัปโหลด...' : 'แนบรูปสลิป'}
              </label>
              {form.slipUrl && (
                <span className="flex items-center gap-2 text-sm text-[#3E6030]">
                  แนบแล้ว
                  <button type="button" onClick={() => setForm(f => ({ ...f, slipUrl: '' }))} className="text-[#A6432B]"><X size={14} /></button>
                </span>
              )}
            </div>
            {uploadError && <span className="text-xs text-[#A6432B] mt-1 block">{uploadError}</span>}
          </Field>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>ยกเลิก</Button>
            <Button onClick={handleSubmit}>บันทึก</Button>
          </div>
        </div>
      </Modal>

      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="ยืนยันการลบ">
        <div className="flex flex-col gap-4">
          <p className="text-sm text-[#2E2A22]">ต้องการลบรายการนี้ใช่หรือไม่?</p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirmDelete(null)}>ยกเลิก</Button>
            <Button variant="danger" onClick={() => { cashflow.removeRow(confirmDelete.id); setConfirmDelete(null); }}>ลบ</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
