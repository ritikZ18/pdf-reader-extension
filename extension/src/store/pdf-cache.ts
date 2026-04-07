import { CachedPDF, PDFMetadata } from "@/types";

const DB_NAME = "zero-pdf-extension";
const DB_VERSION = 1;
const STORE_NAME = "documents";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function withStore<T>(mode: IDBTransactionMode, callback: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, mode);
    const request = callback(tx.objectStore(STORE_NAME));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    tx.oncomplete = () => db.close();
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function savePDF(file: File): Promise<PDFMetadata> {
  const buffer = await file.arrayBuffer();
  const id = `${Date.now()}-${crypto.randomUUID()}`;
  const metadata: PDFMetadata = {
    id,
    fileName: file.name,
    timestamp: Date.now(),
    size: file.size
  };
  await withStore("readwrite", (store) => store.put({ ...metadata, buffer }));
  return metadata;
}

export async function getPDF(id: string): Promise<CachedPDF | undefined> {
  return withStore<CachedPDF | undefined>("readonly", (store) => store.get(id));
}

export async function deletePDF(id: string): Promise<void> {
  await withStore("readwrite", (store) => store.delete(id));
}
