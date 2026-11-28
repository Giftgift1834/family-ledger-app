'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!password) {
      setError('กรุณากรอกรหัสผ่าน');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error('login failed');
      router.replace('/');
      router.refresh();
    } catch {
      setError('เข้าสู่ระบบไม่สำเร็จ กรุณาตรวจสอบรหัสผ่านและลองอีกครั้ง');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Chonburi&family=Sarabun:wght@300;400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Sarabun', 'Noto Sans Thai', sans-serif; }
        .fl-login-root {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background-image:
            radial-gradient(ellipse 1000px 800px at 88% -8%, rgba(139,94,52,0.14), transparent 60%),
            radial-gradient(ellipse 900px 700px at -10% 105%, rgba(217,142,92,0.12), transparent 60%),
            linear-gradient(160deg, #FBF8F2 0%, #F6F0E4 45%, #EFE6D6 100%);
          padding: 1.5rem;
        }
        .fl-login-card {
          background: #FFFFFF;
          border: 1px solid rgba(139,94,52,0.15);
          border-radius: 1.25rem;
          box-shadow: 0 1px 2px rgba(120,80,40,0.04), 0 20px 48px -16px rgba(120,80,40,0.18);
          width: 100%;
          max-width: 400px;
          padding: 2.5rem 2rem;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .fl-login-logo {
          width: 56px;
          height: 56px;
          border-radius: 14px;
          background: rgba(139,94,52,0.1);
          border: 1px solid rgba(139,94,52,0.25);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1.25rem;
          font-size: 1.75rem;
        }
        .fl-login-title {
          font-family: 'Chonburi', sans-serif;
          font-size: 1.35rem;
          color: #2E2A22;
          letter-spacing: 0.02em;
          margin-bottom: 0.35rem;
          text-align: center;
        }
        .fl-login-subtitle {
          font-size: 0.8rem;
          color: #8B7E68;
          margin-bottom: 2rem;
          text-align: center;
        }
        .fl-login-form { width: 100%; display: flex; flex-direction: column; gap: 0.875rem; }
        .fl-login-label {
          font-size: 0.8rem;
          font-weight: 600;
          color: #2E2A22;
          margin-bottom: 0.4rem;
          display: block;
        }
        .fl-login-input {
          width: 100%;
          padding: 0.75rem 1rem;
          border: 1px solid rgba(139,94,52,0.22);
          border-radius: 0.625rem;
          font-size: 0.95rem;
          font-family: inherit;
          color: #2E2A22;
          background: #FBF8F2;
          outline: none;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .fl-login-input:focus {
          border-color: #8B5E34;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(139,94,52,0.14);
        }
        .fl-login-error {
          font-size: 0.8rem;
          color: #A6432B;
          background: rgba(166,67,43,0.08);
          border: 1px solid rgba(166,67,43,0.2);
          border-radius: 0.5rem;
          padding: 0.6rem 0.875rem;
          text-align: center;
        }
        .fl-login-btn {
          width: 100%;
          padding: 0.8rem 1rem;
          background: #8B5E34;
          color: #fff;
          border: none;
          border-radius: 0.625rem;
          font-size: 0.95rem;
          font-weight: 600;
          font-family: inherit;
          cursor: pointer;
          transition: background 0.15s, opacity 0.15s;
        }
        .fl-login-btn:hover:not(:disabled) { background: #744c29; }
        .fl-login-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .fl-login-footer {
          margin-top: 1.75rem;
          font-size: 0.75rem;
          color: #8B7E68;
          text-align: center;
        }
      `}</style>

      <div className="fl-login-root">
        <div className="fl-login-card">
          <div className="fl-login-logo">🌾</div>
          <div className="fl-login-title">สมุดบัญชีครอบครัว</div>
          <div className="fl-login-subtitle">Family Ledger · กรุณาเข้าสู่ระบบ</div>

          <form className="fl-login-form" onSubmit={handleSubmit}>
            <div>
              <label className="fl-login-label" htmlFor="password">รหัสผ่าน</label>
              <input
                id="password"
                type="password"
                className="fl-login-input"
                placeholder="กรอกรหัสผ่านเพื่อเข้าใช้งาน"
                value={password}
                onChange={e => { setPassword(e.target.value); setError(''); }}
                autoFocus
              />
            </div>

            {error && <div className="fl-login-error">{error}</div>}

            <button type="submit" className="fl-login-btn" disabled={loading}>
              {loading ? 'กำลังตรวจสอบ...' : 'เข้าสู่ระบบ'}
            </button>
          </form>

          <p className="fl-login-footer">ระบบบัญชีธุรกิจครอบครัว · ปลา · ไข่ไก่ · ผัก</p>
        </div>
      </div>
    </>
  );
}
