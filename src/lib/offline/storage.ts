import { openDB, IDBPDatabase } from 'idb';

const DB_NAME = 'offline-notes-v2';
const NOTES_STORE = 'notes-metadata';
const BLOB_STORE = 'pdf-blobs';
const VERSION = 1;

export interface NoteMetadata {
  id: string;
  title: string;
  subject: string;
  chapter: string;
  class: string;
  board: string;
  url: string;
  fileSize?: string;
  thumbnail?: string;
  downloadStatus: 'not_downloaded' | 'downloading' | 'downloaded';
  isFavorite?: boolean;
  lastOpened?: number;
}

export class OfflineStorage {
  private db: Promise<IDBPDatabase> | null = null;

  private async getDB() {
    if (!this.db) {
      this.db = openDB(DB_NAME, VERSION, {
        upgrade(db) {
          if (!db.objectStoreNames.contains(NOTES_STORE)) {
            db.createObjectStore(NOTES_STORE, { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains(BLOB_STORE)) {
            db.createObjectStore(BLOB_STORE, { keyPath: 'id' });
          }
        },
      });
    }
    return this.db;
  }

  async saveNoteMetadata(note: NoteMetadata): Promise<void> {
    const db = await this.getDB();
    await db.put(NOTES_STORE, note);
  }

  async getNoteMetadata(id: string): Promise<NoteMetadata | undefined> {
    const db = await this.getDB();
    return db.get(NOTES_STORE, id);
  }

  async getAllNotes(): Promise<NoteMetadata[]> {
    const db = await this.getDB();
    return db.getAll(NOTES_STORE);
  }

  async savePDFBlob(id: string, blob: Blob): Promise<void> {
    const db = await this.getDB();
    await db.put(BLOB_STORE, { id, blob, updatedAt: Date.now() });
  }

  async getPDFBlob(id: string): Promise<Blob | null> {
    const db = await this.getDB();
    const result = await db.get(BLOB_STORE, id);
    return result ? result.blob : null;
  }

  async deleteNote(id: string): Promise<void> {
    const db = await this.getDB();
    await db.delete(NOTES_STORE, id);
    await db.delete(BLOB_STORE, id);
  }

  async getRecentNotes(limit: number = 5): Promise<NoteMetadata[]> {
    const notes = await this.getAllNotes();
    return notes
      .filter(n => n.lastOpened)
      .sort((a, b) => (b.lastOpened || 0) - (a.lastOpened || 0))
      .slice(0, limit);
  }

  async getFavoriteNotes(): Promise<NoteMetadata[]> {
    const notes = await this.getAllNotes();
    return notes.filter(n => n.isFavorite);
  }

  async toggleFavorite(id: string): Promise<void> {
    const note = await this.getNoteMetadata(id);
    if (note) {
      note.isFavorite = !note.isFavorite;
      await this.saveNoteMetadata(note);
    }
  }

  async markAsOpened(id: string): Promise<void> {
    const note = await this.getNoteMetadata(id);
    if (note) {
      note.lastOpened = Date.now();
      await this.saveNoteMetadata(note);
    }
  }
}

export const offlineStorage = new OfflineStorage();
