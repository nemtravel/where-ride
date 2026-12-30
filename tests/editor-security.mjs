import sharp from 'sharp';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {TOTP} from 'otpauth';
import {createHash} from 'node:crypto';
import {servePortal} from '../portal/node-server.mjs';

const origin='https://katka.example';
async function portal(t) {
  const app=await servePortal({port:0,origin,databaseFile:':memory:',authorizeEditor:header=>header==='editor'});
  await once(app,'listening');
  t.after(()=>new Promise(resolve=>app.close(resolve)));
  const base='http://127.0.0.1:'+app.address().port;
  return (path,form,headers={})=>fetch(base+path,{redirect:'manual',method:form?'POST':'GET',
    headers:{origin,authorization:'editor',...headers},body:form instanceof FormData ? form : form?new URLSearchParams(form):undefined});
}

test('editor setup requires a verified code, gates API, prevents re-use, supports session logout and recovery',async t=>{
  const visit=await portal(t);
  const security='/admin/security', api='/api/admin/news-import';
  const post=(action,fields={},headers={})=>visit(security,{action,...fields},headers);
  assert.equal((await visit(security,null,{authorization:''})).status,401);
  assert.equal((await post('begin',{},{origin:'https://else.example'})).status,403);
  const setup=await post('begin');
  assert.match(setup.headers.get('cache-control'),/no-store/);
  const html=await setup.text();
  assert.ok(html.includes('data:image/png;base64,'));
  const secret=html.match(/<code>([A-Z2-7]+)<\/code>/)[1];
  const challenge=html.match(/name="challenge" value="([^"]+)"/)[1];
  const otp=new TOTP({secret});
  assert.equal((await post('enable',{challenge,code:'invalid'})).status,403);
  assert.equal((await visit(api)).status,200);
  const now=Date.now();
  const code=otp.generate({timestamp:now});
  const enabled=await post('enable',{challenge,code});
  const key=(await enabled.text()).match(/<code>([^<]+)<\/code>/)[1];
  const session=enabled.headers.get('set-cookie');
  assert.match(session,/Secure; HttpOnly; SameSite=Strict/);
  const cookie=session.split(';')[0];
  assert.equal((await visit(api)).status,403);
  assert.equal((await visit(api,null,{cookie})).status,200);
  assert.equal((await visit(api,null,{cookie,authorization:''})).status,401);
  assert.equal((await post('logout',{},{cookie})).status,303);
  assert.equal((await visit(api,null,{cookie})).status,403);
  assert.equal((await post('login',{code})).status,403);
  const login=await post('login',{code:otp.generate({timestamp:now+30000})});
  assert.equal(login.status,303);
  assert.equal((await visit(api,null,{cookie:login.headers.get('set-cookie').split(';')[0]})).status,200);
  assert.equal((await post('recover',{recovery:'invalid'})).status,403);
  assert.equal((await post('recover',{recovery:key})).status,303);
  assert.equal((await visit(api)).status,200);
  assert.ok((await (await visit(security)).text()).includes('Настроить второй фактор'));
});

test('public browser protections preserve the analytics bootstrap and editor is isolated',async t=>{
  const visit=await portal(t);
  const page=await visit('/');
  const csp=page.headers.get('content-security-policy');
  assert.match(csp,/frame-ancestors/);
  assert.match(csp,/object-src 'none'/);
  assert.match(page.headers.get('strict-transport-security'),/max-age=86400/);
  const analytics=(await page.text()).match(/<script>([\s\S]+?)<\/script>/);
  if(analytics) assert.ok(csp.includes('sha256-'+createHash('sha256').update(analytics[1]).digest('base64')));
  assert.match((await visit('/admin')).headers.get('content-security-policy'),/frame-ancestors 'none'/);
});

test('login cooldown applies to the editor only',async t=>{
  const visit=await portal(t);
  for(let i=0;i<12;i++) assert.equal((await visit('/admin',null,{authorization:'invalid'})).status,401);
  const limited=await visit('/admin',null,{authorization:'invalid'});
  assert.equal(limited.status,429);
  assert.equal(limited.headers.get('retry-after'),'60');
  assert.equal((await visit('/')).status,200);
});

test('desktop and mobile covers are decoded, re-encoded and stripped of metadata',async t=>{
  const visit=await portal(t);
  const form=new FormData();
  const raw=sharp({create:{width:128,height:90,channels:3,background:'white'}}).withExif({IFD0:{Copyright:'fixture'}});
  form.set('alt','Склон');
  form.set('author','Автор фото');
  form.set('image',new Blob([await raw.clone().jpeg().toBuffer()],{type:'image/jpeg'}),'cover.jpg');
  form.set('mobileImage',new Blob([await raw.clone().webp().toBuffer()],{type:'image/webp'}),'small.webp');
  const response=await visit('/api/admin/photos?slot=home-hero&slug=home',form);
  assert.equal(response.status,201);
  const {photo}=await response.json();
  assert.equal(photo.author,'Автор фото');
  for(const [path,format] of [[photo.src,'jpeg'],[photo.mobileSrc,'webp']]){
    const image=await visit(path);
    assert.equal(image.headers.get('content-type'),'image/'+format);
    const metadata=await sharp(await image.arrayBuffer()).metadata();
    assert.equal(metadata.format,format);
    assert.equal(metadata.exif,undefined);
    assert.equal(metadata.width,128);
  }
});
