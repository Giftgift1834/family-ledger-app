// สคริปต์ใช้ครั้งเดียว: ขอ refresh token สำหรับอัปโหลดไฟล์ขึ้น Google Drive ในนามบัญชีจริงของคุณ
// วิธีใช้: node scripts/get-drive-refresh-token.mjs <CLIENT_ID> <CLIENT_SECRET>
import { google } from 'googleapis';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const statusFile = path.join(__dirname, 'oauth-status.txt');
function writeStatus(text) {
  fs.writeFileSync(statusFile, text);
}

const [clientId, clientSecret] = process.argv.slice(2);

if (!clientId || !clientSecret) {
  console.error('วิธีใช้: node scripts/get-drive-refresh-token.mjs <CLIENT_ID> <CLIENT_SECRET>');
  process.exit(1);
}

const PORT = 53682;
const redirectUri = `http://localhost:${PORT}`;

const oauth2Client = new google.auth.OAuth2(clientId, clientSecret, redirectUri);

const authUrl = oauth2Client.generateAuthUrl({
  access_type: 'offline',
  prompt: 'consent',
  scope: ['https://www.googleapis.com/auth/drive'],
});

console.log('\n1) เปิดลิงก์นี้ในเบราว์เซอร์ แล้วล็อกอินด้วยบัญชี Google ที่เป็นเจ้าของโฟลเดอร์ Drive:\n');
console.log(authUrl);
console.log('\n2) กด "อนุญาต" (Allow) แล้วรอ — สคริปต์นี้จะรับค่าอัตโนมัติ\n');
writeStatus(`AUTH_URL=${authUrl}`);

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, redirectUri);
  const code = url.searchParams.get('code');
  if (!code) {
    res.end('ไม่พบ code กรุณาลองใหม่');
    return;
  }
  res.end('สำเร็จแล้ว! ปิดหน้าต่างนี้แล้วกลับไปดู terminal ได้เลย');
  server.close();

  try {
    const { tokens } = await oauth2Client.getToken(code);
    const out = [
      '=== คัดลอกค่านี้ไปใส่ .env.local ===',
      `GOOGLE_OAUTH_CLIENT_ID=${clientId}`,
      `GOOGLE_OAUTH_CLIENT_SECRET=${clientSecret}`,
      `GOOGLE_OAUTH_REFRESH_TOKEN=${tokens.refresh_token}`,
      '=====================================',
    ].join('\n');
    console.log('\n' + out + '\n');
    writeStatus(`DONE\n${out}`);
  } catch (err) {
    console.error('แลก token ไม่สำเร็จ:', err.message);
    writeStatus(`ERROR=${err.message}`);
  } finally {
    process.exit(0);
  }
});

server.on('error', (err) => {
  writeStatus(`ERROR=${err.message}`);
  console.error('เริ่มเซิร์ฟเวอร์ไม่สำเร็จ:', err.message);
  process.exit(1);
});

server.listen(PORT, () => {});
