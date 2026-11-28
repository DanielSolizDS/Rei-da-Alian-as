import { useEffect, useState } from 'react';
import { repositories } from '../repositories';

export function useMediaUrl(url?: string | null, mediaId?: string | null): string {
  const [resolvedUrl, setResolvedUrl] = useState<string>(url || '');

  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;

    if (mediaId) {
      repositories.mediaBinary.getBinary(mediaId).then((blob) => {
        if (cancelled) return;
        if (blob) {
          objectUrl = URL.createObjectURL(blob);
          setResolvedUrl(objectUrl);
        } else {
          setResolvedUrl(url || '');
        }
      });
    } else {
      setResolvedUrl(url || '');
    }

    return () => {
      cancelled = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [url, mediaId]);

  return resolvedUrl;
}
