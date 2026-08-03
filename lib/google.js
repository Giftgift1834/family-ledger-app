import { google } from 'googleapis';

function getServiceAccountAuth() {
  return new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_CLIENT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
}

// Drive ใช้ OAuth ในนามบัญชีจริงของผู้ใช้ ไม่ใช่ Service Account
// เพราะ Service Account ไม่มี storage quota ของตัวเอง จะสร้างไฟล์ใน My Drive ไม่ได้
// (ดู scripts/get-drive-refresh-token.mjs สำหรับวิธีขอ refresh token ครั้งแรก)
function getDriveOAuth() {
  const client = new google.auth.OAuth2(
    process.env.GOOGLE_OAUTH_CLIENT_ID,
    process.env.GOOGLE_OAUTH_CLIENT_SECRET
  );
  client.setCredentials({ refresh_token: process.env.GOOGLE_OAUTH_REFRESH_TOKEN });
  return client;
}

export function getSheets() {
  return google.sheets({ version: 'v4', auth: getServiceAccountAuth() });
}

export function getDrive() {
  return google.drive({ version: 'v3', auth: getDriveOAuth() });
}

export const SHEET_ID = process.env.GOOGLE_SHEET_ID;
export const DRIVE_FOLDER_ID = process.env.GOOGLE_DRIVE_FOLDER_ID;
