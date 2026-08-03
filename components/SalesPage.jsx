'use client';
import { useState } from 'react';
import { Plus, Pencil, Trash2, Truck } from 'lucide-react';
import { Button, Field, NumberInput, DateInput, TextInput, Select, ComboBoxAddNew, Modal, TableWrap, Th, Td, EmptyState, MoneyText, Badge, todayStr } from './ui/primitives';
import { round2 } from '../lib/calc';

function emptyForm() {
  return { date: todayStr(), customer: '', productId: '', qty: '', amount: '', status: 'pending', shippedDate: '', billNo: '' };
}

export default function SalesPage({ salesOrders, customers, products }) {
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

  function openEdit(o) {
    setEditing(o);
    setForm({
      date: o.date || todayStr(),
      customer: o.customer,
      productId: o.productId,
      qty: String(o.qty ?? ''),
      amount: String(o.amount ?? ''),
      status: o.status || 'pending',
      shippedDate: o.shippedDate || '',
      billNo: o.billNo || '',
    });
    setErrors({});
    setModalOpen(true);
  }

  function recalcAmount(productId, qty) {
    const product = products.find(p => p.id === productId);
    if (!product || !qty || isNaN(Number(qty))) return;
    return round2(Number(product.price) * Number(qty));
  }

  function onProductChange(productId) {
    const amt = recalcAmount(productId, form.qty);
    setForm({ ...form, productId, amount: amt !== undefined ? String(amt) : form.amount });
  }

  function onQtyChange(qty) {
    const amt = recalcAmount(form.productId, qty);
    setForm({ ...form, qty, amount: amt !== undefined ? String(amt) : form.amount });
  }

  function validate() {
    const e = {};
    if (!form.date) e.date = 'กรุณาเลือกวันที่';
    if (!form.customer.trim()) e.customer = 'กรุณาเลือกลูกค้า';
    if (!form.productId) e.productId = 'กรุณาเลือกสินค้า';
    if (form.qty === '' || isNaN(Number(form.qty)) || Number(form.qty) <= 0) e.qty = 'กรุณากรอกจำนวนที่ถูกต้อง';
    if (form.amount === '' || isNaN(Number(form.amount)) || Number(form.amount) < 0) e.amount = 'กรุณากรอกจำนวนเงินที่ถูกต้อง';
    if (form.status === 'shipped') {
      if (!form.shippedDate) e.shippedDate = 'กรุณาเลือกวันที่ส่งของ';
      if (!form.billNo.trim()) e.billNo = 'กรุณากรอกเลขที่บิล';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit() {
    if (!validate()) return;
    const data = {
      id: editing ? editing.id : `SO-${Date.now()}`,
      date: form.date,
      customer: form.customer.trim(),
      productId: form.productId,
      qty: round2(form.qty),
      amount: round2(form.amount),
      status: form.status,
      shippedDate: form.status === 'shipped' ? form.shippedDate : '',
      billNo: form.status === 'shipped' ? form.billNo.trim() : '',
    };
    if (editing) salesOrders.updateRow(data);
    else salesOrders.addRow(data);
    setModalOpen(false);
  }

  function productName(id) {
    return products.find(p => p.id === id)?.name || id;
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl text-[#2E2A22]">ขาย</h1>
        <Button onClick={openAdd}><Plus size={16} className="inline mr-1 -mt-0.5" />เพิ่มรายการขาย</Button>
      </div>

      <TableWrap>
        <thead>
          <tr>
            <Th>วันที่</Th>
            <Th>ลูกค้า</Th>
            <Th>สินค้า</Th>
            <Th>จำนวน</Th>
            <Th>ยอดเงิน</Th>
            <Th>สถานะ</Th>
            <Th></Th>
          </tr>
        </thead>
        <tbody>
          {salesOrders.rows.map(o => (
            <tr key={o.id}>
              <Td className="font-mono-num">{o.date}</Td>
              <Td>{o.customer}</Td>
              <Td>{productName(o.productId)}</Td>
              <Td className="font-mono-num">{o.qty}</Td>
              <Td><MoneyText value={o.amount} /></Td>
              <Td>
                {o.status === 'shipped'
                  ? <Badge tone="success">ส่งแล้ว · {o.billNo}</Badge>
                  : <Badge tone="warn">ค้างส่ง</Badge>}
              </Td>
              <Td>
                <div className="flex gap-2 justify-end items-center">
                  {o.status !== 'shipped' && (
                    <button onClick={() => openEdit({ ...o, status: 'shipped' })} title="ส่งของแล้ว" className="text-[#3E6030] hover:opacity-70"><Truck size={16} /></button>
                  )}
                  <button onClick={() => openEdit(o)} className="text-[#8B5E34] hover:opacity-70"><Pencil size={16} /></button>
                  <button onClick={() => setConfirmDelete(o)} className="text-[#A6432B] hover:opacity-70"><Trash2 size={16} /></button>
                </div>
              </Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      {salesOrders.rows.length === 0 && <EmptyState>ยังไม่มีรายการขาย กด "เพิ่มรายการขาย" เพื่อเริ่มต้น</EmptyState>}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'แก้ไขรายการขาย' : 'เพิ่มรายการขาย'}>
        <div className="flex flex-col gap-4">
          <Field label="วันที่" error={errors.date}>
            <DateInput value={form.date} onChange={v => setForm({ ...form, date: v })} />
          </Field>
          <Field label="ลูกค้า" error={errors.customer}>
            <ComboBoxAddNew value={form.customer} onChange={v => setForm({ ...form, customer: v })} options={customers.values} onAddNew={customers.addValue} error={errors.customer} />
          </Field>
          <Field label="สินค้า" error={errors.productId}>
            <Select value={form.productId} onChange={onProductChange} options={products.map(p => ({ value: p.id, label: p.name }))} error={errors.productId} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="จำนวน" error={errors.qty}>
              <NumberInput value={form.qty} onChange={onQtyChange} min="0" step="0.01" />
            </Field>
            <Field label="ยอดเงินรวม (บาท)" error={errors.amount}>
              <NumberInput value={form.amount} onChange={v => setForm({ ...form, amount: v })} min="0" step="0.01" />
            </Field>
          </div>
          <Field label="สถานะ">
            <Select
              value={form.status}
              onChange={v => setForm({ ...form, status: v, shippedDate: v === 'shipped' ? (form.shippedDate || todayStr()) : '' })}
              placeholder=""
              options={[{ value: 'pending', label: 'ค้างส่ง' }, { value: 'shipped', label: 'ส่งแล้ว' }]}
            />
          </Field>
          {form.status === 'shipped' && (
            <div className="grid grid-cols-2 gap-4 bg-[#FBF8F2] rounded-lg p-3 border border-[#8B5E34]/10">
              <Field label="วันที่ส่งของ" error={errors.shippedDate}>
                <DateInput value={form.shippedDate} onChange={v => setForm({ ...form, shippedDate: v })} />
              </Field>
              <Field label="เลขที่บิล" error={errors.billNo}>
                <TextInput value={form.billNo} onChange={v => setForm({ ...form, billNo: v })} placeholder="เช่น BILL-0001" />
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
          <p className="text-sm text-[#2E2A22]">ต้องการลบรายการขายนี้ใช่หรือไม่?</p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirmDelete(null)}>ยกเลิก</Button>
            <Button variant="danger" onClick={() => { salesOrders.removeRow(confirmDelete.id); setConfirmDelete(null); }}>ลบ</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
