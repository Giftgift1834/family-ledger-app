'use client';
import { useState } from 'react';
import { Plus, Pencil, Trash2, PackageCheck } from 'lucide-react';
import { Button, Field, NumberInput, DateInput, Select, ComboBoxAddNew, Modal, TableWrap, Th, Td, EmptyState, MoneyText, Badge, todayStr } from './ui/primitives';
import { round2 } from '../lib/calc';

function emptyForm() {
  return { date: todayStr(), vendor: '', item: '', qty: '', unit: '', amount: '', status: 'pending', receivedDate: '' };
}

export default function PurchasesPage({ purchases, vendors, purchaseItems, units }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [errors, setErrors] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(null);

  function openAdd() {
    setEditing(null);
    setForm(emptyForm());
    setErrors({});
    setModalOpen(true);
  }

  function openEdit(p) {
    setEditing(p);
    setForm({
      date: p.date || todayStr(),
      vendor: p.vendor,
      item: p.item,
      qty: String(p.qty ?? ''),
      unit: p.unit,
      amount: String(p.amount ?? ''),
      status: p.status || 'pending',
      receivedDate: p.receivedDate || '',
    });
    setErrors({});
    setModalOpen(true);
  }

  function validate() {
    const e = {};
    if (!form.date) e.date = 'กรุณาเลือกวันที่';
    if (!form.vendor.trim()) e.vendor = 'กรุณาเลือกผู้ขาย';
    if (!form.item.trim()) e.item = 'กรุณาเลือกรายการ';
    if (form.qty === '' || isNaN(Number(form.qty)) || Number(form.qty) <= 0) e.qty = 'กรุณากรอกจำนวนที่ถูกต้อง';
    if (!form.unit.trim()) e.unit = 'กรุณาเลือกหน่วยนับ';
    if (form.amount === '' || isNaN(Number(form.amount)) || Number(form.amount) < 0) e.amount = 'กรุณากรอกจำนวนเงินที่ถูกต้อง';
    if (form.status === 'received' && !form.receivedDate) e.receivedDate = 'กรุณาเลือกวันที่รับของ';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit() {
    if (!validate()) return;
    const data = {
      id: editing ? editing.id : `PO-${Date.now()}`,
      date: form.date,
      vendor: form.vendor.trim(),
      item: form.item.trim(),
      qty: round2(form.qty),
      unit: form.unit.trim(),
      amount: round2(form.amount),
      status: form.status,
      receivedDate: form.status === 'received' ? form.receivedDate : '',
    };
    if (editing) purchases.updateRow(data);
    else purchases.addRow(data);
    setModalOpen(false);
  }

  function markReceived(p) {
    purchases.updateRow({ ...p, status: 'received', receivedDate: todayStr() });
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl text-[#2E2A22]">สั่งซื้อ</h1>
        <Button onClick={openAdd}><Plus size={16} className="inline mr-1 -mt-0.5" />เพิ่มรายการสั่งซื้อ</Button>
      </div>

      <TableWrap>
        <thead>
          <tr>
            <Th>วันที่</Th>
            <Th>ผู้ขาย</Th>
            <Th>รายการ</Th>
            <Th>จำนวน</Th>
            <Th>ยอดเงิน</Th>
            <Th>สถานะ</Th>
            <Th></Th>
          </tr>
        </thead>
        <tbody>
          {purchases.rows.map(p => (
            <tr key={p.id}>
              <Td className="font-mono-num">{p.date}</Td>
              <Td>{p.vendor}</Td>
              <Td>{p.item}</Td>
              <Td className="font-mono-num">{p.qty} {p.unit}</Td>
              <Td><MoneyText value={p.amount} /></Td>
              <Td>
                {p.status === 'received'
                  ? <Badge tone="success">รับแล้ว {p.receivedDate}</Badge>
                  : <Badge tone="warn">รอรับของ</Badge>}
              </Td>
              <Td>
                <div className="flex gap-2 justify-end items-center">
                  {p.status !== 'received' && (
                    <button onClick={() => markReceived(p)} title="รับของแล้ว" className="text-[#3E6030] hover:opacity-70"><PackageCheck size={16} /></button>
                  )}
                  <button onClick={() => openEdit(p)} className="text-[#8B5E34] hover:opacity-70"><Pencil size={16} /></button>
                  <button onClick={() => setConfirmDelete(p)} className="text-[#A6432B] hover:opacity-70"><Trash2 size={16} /></button>
                </div>
              </Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      {purchases.rows.length === 0 && <EmptyState>ยังไม่มีรายการสั่งซื้อ กด "เพิ่มรายการสั่งซื้อ" เพื่อเริ่มต้น</EmptyState>}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'แก้ไขรายการสั่งซื้อ' : 'เพิ่มรายการสั่งซื้อ'}>
        <div className="flex flex-col gap-4">
          <Field label="วันที่" error={errors.date}>
            <DateInput value={form.date} onChange={v => setForm({ ...form, date: v })} />
          </Field>
          <Field label="ผู้ขาย" error={errors.vendor}>
            <ComboBoxAddNew value={form.vendor} onChange={v => setForm({ ...form, vendor: v })} options={vendors.values} onAddNew={vendors.addValue} error={errors.vendor} />
          </Field>
          <Field label="รายการที่สั่งซื้อ" error={errors.item}>
            <ComboBoxAddNew value={form.item} onChange={v => setForm({ ...form, item: v })} options={purchaseItems.values} onAddNew={purchaseItems.addValue} error={errors.item} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="จำนวน" error={errors.qty}>
              <NumberInput value={form.qty} onChange={v => setForm({ ...form, qty: v })} min="0" step="0.01" />
            </Field>
            <Field label="หน่วยนับ" error={errors.unit}>
              <ComboBoxAddNew value={form.unit} onChange={v => setForm({ ...form, unit: v })} options={units.values} onAddNew={units.addValue} error={errors.unit} />
            </Field>
          </div>
          <Field label="ยอดเงินรวม (บาท)" error={errors.amount}>
            <NumberInput value={form.amount} onChange={v => setForm({ ...form, amount: v })} min="0" step="0.01" />
          </Field>
          <Field label="สถานะ">
            <Select value={form.status} onChange={v => setForm({ ...form, status: v, receivedDate: v === 'received' ? (form.receivedDate || todayStr()) : '' })} placeholder="" options={[{ value: 'pending', label: 'รอรับของ' }, { value: 'received', label: 'รับแล้ว' }]} />
          </Field>
          {form.status === 'received' && (
            <Field label="วันที่รับของ" error={errors.receivedDate}>
              <DateInput value={form.receivedDate} onChange={v => setForm({ ...form, receivedDate: v })} />
            </Field>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>ยกเลิก</Button>
            <Button onClick={handleSubmit}>บันทึก</Button>
          </div>
        </div>
      </Modal>

      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="ยืนยันการลบ">
        <div className="flex flex-col gap-4">
          <p className="text-sm text-[#2E2A22]">ต้องการลบรายการสั่งซื้อ "{confirmDelete?.item}" ใช่หรือไม่?</p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirmDelete(null)}>ยกเลิก</Button>
            <Button variant="danger" onClick={() => { purchases.removeRow(confirmDelete.id); setConfirmDelete(null); }}>ลบ</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
