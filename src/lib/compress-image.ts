/**
 * Redimensiona e comprime uma foto no navegador antes do upload, evitando
 * timeouts/limite de tamanho da Server Action. Retorna um data URL JPEG.
 */
export async function compressImageToDataUrl(
  file: File,
  { maxDimension = 1280, quality = 0.72 }: { maxDimension?: number; quality?: number } = {}
): Promise<string> {
  const bitmap = await loadImage(file);

  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Não foi possível processar a imagem neste navegador');
  ctx.drawImage(bitmap, 0, 0, width, height);

  return canvas.toDataURL('image/jpeg', quality);
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Não foi possível carregar a imagem selecionada'));
    };
    img.src = url;
  });
}
