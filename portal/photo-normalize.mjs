import sharp from 'sharp';

sharp.cache(false);
sharp.concurrency(1);
let processingPhoto = false;

// Only decode known still-image formats. Re-encode without EXIF, GPS, XMP or original file trailers.
async function normalizePhoto(bytes, mime, limit) {
  if (processingPhoto) return adminJson({error:'Дождитесь окончания обработки предыдущей фотографии.'},429);
  processingPhoto = true;
  try {
    const input = sharp(bytes,{limitInputPixels:16_000_000,failOn:'warning',sequentialRead:true});
    const meta = await input.metadata();
    if ('image/'+meta.format !== mime || (meta.pages || 1) !== 1 || Math.max(meta.width,meta.height)>8192) throw Error('Unsupported dimensions');
    const size = limit === mobileCoverLimit ? 1080 : limit === editorPhotoLimit ? 2560 : 768;
    const image = input.autoOrient().resize({width:size,height:size,fit:'inside',withoutEnlargement:true});
    for (const quality of [86,72,56]) {
      const out = await image.clone().toFormat(meta.format,{quality}).toBuffer();
      if (out.length <= limit) return out;
    }
    return adminJson({error:'После обработки файл слишком большой. Уменьшите фотографию.'},413);
  } catch {
    return adminJson({error:'Загрузите исправное фото JPG, PNG или WebP без анимации, до 16 мегапикселей.'},415);
  } finally { processingPhoto = false; }
}
