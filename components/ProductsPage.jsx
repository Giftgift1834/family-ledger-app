'use client';
import { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { Button, Field, TextInput, NumberInput, ComboBoxAddNew, Modal, TableWrap, Th, Td, EmptyState, MoneyText } from './ui/primitives';
import CategoryPicker from './ui/CategoryPicker';
import { round2 } from '../lib/calc';

const EMPTY = { name: '', category: '', unit: '', price: '', cost: '' };

export default function ProductsPage({ products, categories, units }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(null);

  function openAdd() {
    setEditing(null);
    setForm(EMPTY);
    setErrors({});
    setModalOpen(true);
  }

  function openEdit(p) {
    setEditing(p);
    setForm({ name: p.name, category: p.category, unit: p.unit, price: String(p.price), cost: String(p.cost) });
    setErrors({});
    setModalOpen(true);
  }

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'กรุณากรอกชื่อสินค้า';
    if (!form.category) e.category = 'กรุณาเลือกหมวดหมู่';
    if (!form.unit.trim()) e.unit = 'กรุณาเลือกหน่วยนับ';
    if (form.price === '' || isNaN(Number(form.price)) || Number(form.price) < 0) e.price = 'กรุณากรอกราคาขายที่ถูกต้อง';
    if (form.cost === '' || isNaN(Number(form.cost)) || Number(form.cost) < 0) e.cost = 'กรุณากรอกต้นทุนที่ถูกต้อง';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit() {
    if (!validate()) return;
    const data = {
      id: editing ? editing.id : `PRD-${Date.now()}`,
      name: form.name.trim(),
      category: form.category,
      unit: form.unit.trim(),
      price: round2(form.price),
      cost: round2(form.cost),
    };
    if (editing) products.updateRow(data);
    else products.addRow(data);
    setModalOpen(false);
  }

  function handleDelete(id) {
    products.removeRow(id);
    setConfirmDelete(null);
  }

  function categoryLabel(key) {
    const c = categories.rows.find(c => c.key === key);
    return c ? `${c.emoji} ${c.label}` : key;
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl text-[#2E2A22]">สินค้า</h1>
        <Button onClick={openAdd}><Plus size={16} className="inline mr-1 -mt-0.5" />เพิ่มสินค้า</Button>
      </div>

      <TableWrap>
        <thead>
          <tr>
            <Th>ชื่อสินค้า</Th>
            <Th>หมวดหมู่</Th>
            <Th>หน่วยนับ</Th>
            <Th>ราคาขาย</Th>
            <Th>ต้นทุน</Th>
            <Th></Th>
          </tr>
        </thead>
        <tbody>
          {products.rows.map(p => (
            <tr key={p.id}>
              <Td>{p.name}</Td>
              <Td>{categoryLabel(p.category)}</Td>
              <Td>{p.unit}</Td>
              <Td><MoneyText value={p.price} /></Td>
              <Td><MoneyText value={p.cost} /></Td>
              <Td>
                <div className="flex gap-2 justify-end">
                  <button onClick={() => openEdit(p)} className="text-[#8B5E34] hover:opacity-70"><Pencil size={16} /></button>
                  <button onClick={() => setConfirmDelete(p)} className="text-[#A6432B] hover:opacity-70"><Trash2 size={16} /></button>
                </div>
              </Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      {products.rows.length === 0 && <EmptyState>ยังไม่มีสินค้า กด "เพิ่มสินค้า" เพื่อเริ่มต้น</EmptyState>}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'แก้ไขสินค้า' : 'เพิ่มสินค้า'}>
        <div className="flex flex-col gap-4">
          <Field label="ชื่อสินค้า" error={errors.name}>
            <TextInput value={form.name} onChange={v => setForm({ ...form, name: v })} placeholder="เช่น ปลานิล" />
          </Field>
          <Field label="หมวดหมู่" error={errors.category}>
            <CategoryPicker categories={categories} value={form.category} onChange={v => setForm({ ...form, category: v })} error={errors.category} />
          </Field>
          <Field label="หน่วยนับ" error={errors.unit}>
            <ComboBoxAddNew
              value={form.unit}
              onChange={v => setForm({ ...form, unit: v })}
              options={units.values}
              onAddNew={units.addValue}
              error={errors.unit}
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="ราคาขาย (บาท)" error={errors.price}>
              <NumberInput value={form.price} onChange={v => setForm({ ...form, price: v })} min="0" step="0.01" />
            </Field>
            <Field label="ต้นทุน (บาท)" error={errors.cost}>
              <NumberInput value={form.cost} onChange={v => setForm({ ...form, cost: v })} min="0" step="0.01" />
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>ยกเลิก</Button>
            <Button onClick={handleSubmit}>บันทึก</Button>
          </div>
        </div>
      </Modal>

      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="ยืนยันการลบ">
        <div className="flex flex-col gap-4">
          <p className="text-sm text-[#2E2A22]">ต้องการลบสินค้า "{confirmDelete?.name}" ใช่หรือไม่?</p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirmDelete(null)}>ยกเลิก</Button>
            <Button variant="danger" onClick={() => handleDelete(confirmDelete.id)}>ลบ</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
