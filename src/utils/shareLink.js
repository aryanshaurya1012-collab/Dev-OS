function toBase64Url(bytes) {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str) {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function compressBytes(bytes) {
  const stream = new Blob([bytes])
    .stream()
    .pipeThrough(new CompressionStream('deflate-raw'));
  const buffer = await new Response(stream).arrayBuffer();
  return new Uint8Array(buffer);
}

async function decompressBytes(bytes) {
  const stream = new Blob([bytes])
    .stream()
    .pipeThrough(new DecompressionStream('deflate-raw'));
  const buffer = await new Response(stream).arrayBuffer();
  return new Uint8Array(buffer);
}

export async function encodePortfolioShare(portfolioData) {
  let strippedImagesCount = 0;
  const cloned = structuredClone(portfolioData || {});

  if (typeof cloned.avatar === 'string' && cloned.avatar.startsWith('data:image/')) {
    cloned.avatar = '';
    strippedImagesCount += 1;
  }

  if (Array.isArray(cloned.projects)) {
    cloned.projects = cloned.projects.map((proj) => {
      if (
        proj &&
        typeof proj.coverImage === 'string' &&
        proj.coverImage.startsWith('data:image/')
      ) {
        strippedImagesCount += 1;
        return { ...proj, coverImage: '' };
      }
      return proj;
    });
  }

  const json = JSON.stringify(cloned);
  const utf8Bytes = new TextEncoder().encode(json);

  let encoded;
  if (typeof CompressionStream !== 'undefined') {
    try {
      const compressed = await compressBytes(utf8Bytes);
      encoded = `z.${toBase64Url(compressed)}`;
    } catch {
      encoded = `p.${toBase64Url(utf8Bytes)}`;
    }
  } else {
    encoded = `p.${toBase64Url(utf8Bytes)}`;
  }

  const base =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : '';

  return {
    url: `${base}#share=${encoded}`,
    strippedImagesCount,
  };
}

export async function decodePortfolioShare(hashString) {
  try {
    if (typeof hashString !== 'string' || !hashString.includes('share=')) {
      return null;
    }

    const params = new URLSearchParams(hashString.replace(/^#/, ''));
    const rawShare = params.get('share');
    if (!rawShare) return null;

    if (rawShare.startsWith('z.')) {
      if (typeof DecompressionStream === 'undefined') return null;
      const bytes = fromBase64Url(rawShare.slice(2));
      const decompressed = await decompressBytes(bytes);
      return JSON.parse(new TextDecoder().decode(decompressed));
    }

    if (rawShare.startsWith('p.')) {
      const bytes = fromBase64Url(rawShare.slice(2));
      return JSON.parse(new TextDecoder().decode(bytes));
    }

    // Legacy / unprefixed fallback
    const bytes = fromBase64Url(rawShare);
    try {
      if (typeof DecompressionStream !== 'undefined') {
        const decompressed = await decompressBytes(bytes);
        return JSON.parse(new TextDecoder().decode(decompressed));
      }
    } catch {
      // Fall through to plain UTF-8 decode
    }
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}
