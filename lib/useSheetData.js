'use client';
import { useEffect, useRef, useState, useCallback } from 'react';

function loadCache(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveCache(key, value) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or unavailable — ignore, in-memory state still holds
  }
}

async function flushQueue(queueKey, apiPath) {
  const queue = loadCache(queueKey, []);
  if (queue.length === 0) return;
  const remaining = [];
  for (const op of queue) {
    try {
      const res = await fetch(op.method === 'POST' ? apiPath : apiPath, {
        method: op.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(op.body),
      });
      if (!res.ok) remaining.push(op);
    } catch {
      remaining.push(op);
    }
  }
  saveCache(queueKey, remaining);
}

function queueOp(queueKey, op) {
  const queue = loadCache(queueKey, []);
  queue.push(op);
  saveCache(queueKey, queue);
}

async function sendOp(apiPath, queueKey, method, body) {
  try {
    const res = await fetch(apiPath, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error('bad status');
    return true;
  } catch {
    queueOp(queueKey, { method, body });
    return false;
  }
}

// สำหรับข้อมูลแบบมี id/key (Products, Costs, Purchases, SalesOrders, CashFlow, PayoutShares, Categories)
export function useEntityData(entity, idField = 'id') {
  const apiPath = `/api/sheets/${entity}`;
  const cacheKey = `fl:${entity}`;
  const queueKey = `fl:${entity}:queue`;
  const [rows, setRows] = useState(() => loadCache(cacheKey, []));
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const loadedOnce = useRef(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await flushQueue(queueKey, apiPath);
      try {
        const res = await fetch(apiPath);
        if (!res.ok) throw new Error('bad status');
        const data = await res.json();
        if (!cancelled && Array.isArray(data)) {
          setRows(data);
          saveCache(cacheKey, data);
          setOffline(false);
        }
      } catch {
        if (!cancelled) setOffline(true);
      } finally {
        if (!cancelled) { setLoading(false); loadedOnce.current = true; }
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entity]);

  const addRow = useCallback((data) => {
    setRows(prev => {
      const next = [...prev, data];
      saveCache(cacheKey, next);
      return next;
    });
    sendOp(apiPath, queueKey, 'POST', data).then(ok => { if (!ok) setOffline(true); });
  }, [apiPath, cacheKey, queueKey]);

  const updateRow = useCallback((data) => {
    setRows(prev => {
      const next = prev.map(r => (r[idField] === data[idField] ? { ...r, ...data } : r));
      saveCache(cacheKey, next);
      return next;
    });
    sendOp(apiPath, queueKey, 'PUT', data).then(ok => { if (!ok) setOffline(true); });
  }, [apiPath, cacheKey, queueKey, idField]);

  const removeRow = useCallback((id) => {
    setRows(prev => {
      const next = prev.filter(r => r[idField] !== id);
      saveCache(cacheKey, next);
      return next;
    });
    sendOp(apiPath, queueKey, 'DELETE', { [idField]: id }).then(ok => { if (!ok) setOffline(true); });
  }, [apiPath, cacheKey, queueKey, idField]);

  return { rows, setRows, loading, offline, addRow, updateRow, removeRow };
}

// สำหรับ master list แบบ string เดี่ยว (Units, Vendors, PurchaseItems, Customers)
export function useListData(entity) {
  const apiPath = `/api/lists/${entity}`;
  const cacheKey = `fl:list:${entity}`;
  const queueKey = `fl:list:${entity}:queue`;
  const [values, setValues] = useState(() => loadCache(cacheKey, []));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await flushQueue(queueKey, apiPath);
      try {
        const res = await fetch(apiPath);
        if (!res.ok) throw new Error('bad status');
        const data = await res.json();
        if (!cancelled && Array.isArray(data)) {
          setValues(data);
          saveCache(cacheKey, data);
        }
      } catch {
        // เน็ตหลุด — ใช้ค่าจาก localStorage ที่โหลดไว้ตอน init ต่อไป
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entity]);

  const addValue = useCallback((value) => {
    const trimmed = String(value).trim();
    if (!trimmed) return;
    setValues(prev => {
      if (prev.includes(trimmed)) return prev;
      const next = [...prev, trimmed];
      saveCache(cacheKey, next);
      return next;
    });
    sendOp(apiPath, queueKey, 'POST', { value: trimmed });
  }, [apiPath, cacheKey, queueKey]);

  return { values, loading, addValue };
}
