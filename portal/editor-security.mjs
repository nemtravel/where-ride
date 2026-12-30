import {createHash, randomBytes} from 'node:crypto';
import {TOTP, Secret} from 'otpauth';
import QRCode from 'qrcode';

const securityPath = '/admin/security';
const sessionName = '__Host-katka-editor';
const restoreDigest = token => createHash('sha256').update(token).digest('hex');
const randomToken = () => randomBytes(24).toString('base64url');

function securityPage(title, body, status = 200, headers = {}) {
  const page = '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>' + title + ' | katka</title><link rel="stylesheet" href="/assets/styles.css"></head>' +
    '<body><main class="wrap section editor-wrap"><h2>' + title + '</h2>' + body + '</main></body></html>';
  return new Response(page, {status, headers: {...adminHeaders,...headers, 'Content-Type':'text/html; charset=utf-8',
    'Referrer-Policy':'same-origin', 'Content-Security-Policy':"default-src 'none'; img-src data:; style-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"}});
}
const securityForm = (action,body,button) =>
  '<form class="card editor-form" method="post" action="' + securityPath + '"><input type="hidden" name="action" value="' + action + '">' +
  body + '<button class="button primary">' + button + '</button></form>';
const codeField = '<label>Код из приложения<input type="text" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" required></label>';
const adminLink = '<p><a class="text-link" href="/admin">Вернуться в редакцию</a></p>';
const loginPage = (error = '') => securityPage('Вход в редакцию',
  securityForm('login', (error ? '<p role="alert">' + error + '</p>' : '') + codeField, 'Войти') +
  '<details><summary>Нет доступа к приложению?</summary>' +
  securityForm('recover','<label>Резервный код<input name="recovery" maxlength="64" required autocomplete="off"></label>' +
    '<p>После подтверждения настройте приложение заново. Прежние коды перестанут действовать.</p>','Восстановить доступ') + '</details>', error ? 403 : 200);

