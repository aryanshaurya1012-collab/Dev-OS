function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

export async function compressImageFile(
  file,
  { maxWidth = 800, quality = 0.78 } = {}
) {
  if (!file || !file.type?.startsWith('image/')) {
    throw new Error('Please choose a valid image file.');
  }

  let source = null;
  let width = 0;
  let height = 0;
  let isBitmap = false;

  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      source = bitmap;
      width = bitmap.width;
      height = bitmap.height;
      isBitmap = true;
    } catch {
      // Fall back to FileReader + Image element
    }
  }

  if (!source) {
    const img = await loadImageElement(file);
    source = img;
    width = img.naturalWidth || img.width;
    height = img.naturalHeight || img.height;
  }

  if (!width || !height) {
    if (isBitmap) source.close?.();
    throw new Error('Could not determine image dimensions.');
  }

  const scale = Math.min(1, maxWidth / width);
  const targetWidth = Math.max(1, Math.round(width * scale));
  const targetHeight = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    if (isBitmap) source.close?.();
    throw new Error('Canvas 2D context is unavailable.');
  }

  ctx.drawImage(source, 0, 0, targetWidth, targetHeight);
  if (isBitmap) source.close?.();

  const webpDataUrl = canvas.toDataURL('image/webp', quality);
  if (webpDataUrl.startsWith('data:image/webp')) {
    return webpDataUrl;
  }

  return canvas.toDataURL('image/jpeg', quality);
}
