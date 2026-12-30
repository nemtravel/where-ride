import {Decrypter, generateIdentity, identityToRecipient} from 'age-encryption';
import {createReadStream, createWriteStream} from 'node:fs';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {readFile,writeFile,rm,link} from 'node:fs/promises';
import {DatabaseSync} from 'node:sqlite';
import {randomUUID} from 'node:crypto';

process.umask(0o077);
const [, , action, key, file, target] = process.argv;
if (action === 'init') {
  const secret = await generateIdentity();
  await writeFile(key,secret+'\n',{flag:'wx'});
  await writeFile(file,(await identityToRecipient(secret))+'\n',{flag:'wx'});
} else if (action === 'restore' && target) {
  const d = new Decrypter();
  d.addIdentity((await readFile(key,'utf8')).trim());
  const pending = target + '.' + randomUUID() + '.tmp';
  try {
    await pipeline(await d.decrypt(Readable.toWeb(createReadStream(file))),createWriteStream(pending,{flags:'wx'}));
    const db = new DatabaseSync(pending,{readOnly:true});
    try {
      if(db.prepare('PRAGMA integrity_check').get().integrity_check!=='ok'||db.prepare('PRAGMA foreign_key_check').get()) throw Error('Integrity check failed');
      for(const table of ['articles','journal_photos','journal_authors','static_pages']) db.prepare('SELECT 1 FROM '+table+' LIMIT 1').get();
    } finally { db.close(); }
    await link(pending,target);
    console.log('Verified recovery of Katka database');
  } finally { await rm(pending,{force:true}); }
} else throw Error('Expected init KEY RECIPIENT or restore KEY ARCHIVE NEW_DATABASE');
