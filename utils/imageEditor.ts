export interface ImageEditOptions {
  brightness: number; // 50..150 (100 = normal)
  contrast: number; // 50..150 (100 = normal)
  maxWidth: number;
  quality: number; // 0.3..1.0
  aspectRatio?: 'original' | '1:1' | '4:3' | '16:9';
  cropOffsetX?: number; // -0.5..0.5
  cropOffsetY?: number; // -0.5..0.5
}

export async function processImageBlob(
  sourceBlob: Blob,
  options: ImageEditOptions
): Promise<{ blob: Blob; width: number; height: number }> {
  const imageUrl = URL.createObjectURL(sourceBlob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Não foi possível carregar a imagem para edição.'));
      el.src = imageUrl;
    });

    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;

    if (options.aspectRatio && options.aspectRatio !== 'original') {
      const [rw, rh] = options.aspectRatio.split(':').map(Number);
      const targetRatio = rw / rh;
      const currentRatio = sw / sh;
      if (currentRatio > targetRatio) {
        sw = Math.round(sh * targetRatio);
        const maxOffset = img.naturalWidth - sw;
        const normX = 0.5 + (options.cropOffsetX ?? 0);
        sx = Math.max(0, Math.min(maxOffset, Math.round(maxOffset * normX)));
      } else {
        sh = Math.round(sw / targetRatio);
        const maxOffset = img.naturalHeight - sh;
        const normY = 0.5 + (options.cropOffsetY ?? 0);
        sy = Math.max(0, Math.min(maxOffset, Math.round(maxOffset * normY)));
      }
    }

    const scale = options.maxWidth > 0 && sw > options.maxWidth ? options.maxWidth / sw : 1;
    const dw = Math.max(1, Math.round(sw * scale));
    const dh = Math.max(1, Math.round(sh * scale));

    const canvas = document.createElement('canvas');
    canvas.width = dw;
    canvas.height = dh;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Contexto gráfico indisponível no navegador.');
    }

    ctx.filter = `brightness(${options.brightness}%) contrast(${options.contrast}%)`;
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);

    const outputType = sourceBlob.type === 'image/png' ? 'image/png' : 'image/jpeg';
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error('Falha ao comprimir imagem.'));
        },
        outputType,
        options.quality
      );
    });

    return { blob, width: dw, height: dh };
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}
