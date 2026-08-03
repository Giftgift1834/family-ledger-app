import './globals.css';

export const metadata = {
  title: 'สมุดบัญชีครอบครัว',
  description: 'ระบบบัญชีและซื้อขายธุรกิจครอบครัว (ปลา/ไข่/ผัก)',
};

export default function RootLayout({ children }) {
  return (
    <html lang="th">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  );
}
