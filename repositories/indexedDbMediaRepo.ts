import { IMediaRepository } from './interfaces';

const DB_NAME = 'rda_media_db_v1';
const STORE_NAME = 'media_binaries';
const DB_VERSION = 1;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB indisponível neste navegador.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Erro ao abrir IndexedDB.'));
  });
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Falha ao converter arquivo para backup.'));
    reader.readAsDataURL(blob);
  });
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

export class IndexedDBMediaRepo implements IMediaRepository {
  async saveBinary(id: string, blob: Blob): Promise<void> {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(blob, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Erro ao gravar mídia no IndexedDB.'));
    });
  }

  async getBinary(id: string): Promise<Blob | null> {
    try {
      const db = await openDb();
      return await new Promise<Blob | null>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(id);
        req.onsuccess = () => resolve((req.result as Blob) || null);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return null;
    }
  }

  async deleteBinary(id: string): Promise<void> {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async listBinaryKeys(): Promise<string[]> {
    const db = await openDb();
    return await new Promise<string[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAllKeys();
      req.onsuccess = () => resolve((req.result as string[]) || []);
      req.onerror = () => reject(req.error);
    });
  }

  async estimateUsageBytes(): Promise<number> {
    try {
      const db = await openDb();
      const blobs = await new Promise<Blob[]>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).getAll();
        req.onsuccess = () => resolve((req.result as Blob[]) || []);
        req.onerror = () => reject(req.error);
      });
      return blobs.reduce((acc, b) => acc + (b?.size || 0), 0);
    } catch {
      return 0;
    }
  }

  async exportAllBinaries(): Promise<Record<string, { mimeType: string; base64: string }>> {
    const keys = await this.listBinaryKeys();
    const out: Record<string, { mimeType: string; base64: string }> = {};
    for (const key of keys) {
      const blob = await this.getBinary(key);
      if (blob) {
        out[key] = {
          mimeType: blob.type || 'application/octet-stream',
          base64: await blobToBase64(blob),
        };
      }
    }
    return out;
  }

  async importAllBinaries(
    records: Record<string, { mimeType: string; base64: string }>
  ): Promise<void> {
    for (const [id, entry] of Object.entries(records)) {
      if (entry?.base64 && entry?.mimeType) {
        const blob = base64ToBlob(entry.base64, entry.mimeType);
        await this.saveBinary(id, blob);
      }
    }
  }

  async clearAllBinaries(): Promise<void> {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
}

export const indexedDbMediaRepo = new IndexedDBMediaRepo();
