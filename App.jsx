'use client';
import { useEffect, useMemo, useState } from 'react';
import { LayoutDashboard, Package, Wallet, ShoppingCart, TrendingUp, Banknote, PieChart, Bell, LogOut } from 'lucide-react';
import { useEntityData, useListData } from './lib/useSheetData';

import Dashboard from './components/Dashboard';
import ProductsPage from './components/ProductsPage';
import CostsPage from './components/CostsPage';
import PurchasesPage from './components/PurchasesPage';
import SalesPage from './components/SalesPage';
import CashFlowPage from './components/CashFlowPage';
import PayoutSharesPage from './components/PayoutSharesPage';

const TABS = [
  { key: 'dashboard', label: 'ภาพรวม', icon: LayoutDashboard },
  { key: 'products', label: 'สินค้า', icon: Package },
  { key: 'costs', label: 'ต้นทุน', icon: Wallet },
  { key: 'purchases', label: 'สั่งซื้อ', icon: ShoppingCart },
  { key: 'sales', label: 'ขาย', icon: TrendingUp },
  { key: 'cashflow', label: 'กระแสเงินสด', icon: Banknote },
  { key: 'payout', label: 'สัดส่วนจ่าย', icon: PieChart },
];

function daysUntil(dateStr) {
  if (!dateStr) return Infinity;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dateStr);
  due.setHours(0, 0, 0, 0);
  return Math.round((due - today) / (1000 * 60 * 60 * 24));
}

export default function App() {
  const [tab, setTab] = useState('dashboard');

  async function handleLogout() {
    try {
      await fetch('/api/auth', { method: 'DELETE' });
    } finally {
      window.location.assign('/login');
    }
  }

  const products = useEntityData('products');
  const categories = useEntityData('categories', 'key');
  const units = useListData('units');
  const costs = useEntityData('costs');
  const purchases = useEntityData('purchases');
  const vendors = useListData('vendors');
  const purchaseItems = useListData('purchaseitems');
  const salesOrders = useEntityData('salesorders');
  const customers = useListData('customers');
  const cashflow = useEntityData('cashflow');
  const payoutShares = useEntityData('payoutshares');

  const dueSoonCount = useMemo(() => {
    return costs.rows.filter(c => {
      const d = daysUntil(c.nextDue);
      return d >= 0 && d <= 7;
    }).length;
  }, [costs.rows]);

  return (
    <div className="flex min-h-screen bg-[#FBF8F2]">
      <aside className="w-56 shrink-0 bg-[#EFE6D6] flex flex-col py-6">
        <div className="px-5 mb-8 flex items-center gap-2">
          <span className="text-2xl">🌾</span>
          <div>
            <div className="font-heading text-sm leading-tight text-[#2E2A22]">สมุดบัญชี<br />ครอบครัว</div>
          </div>
        </div>

        <nav className="flex flex-col gap-1 pr-3">
          {TABS.map(t => {
            const Icon = t.icon;
            const active = tab === t.key;
            const badge = t.key === 'costs' && dueSoonCount > 0 ? dueSoonCount : null;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`relative flex items-center gap-2.5 pl-5 pr-4 py-2.5 text-sm font-medium rounded-r-xl transition-all
                  ${active
                    ? 'bg-[#FBF8F2] text-[#8B5E34] shadow-[0_2px_8px_rgba(139,94,52,0.15)] translate-x-1'
                    : 'text-[#5A5340] hover:bg-[#e4d8c2]'}`}
              >
                <Icon size={17} strokeWidth={active ? 2.4 : 2} />
                <span>{t.label}</span>
                {badge && (
                  <span className="ml-auto flex items-center gap-1 bg-[#A6432B] text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] px-1.5 justify-center">
                    <Bell size={9} /> {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto px-5 pt-6 text-[11px] text-[#8B7E68] leading-relaxed">
          ปลา · ไข่ไก่ · ผัก<br />ระบบบัญชีธุรกิจครอบครัว
          <button onClick={handleLogout} className="mt-4 flex items-center gap-2 text-sm text-[#8B5E34] hover:opacity-70"><LogOut size={15} /> ออกจากระบบ</button>
        </div>
      </aside>

      <main className="flex-1 p-8 max-w-[1400px]">
        {tab === 'dashboard' && (
          <Dashboard cashflow={cashflow.rows} costs={costs.rows} />
        )}
        {tab === 'products' && (
          <ProductsPage
            products={products}
            categories={categories}
            units={units}
          />
        )}
        {tab === 'costs' && (
          <CostsPage costs={costs} categories={categories} />
        )}
        {tab === 'purchases' && (
          <PurchasesPage
            purchases={purchases}
            vendors={vendors}
            purchaseItems={purchaseItems}
            units={units}
          />
        )}
        {tab === 'sales' && (
          <SalesPage
            salesOrders={salesOrders}
            customers={customers}
            products={products.rows}
          />
        )}
        {tab === 'cashflow' && (
          <CashFlowPage cashflow={cashflow} />
        )}
        {tab === 'payout' && (
          <PayoutSharesPage
            payoutShares={payoutShares}
            cashflow={cashflow.rows}
            costs={costs.rows}
          />
        )}
      </main>
    </div>
  );
}
