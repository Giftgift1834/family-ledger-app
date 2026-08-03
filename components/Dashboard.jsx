'use client';
import { useMemo, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Card, Field, NumberInput, Select, MoneyText } from './ui/primitives';
import { revenueForYear, costForYear } from '../lib/aggregate';
import { calcPIT, fmtMoney, VAT_CEILING, VAT_WARN_RATIO, round2 } from '../lib/calc';

export default function Dashboard({ cashflow, costs }) {
  const year = new Date().getFullYear();
  const revenueYtd = useMemo(() => revenueForYear(cashflow, year), [cashflow, year]);
  const costYtd = useMemo(() => costForYear(costs, year), [costs, year]);
  const profit = round2(revenueYtd - costYtd);

  const vatRatio = VAT_CEILING > 0 ? revenueYtd / VAT_CEILING : 0;
  const vatPercent = Math.min(100, round2(vatRatio * 100));
  const vatWarn = vatRatio >= VAT_WARN_RATIO;

  const [method, setMethod] = useState('auto');
  const [otherDeductionsInput, setOtherDeductionsInput] = useState('0');
  const otherDeductionsError = otherDeductionsInput !== '' && (isNaN(Number(otherDeductionsInput)) || Number(otherDeductionsInput) < 0)
    ? 'กรุณากรอกตัวเลขที่ไม่ติดลบ'
    : '';
  const otherDeductions = otherDeductionsError ? 0 : Number(otherDeductionsInput || 0);

  const pit = useMemo(() => calcPIT({
    revenueYtd,
    actualCostsYtd: costYtd,
    otherDeductions,
    method,
  }), [revenueYtd, costYtd, otherDeductions, method]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl text-[#2E2A22]">ภาพรวม {year}</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="text-sm text-[#8B7E68] mb-1">รายได้สะสมปีนี้</div>
          <MoneyText value={revenueYtd} className="text-2xl font-semibold text-[#3E6030]" />
        </Card>
        <Card className="p-5">
          <div className="text-sm text-[#8B7E68] mb-1">ต้นทุนสะสมปีนี้</div>
          <MoneyText value={costYtd} className="text-2xl font-semibold text-[#A6432B]" />
        </Card>
        <Card className="p-5">
          <div className="text-sm text-[#8B7E68] mb-1">กำไรเบื้องต้น</div>
          <MoneyText value={profit} className="text-2xl font-semibold text-[#8B5E34]" />
        </Card>
      </div>

      <Card className="p-5">
        <div className="flex items-center justify-between mb-2">
          <div className="text-sm font-medium text-[#2E2A22]">เพดาน VAT (รายได้เทียบกับ ฿1,800,000 / ปี)</div>
          <div className="font-mono-num text-sm text-[#8B7E68]">{vatPercent.toFixed(1)}%</div>
        </div>
        <div className="w-full h-3 rounded-full bg-[#EFE6D6] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${vatWarn ? 'bg-[#A6432B]' : 'bg-[#8B5E34]'}`}
            style={{ width: `${vatPercent}%` }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs text-[#8B7E68] font-mono-num">
          <span>{fmtMoney(revenueYtd)}</span>
          <span>{fmtMoney(VAT_CEILING)}</span>
        </div>
        {vatWarn && (
          <div className="mt-3 flex items-center gap-2 text-sm text-[#A6432B] bg-[#A6432B]/8 border border-[#A6432B]/20 rounded-lg px-3 py-2">
            <AlertTriangle size={16} />
            รายได้เกิน 85% ของเพดาน VAT แล้ว ควรพิจารณาการจดทะเบียนภาษีมูลค่าเพิ่ม
          </div>
        )}
      </Card>

      <Card className="p-5">
        <div className="text-sm font-medium text-[#2E2A22] mb-4">ประมาณการภาษีเงินได้บุคคลธรรมดา (มาตรา 40(8))</div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <Field label="วิธีหักค่าใช้จ่าย">
            <Select
              value={method}
              onChange={setMethod}
              placeholder=""
              options={[
                { value: 'auto', label: 'ให้ระบบเลือกวิธีที่หักได้มากกว่า' },
                { value: 'lump', label: `หักแบบเหมา 60% (${fmtMoney(pit.lumpDeduction)})` },
                { value: 'actual', label: `หักตามจริงจากต้นทุน (${fmtMoney(pit.actualDeduction)})` },
              ]}
            />
          </Field>
          <Field label="ค่าลดหย่อนอื่นๆ" error={otherDeductionsError}>
            <NumberInput value={otherDeductionsInput} onChange={setOtherDeductionsInput} min="0" step="0.01" />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[#8B5E34]/10 pt-4">
          <div>
            <div className="text-xs text-[#8B7E68] mb-1">วิธีที่ใช้จริง</div>
            <div className="text-sm font-medium text-[#2E2A22]">
              {pit.methodUsed === 'actual' ? 'หักตามจริง' : 'หักแบบเหมา 60%'}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#8B7E68] mb-1">เงินได้สุทธิ (ฐานภาษี)</div>
            <MoneyText value={pit.taxableIncome} className="text-sm font-medium" />
          </div>
          <div>
            <div className="text-xs text-[#8B7E68] mb-1">ภาษีโดยประมาณ</div>
            <MoneyText value={pit.tax} className="text-lg font-semibold text-[#8B5E34]" />
          </div>
        </div>

        <div className="mt-4 text-xs text-[#8B7E68] bg-[#FBF8F2] border border-[#8B5E34]/10 rounded-lg px-3 py-2">
          หมายเหตุ: ตัวเลขนี้เป็นการประมาณการเบื้องต้นเพื่อวางแผนเท่านั้น ไม่ใช่ยอดยื่นภาษีจริง กรุณาตรวจสอบกับผู้เชี่ยวชาญด้านภาษีก่อนยื่นแบบจริง
        </div>
      </Card>
    </div>
  );
}
