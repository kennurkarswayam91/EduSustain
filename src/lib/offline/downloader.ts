import { NoteMetadata, offlineStorage } from './storage';

async function performDownload(note: NoteMetadata, onProgress?: (p: number) => void): Promise<boolean> {
  // 1. Update metadata status to downloading (already happens in downloadNote)
  
  // 2. Fetch using proxy
  const proxyUrl = `/api/proxy-pdf?url=${encodeURIComponent(note.url)}`;
  const response = await fetch(proxyUrl);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const detailedError = errorData.error || errorData.details || `Failed to fetch (Status: ${response.status})`;
    
    if (detailedError.includes('Cloudflare') || detailedError.includes('bot') || response.status === 403) {
       throw new Error('Access Blocked: This educational portal requires browser verification. Try opening it manually first.');
    }
    throw new Error(detailedError);
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType && !contentType.includes('application/pdf')) {
    console.warn('[Downloader] Unexpected content type:', contentType);
  }

  const contentLength = response.headers.get('content-length');
  const total = contentLength ? parseInt(contentLength, 10) : 0;
  
  if (!response.body) throw new Error('Response body is unavailable');

  const reader = response.body.getReader();
  let receivedLength = 0;
  const chunks = [];
  
  while(true) {
    const { done, value } = await reader.read();
    if (done) break;
    
    chunks.push(value);
    receivedLength += value.length;
    
    if (total > 0 && onProgress) {
      onProgress(Math.round((receivedLength / total) * 100));
    }
  }

  const blob = new Blob(chunks, { type: 'application/pdf' });

  // 3. Binary Integrity Check
  if (blob.size < 500) {
    throw new Error('The downloaded file is too small to be a valid study note.');
  }

  const scanBuffer = await blob.slice(0, 4096).arrayBuffer();
  const bytes = new Uint8Array(scanBuffer);
  let isPDF = false;
  
  // NCERT might have junk chars at start, search for %PDF-
  for (let i = 0; i < bytes.length - 5; i++) {
      if (bytes[i] === 0x25 && bytes[i+1] === 0x50 && bytes[i+2] === 0x44 && bytes[i+3] === 0x46 && bytes[i+4] === 0x2d) {
        isPDF = true;
        break;
      }
  }

  if (!isPDF) {
    const text = new TextDecoder().decode(bytes.slice(0, 1000));
    if (text.toLowerCase().includes('<html')) {
      throw new Error('The source portal returned a webpage (likely a block or login page) instead of the PDF.');
    }
    throw new Error('Invalid file structure: The document is not a valid PDF.');
  }

  // 4. Save to IndexedDB
  await offlineStorage.savePDFBlob(note.id, blob);
  
  // 5. Update metadata status
  const downloadedNote = { ...note, downloadStatus: 'downloaded' } as NoteMetadata;
  await offlineStorage.saveNoteMetadata(downloadedNote);

  return true;
}

export async function downloadNote(note: NoteMetadata, onProgress?: (p: number) => void): Promise<boolean> {
  const maxAttempts = 2;
  let lastError = '';
  
  // Initial status update
  await offlineStorage.saveNoteMetadata({ ...note, downloadStatus: 'downloading' } as NoteMetadata);

  for (let i = 0; i < maxAttempts; i++) {
    try {
      return await performDownload(note, onProgress);
    } catch (error: any) {
      lastError = error.message;
      console.warn(`[Downloader] Attempt ${i + 1} failed for ${note.id}:`, lastError);
      
      if (lastError.includes('ECONNRESET') || lastError.includes('fetch failed')) {
        await new Promise(r => setTimeout(r, 1500)); // Wait before retry
        continue;
      }
      break; // Immediate fail for structural errors
    }
  }

  // Final fail state
  console.error('[Downloader] Fatal Error:', lastError);
  await offlineStorage.saveNoteMetadata({ ...note, downloadStatus: 'not_downloaded' } as NoteMetadata);
  throw new Error(lastError);
}

export async function isNoteDownloaded(id: string): Promise<boolean> {
  const note = await offlineStorage.getNoteMetadata(id);
  return note?.downloadStatus === 'downloaded';
}
