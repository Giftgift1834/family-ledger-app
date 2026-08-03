'use client';
import { useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, AlertTriangle } from 'lucide-react';
import { Button, Field, TextInput, NumberInput, Select, Modal, TableWrap, Th, Td, EmptyState, MoneyText, Card } from './ui/primitives';
import { round2, fmtMoney } from '../lib/calc';
import { revenueForMonth, costForMonth, last12MonthKeys, monthKeyLabel } from '../lib/aggregate';

function emptyForm() {
  return { name: '', percent: '' };
}

export default function PayoutSharesPage({ payoutShares, cashflow, costs }) {
  const monthKeys = useMemo(() => last12MonthKeys(), []);
  const [selectedMonth, setSelectedMonth] = useState(monthKeys[monthKeys.length - 1]);
  const monthProfit = useMemo(
    () => round2(revenueForMonth(cashflow, selectedMonth) - costForMonth(costs, selectedMonth)),
    [cashflow, costs, selectedMonth]
  );
  const [totalAmount, setTotalAmount] = useState(String(monthProfit));

  useEffect(() => {
    setTotalAmount(String(monthProfit));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMonth]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [errors, setErrors] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(null);

  const totalPercent = round2(payoutShares.rows.reduce((s, r) => s + (Number(r.percent) || 0), 0));
  const totalAmountNum = isNaN(Number(totalAmount)) ? 0 : Number(totalAmount);

  function openAdd() {
    setEditing(null);
    setForm(emptyForm());
    setErrors({});
    setModalOpen(true);
  }

  function openEdit(r) {
    setEditing(r);
    setForm({ name: r.name, percent: String(r.percent) });
    setErrors({});
    setModalOpen(true);
  }

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'กรุณากรอกชื่อ';
    if (form.percent === '' || isNaN(Number(form.percent)) || Number(form.percent) < 0 || Number(form.percent) > 100) {
      e.percent = 'กรุณากรอกสัดส่วนระหว่าง 0-100';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit() {
    if (!validate()) return;
    const data = {
      id: editing ? editing.id : `SHARE-${Date.now()}`,
      name: form.name.trim(),
      percent: round2(form.percent),
    };
    if (editing) payoutShares.updateRow(data);
    else payoutShares.addRow(data);
    setModalOpen(false);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl text-[#2E2A22]">สัดส่วนจ่าย</h1>
        <Button onClick={openAdd}><Plus size={16} className="inline mr-1 -mt-0.5" />เพิ่มคนรับส่วนแบ่ง</Button>
      </div>

      <Card className="p-5 flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="เดือน (ดึงกำไรของเดือนนั้นมาเป็นยอดตั้งต้น)">
            <Select
              value={selectedMonth}
              onChange={setSelectedMonth}
              placeholder=""
              options={monthKeys.map(k => ({ value: k, label: monthKeyLabel(k) }))}
            />
          </Field>
          <Field label="ยอดเงินที่จะแบ่ง (บาท) — แก้ไขได้">
            <NumberInput value={totalAmount} onChange={setTotalAmount} min="0" step="0.01" />
          </Field>
        </div>
        <div className="text-xs text-[#8B7E68]">
          กำไรของ {monthKeyLabel(selectedMonth)} (รายรับ − ต้นทุน) = {fmtMoney(monthProfit)}
        </div>
      </Card>

      {totalPercent !== 100 && payoutShares.rows.length > 0 && (
        <div className="flex items-center gap-2 text-sm text-[#A6432B] bg-[#A6432B]/8 border border-[#A6432B]/20 rounded-lg px-3 py-2">
          <AlertTriangle size={16} />
          สัดส่วนรวมตอนนี้ {totalPercent}% (ไม่ครบ 100%) กรุณาปรับสัดส่วนให้ครบ
        </div>
      )}

      <TableWrap>
        <thead>
          <tr>
            <Th>ชื่อ</Th>
            <Th>สัดส่วน (%)</Th>
            <Th>เงินที่ได้รับ</Th>
            <Th></Th>
          </tr>
        </thead>
        <tbody>
          {payoutShares.rows.map(r => (
            <tr key={r.id}>
              <Td>{r.name}</Td>
              <Td className="font-mono-num">{r.percent}%</Td>
              <Td><MoneyText value={round2(totalAmountNum * (Number(r.percent) || 0) / 100)} className="font-semibold text-[#8B5E34]" /></Td>
              <Td>
                <div className="flex gap-2 justify-end">
                  <button onClick={() => openEdit(r)} className="text-[#8B5E34] hover:opacity-70"><Pencil size={16} /></button>
                  <button onClick={() => setConfirmDelete(r)} className="text-[#A6432B] hover:opacity-70"><Trash2 size={16} /></button>
                </div>
              </Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      {payoutShares.rows.length === 0 && <EmptyState>ยังไม่มีรายชื่อ กด "เพิ่มคนรับส่วนแบ่ง" เพื่อเริ่มต้น</EmptyState>}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'แก้ไขสัดส่วน' : 'เพิ่มคนรับส่วนแบ่ง'}>
        <div className="flex flex-col gap-4">
          <Field label="ชื่อ" error={errors.name}>
            <TextInput value={form.name} onChange={v => setForm({ ...form, name: v })} placeholder="ชื่อผู้รับส่วนแบ่ง" />
          </Field>
          <Field label="สัดส่วน (%)" error={errors.percent}>
            <NumberInput value={form.percent} onChange={v => setForm({ ...form, percent: v })} min="0" max="100" step="0.01" />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>ยกเลิก</Button>
            <Button onClick={handleSubmit}>บันทึก</Button>
          </div>
        </div>
      </Modal>

      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="ยืนยันการลบ">
        <div className="flex flex-col gap-4">
          <p className="text-sm text-[#2E2A22]">ต้องการลบ "{confirmDelete?.name}" ออกจากสัดส่วนจ่ายใช่หรือไม่?</p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirmDelete(null)}>ยกเลิก</Button>
            <Button variant="danger" onClick={() => { payoutShares.removeRow(confirmDelete.id); setConfirmDelete(null); }}>ลบ</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
