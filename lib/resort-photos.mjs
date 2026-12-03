import { createHash } from 'node:crypto';

export function commonsPhoto(file, alt, author, license, width = 960) {
  const name = file.replaceAll(' ', '_');
  const hash = createHash('md5').update(name).digest('hex');
  const path = hash[0] + '/' + hash.slice(0, 2) + '/' + encodeURIComponent(name);
  const original = 'https://upload.wikimedia.org/wikipedia/commons/' + path;
  const terms = /^CC (BY(?:-SA)?|BY-NC(?:-SA)?) (\d\.\d)$/.exec(license);
  const licenseUrl = terms ? 'https://creativecommons.org/licenses/' + terms[1].toLowerCase() + '/' + terms[2] + '/' :
    license === 'CC0 1.0' ? 'https://creativecommons.org/publicdomain/zero/1.0/' : '';
  return {
    alt, file, author, license, licenseUrl, original,
    src: width ? 'https://thumb.wikimedia.org/wikipedia/commons/thumb/' + path + '/' + width + 'px-' + encodeURIComponent(name) : original,
    credit: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(name)
  };
}

export function linkedPhoto(src, alt, author, credit) {
  return {src, original: src, alt, author, credit};
}
