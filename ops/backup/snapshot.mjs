import {DatabaseSync, backup} from 'node:sqlite';
import {createReadStream, createWriteStream} from 'node:fs';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {readFile, rename, rm, readdir} from 'node:fs/promises';
import {Encrypter} from 'age-encryption';

process.umask(0o077);
const destination = '/var/backups/katka-daily';
const stamp = new Date().toISOString().slice(0,10);
const snapshot = '/run/katka-backup/snapshot.sqlite';
const temporary = destination + '/.' + stamp + '.part';
const cipher = new Encrypter();
cipher.addRecipient((await readFile(new URL('recipient.txt',import.meta.url),'utf8')).trim());
try {
  const db = new DatabaseSync('/var/lib/katka/articles.sqlite',{readOnly:true});
  try { await backup(db,snapshot); } finally { db.close(); }
  const copy = new DatabaseSync(snapshot,{readOnly:true});
  try {
    if (copy.prepare('PRAGMA integrity_check').get().integrity_check !== 'ok' ||
        copy.prepare('PRAGMA foreign_key_check').get() ||
        !copy.prepare("SELECT 1 FROM sqlite_master WHERE name='articles'").get()) throw Error('Invalid snapshot');
  } finally { copy.close(); }
  await pipeline(await cipher.encrypt(Readable.toWeb(createReadStream(snapshot))),createWriteStream(temporary,{flush:true}));
  await rename(temporary,destination + '/' + stamp + '.sqlite.age');
  // Rotate only files created by this timer after a successful new snapshot.
  const archives = (await readdir(destination)).filter(f=>/^\d{4}-\d{2}-\d{2}\.sqlite\.age$/.test(f)).sort();
  for (const file of archives.slice(0,-31)) await rm(destination+'/'+file);
  console.log('Encrypted the verified SQLite snapshot for '+stamp);
} finally {
  await rm(snapshot,{force:true});
  await rm(temporary,{force:true});
}
