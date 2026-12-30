// Feed a private export from the Google Drive connector on stdin. Never publishes.
import {readFile} from 'node:fs/promises';
import {text} from 'node:stream/consumers';
const origin = 'https://stage.katka-katka.ru';
const api = origin + '/api/admin/news-import';
const password = process.env.KATKA_STAGE_EDITOR_PASSWORD ||
  (await readFile(process.argv[2], 'utf8')).match(/^Пароль:\s*(\S+)/m)?.[1];
if (!password) throw Error('Нет доступа к редакции стенда');
const headers = {origin, authorization:'Basic '+Buffer.from('editor:'+password).toString('base64'), 'content-type':'application/json'};
async function request(payload) {
  const response = await fetch(api,{headers,method:payload?'POST':'GET',body:JSON.stringify(payload),
    signal:AbortSignal.timeout(30000),redirect:'error'});
  if (!response.headers.get('content-type')?.includes('application/json')) throw Error('HTTP '+response.status);
  const result = await response.json();
  if (result.requiresOtp && !headers.cookie) {
    const code = process.env.KATKA_STAGE_OTP;
    if (!/^[0-9]{6}$/.test(code || '')) throw Error('Для импорта введите свежий код приложения через KATKA_STAGE_OTP.');
    const auth = await fetch(origin+'/admin/security',{method:'POST',redirect:'manual',signal:AbortSignal.timeout(10000),
      headers:{origin,authorization:headers.authorization},body:new URLSearchParams({action:'login',code})});
    const cookie = auth.headers.get('set-cookie')?.split(';')[0];
    if(auth.status!==303 || !cookie?.startsWith('__Host-katka-editor=')) throw Error('Не удалось подтвердить вход на стенд.');
    headers.cookie = cookie;
    return request(payload);
  }
  if (!response.ok) throw Error(result.error || 'HTTP '+response.status);
  return result;
}
const input = JSON.parse(await text(process.stdin));
const sheet = input.sheets?.find(s => s.properties.title === 'Новости');
if (!sheet || !/^[\w-]+$/.test(input.spreadsheetId) || sheet.data?.length !== 1 ||
    sheet.data[0].startRow || sheet.data[0].startColumn) throw Error('Ожидается один диапазон листа «Новости» от A1');
const sheetUrl = 'https://docs.google.com/spreadsheets/d/'+input.spreadsheetId+'/edit#gid='+sheet.properties.sheetId;
const rows = sheet.data[0].rowData.map((row,index) => (row.values || []).map(cell => {
  const value = cell.userEnteredValue;
  if (!value) return '';
  if (value.formulaValue != null || value.boolValue != null) throw Error('Нужны обычные значения в строке '+(index+1));
  return value.stringValue ?? value.numberValue ?? '';
}));
const current = await request();
if (current.sheetUrl && current.sheetUrl !== sheetUrl) throw Error('На стенде подключён другой лист');
const result = await request({action:'sync',revision:current.revision,sheetUrl,rows});
if ((await request()).revision !== result.revision) throw Error('Загрузка изменилась');
console.log(JSON.stringify({received:result.received,rows:result.rows}));
