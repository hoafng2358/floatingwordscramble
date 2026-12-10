// IndexedDB storage for binary font files (.woff2, .woff, .ttf, .otf)
const DB_NAME = 'FloatingWordScrambleFontsDB';
const DB_VERSION = 1;
const STORE_NAME = 'fonts';

const registeredFaces = new Map();

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function getAllCustomFonts() {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('IndexedDB getAllCustomFonts error:', err);
    return [];
  }
}

export async function saveCustomFont(fontRecord) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(fontRecord);
    req.onsuccess = () => resolve(fontRecord);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteCustomFont(id) {
  const db = await openDB();
  if (registeredFaces.has(id)) {
    try {
      document.fonts.delete(registeredFaces.get(id));
    } catch (_) {}
    registeredFaces.delete(id);
  }
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function registerFontFaceFromRecord(record) {
  if (!record || !record.buffer) return null;
  const familyName = `FWS_Custom_${record.id}`;
  if (registeredFaces.has(record.id)) {
    return familyName;
  }
  try {
    const fontFace = new FontFace(familyName, record.buffer);
    const loadedFace = await fontFace.load();
    document.fonts.add(loadedFace);
    registeredFaces.set(record.id, loadedFace);
    return familyName;
  } catch (err) {
    console.error('FontFace load failed:', err);
    throw new Error('Invalid or corrupted font file.');
  }
}

export async function validateAndStoreFontFile(file, displayName) {
  const validExt = ['woff2', 'woff', 'ttf', 'otf'];
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (!ext || !validExt.includes(ext)) {
    throw new Error('Unsupported format. Please upload .woff2, .woff, .ttf, or .otf');
  }
  const buffer = await file.arrayBuffer();
  const id = `font_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const cleanName = (displayName || file.name.replace(/\.[^/.]+$/, '')).trim();
  const record = {
    id,
    name: cleanName || 'Custom Font',
    fileName: file.name,
    ext,
    buffer,
    createdAt: Date.now()
  };

  // Validate by loading via FontFace API before saving
  const familyName = await registerFontFaceFromRecord(record);
  await saveCustomFont(record);
  return { record, familyName };
}

export function applyGlobalFont(familyName) {
  const root = document.documentElement;
  if (!familyName || familyName === 'default') {
    root.style.setProperty('--font-title', "'Gratelos Display', 'Fredoka', cursive, sans-serif");
    root.style.setProperty('--font-body', "'DFVN Boris', 'Quicksand', sans-serif");
  } else {
    const stack = `'${familyName}', 'DFVN Boris', 'Quicksand', sans-serif`;
    root.style.setProperty('--font-title', stack);
    root.style.setProperty('--font-body', stack);
  }
}