// Editor authentication is checked before this guard. No browser secrets in URLs or local storage.
export function createEditorGuard(db) {
  const sessions = new Map(), pending = new Map();
  let failures = 0, resetAt = 0;
  const sessionCookie = (key, age) => ({'Set-Cookie':sessionName+'='+key+'; Path=/; Max-Age='+age+'; Secure; HttpOnly; SameSite=Strict'});
  function issueSession() {
    if (sessions.size >= 32) sessions.delete(sessions.keys().next().value);
    const key = randomToken();
    sessions.set(key,Date.now()+8*3600000);
    return sessionCookie(key,8*3600);
  }
  const redirect = (path,headers) => new Response(null,{status:303,headers:{...adminHeaders,...headers,Location:path}});
  return async request => {
    const url = new URL(request.url);
    const security = url.pathname === securityPath;
    if (url.protocol !== 'https:') return security ? securityPage('Безопасность','<p>Настройка доступна только по HTTPS.</p>'+adminLink) : null;
    const record = (await db.prepare('SELECT * FROM editor_security WHERE id=1').all()).results[0];
    const session = (request.headers.get('cookie') || '').split(/;\s*/).find(v=>v.startsWith(sessionName+'='))?.slice(sessionName.length+1);
    const signedIn = sessions.get(session) > Date.now();
    const needsCode = record && !signedIn;
    if (!security) {
      if (!needsCode) return null;
      if (url.pathname.startsWith('/api/')) return adminJson({error:'Подтвердите вход в редакцию в новой вкладке и повторите действие.',requiresOtp:true},403);
      return loginPage();
    }
    const settings = () => record
      ? securityPage('Двухфакторная защита включена',securityForm('logout','<p>При следующем входе потребуется код из приложения.</p>','Завершить сеанс')+adminLink)
      : securityPage('Безопасность редакции',securityForm('begin','<p>Добавьте второй шаг входа с помощью приложения-аутентификатора. После подтверждения понадобится новый код при входе на другом устройстве или через 8 часов.</p>','Настроить второй фактор')+adminLink);
    if (request.method === 'GET' || request.method === 'HEAD') return needsCode ? loginPage() : settings();
    if (request.method !== 'POST' || !isSameSiteEditorRequest(request) ||
        request.headers.get('content-type')?.split(';')[0] !== 'application/x-www-form-urlencoded') return adminJson({error:'Недопустимый запрос.'},403);
    let form;
    try { form = new URLSearchParams(await (await readEditorBody(request,1024)).text()); }
    catch { return adminJson({error:'Проверьте форму.'},400); }
    const action = form.get('action');
    if (action === 'logout') {
      sessions.delete(session);
      return redirect(securityPath,sessionCookie('',0));
    }
    const now = Date.now();
    if (now >= resetAt) { failures = 0; resetAt = now + 60000; }
    if (failures >= 5) return securityPage('Слишком много попыток','<p>Повторите вход через минуту.</p>'+adminLink,429,{'Retry-After':'60'});
    const totp = secret => new TOTP({issuer:'Katka',label:'editor@'+url.hostname,secret,period:30,digits:6});
    const enrollment = async (id,secret,error='') => {
      const qr = await QRCode.toDataURL(totp(secret).toString(),{width:232,margin:4});
      return securityPage('Подключение приложения',securityForm('enable',
        '<p>Отсканируйте QR-код в приложении-аутентификаторе для ' + esc(url.hostname) + '. Код настройки действует 10 минут.</p>' +
        '<img src="'+qr+'" alt="QR-код для настройки входа" width="232" height="232">' +
        '<details><summary>Ввести ключ вручную</summary><code>'+secret+'</code></details>' +
        '<input type="hidden" name="challenge" value="'+id+'">' + (error ? '<p role="alert">'+error+'</p>' : '') + codeField,
        'Подтвердить и включить') + adminLink,error?403:200);
    };
    if (action === 'begin' && !record) {
      if (pending.size >= 8) pending.delete(pending.keys().next().value);
      const id = randomToken(), secret = new Secret({size:20}).base32;
      pending.set(id,{secret,until:now+600000});
      return enrollment(id,secret);
    }
    if (action === 'recover' && record) {
      const hash = restoreDigest(form.get('recovery')?.trim() || '');
      const result = await db.prepare('DELETE FROM editor_security WHERE id=1 AND recovery_hash=?').bind(hash).run();
      if (!result.meta.changes) { failures++; return loginPage('Проверьте резервный код.'); }
      sessions.clear(); pending.clear(); failures=0;
      return redirect(securityPath,sessionCookie('',0));
    }
    const challenge = form.get('challenge');
    const setup = !record && action === 'enable' ? pending.get(challenge) : null;
    if (!record && (!setup || setup.until <= now)) return redirect(securityPath,{});
    if (record && action !== 'login') return redirect(securityPath,{});
    const code = form.get('code') || '';
    const otp = totp(record?.secret || setup.secret);
    const delta = /^\d{6}$/.test(code) ? otp.validate({token:code,window:1,timestamp:now}) : null;
    if (delta === null) {
      failures++;
      return setup ? enrollment(challenge,setup.secret,'Проверьте код.') : loginPage('Проверьте код.');
    }
    const counter = otp.counter({timestamp:now})+delta;
    if (setup) {
      const recovery = randomToken();
      const saved = await db.prepare('INSERT OR IGNORE INTO editor_security VALUES (1,?,?,?)').bind(setup.secret,counter,restoreDigest(recovery)).run();
      if (!saved.meta.changes) return redirect(securityPath,{});
      pending.clear(); failures=0;
      return securityPage('Второй фактор включён','<div class="card editor-form"><p>Сохраните одноразовый резервный код в менеджере паролей. Он понадобится при потере телефона и показывается только сейчас.</p><code>'+recovery+'</code>'+adminLink+'</div>',200,issueSession());
    }
    const result = await db.prepare('UPDATE editor_security SET last_counter=? WHERE id=1 AND secret=? AND last_counter<?').bind(counter,record.secret,counter).run();
    if (!result.meta.changes) { failures++; return loginPage('Дождитесь следующего кода в приложении.'); }
    failures=0;
    return redirect('/admin',issueSession());
  };
}
