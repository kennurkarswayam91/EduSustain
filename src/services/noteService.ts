import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  Timestamp,
  deleteDoc,
  doc
} from 'firebase/firestore';
import { 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject 
} from 'firebase/storage';
import { db, auth, storage } from '../lib/firebase';
import { Note } from '../types';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const noteService = {
  async uploadNote(
    file: File, 
    metadata: { 
      title: string, 
      class: string, 
      board: string, 
      subject: string, 
      description: string 
    }
  ) {
    const path = 'notes';
    try {
      if (!auth.currentUser) throw new Error('Unauthorized');

      // 1. Upload file to Storage
      const storageRef = ref(storage, `notes/${Date.now()}_${file.name}`);
      await uploadBytes(storageRef, file);
      const fileUrl = await getDownloadURL(storageRef);

      // 2. Save metadata to Firestore
      const noteData = {
        ...metadata,
        fileUrl,
        fileName: file.name,
        storagePath: storageRef.fullPath,
        uploadDate: Timestamp.now(),
        uploadedBy: auth.currentUser.uid,
      };

      const docRef = await addDoc(collection(db, path), noteData);
      return { id: docRef.id, ...noteData };
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async clearSystemNotes() {
    const path = 'notes';
    try {
      const q = query(collection(db, path), where('uploadedBy', '==', 'system_seed'));
      const querySnapshot = await getDocs(q);
      const deletePromises = querySnapshot.docs.map((doc) => deleteDoc(doc.ref));
      await Promise.all(deletePromises);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  async seedNotes() {
    const subjectsToSeed = [
      { name: "Science", classRange: ["6", "7", "8", "9", "10"], bookCodes: { "6": "fesc1", "7": "gesc1", "8": "hesc1", "9": "iesc1", "10": "jesc1" }, maxCh: 12 },
      { name: "Mathematics", classRange: ["6", "7", "8", "9", "10"], bookCodes: { "6": "femh1", "7": "gemh1", "8": "hemh1", "9": "iemh1", "10": "jemh1" }, maxCh: 12 },
      { name: "Physics", classRange: ["11", "12"], bookCodes: { "11": "keph1", "12": "leph1" }, maxCh: 10 },
      { name: "Chemistry", classRange: ["11", "12"], bookCodes: { "11": "kech1", "12": "lech1" }, maxCh: 10 },
      { name: "Biology", classRange: ["11", "12"], bookCodes: { "11": "kebo1", "12": "lebo1" }, maxCh: 10 },
      { name: "History", classRange: ["6", "7", "8", "9", "10"], bookCodes: { "6": "fess1", "7": "gess1", "8": "hess1", "9": "iess1", "10": "jess1" }, maxCh: 5 },
      { name: "Geography", classRange: ["6", "7", "8", "9", "10"], bookCodes: { "6": "fess2", "7": "gess2", "8": "hess2", "9": "iess2", "10": "jess2" }, maxCh: 7 },
      { name: "Civics", classRange: ["6", "7", "8", "9", "10"], bookCodes: { "6": "fess3", "7": "gess3", "8": "hess3", "9": "iess3", "10": "jess3" }, maxCh: 6 },
      { name: "English", classRange: ["6", "7", "8", "9", "10"], bookCodes: { "6": "fess1", "7": "geep1", "8": "heih1", "9": "iebe1", "10": "jeff1" }, maxCh: 8 },
      { name: "Hindi", classRange: ["6", "7", "8", "9", "10"], bookCodes: { "6": "fhd11", "7": "ghd11", "8": "hhd11", "9": "ihks1", "10": "jhks1" }, maxCh: 8 }
    ];

    const path = 'notes';
    try {
      await this.clearSystemNotes();

      const boards = ["CBSE", "ICSE", "State Board"];
      const samples: any[] = [];
      
      boards.forEach(board => {
        subjectsToSeed.forEach((sub: any) => {
          sub.classRange.forEach((grade: string) => {
            const bookCode = sub.bookCodes[grade];
            if (!bookCode) return;
            
            // Limit seeding for non-CBSE to keep it light
            const max = board === "CBSE" ? sub.maxCh : 3;
            
            for (let i = 1; i <= max; i++) {
              const title = `${sub.name} - Chapter ${i} (Class ${grade}) [${board}]`;
              const chNum = i.toString().padStart(2, '0');
              const displaySubject = sub.name; 

              let fileUrl = `https://ncert.nic.in/textbook/pdf/${bookCode}${chNum}.pdf`;
              if (board === "ICSE") {
                fileUrl = `https://cisce.org/wp-content/uploads/2022/12/10-Specimen-Question-Paper-${displaySubject.replace(' ', '-')}.pdf`;
              } else if (board === "State Board") {
                fileUrl = `https://scert.maharashtra.gov.in/pdf/textbook/10/${displaySubject.toLowerCase()}.pdf`;
              }

              samples.push({
                title,
                class: grade,
                board,
                subject: displaySubject,
                description: `Comprehensive chapter-wise study notes for ${sub.name} Class ${grade} (${board}). Includes important definitions, solved examples, and practice exercises.`,
                fileUrl,
                fileName: `${sub.name.toLowerCase()}_${grade}_ch${i}_${board.toLowerCase()}.pdf`
              });
            }
          });
        });
      });

      if (samples.length === 0) return [];

      const results = [];
      const batchSize = 10; // Batch to avoid hitting request limits too hard
      for (let i = 0; i < samples.length; i += batchSize) {
        const batch = samples.slice(i, i + batchSize);
        await Promise.all(batch.map(async (sample) => {
          const noteData = {
            ...sample,
            uploadDate: Timestamp.now(),
            uploadedBy: 'system_seed'
          };
          const docRef = await addDoc(collection(db, path), noteData);
          results.push({ id: docRef.id, ...noteData });
        }));
      }
      return results;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async getNotes(filters?: { class?: string, board?: string, subject?: string }) {
    const path = 'notes';
    try {
      console.log('Fetching notes with filters:', filters);
      
      const q = query(collection(db, path));
      const querySnapshot = await getDocs(q);
      
      let notes = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Note[];

      console.log(`Retrieved ${notes.length} total notes from Firestore`);

      if (filters?.class && filters.class !== "") {
        const targetClass = filters.class.toString();
        notes = notes.filter(n => n.class && n.class.toString() === targetClass);
      }
      if (filters?.board && filters.board !== "") {
        const targetBoard = filters.board.trim();
        notes = notes.filter(n => n.board && n.board.trim() === targetBoard);
      }
      if (filters?.subject && filters.subject !== "") {
        const targetSub = filters.subject.toLowerCase().trim();
        notes = notes.filter(n => {
          if (!n.subject) return false;
          const noteSub = n.subject.toLowerCase().trim();
          // If user selects "Social Science", show all sub-subjects
          if (targetSub === 'social science' || targetSub === 'social studies') {
            return ['social science', 'history', 'geography', 'civics', 'economics', 'social studies', 'political science'].includes(noteSub);
          }
          // Also handle reverse (if note is "Social Science" but user picks "History")
          if (noteSub === 'social science' || noteSub === 'social studies') {
            return ['social science', 'history', 'geography', 'civics', 'economics', 'social studies', 'political science'].includes(targetSub);
          }
          // Default specific match
          return noteSub === targetSub || noteSub.includes(targetSub) || targetSub.includes(noteSub);
        });
      }

      console.log(`Returning ${notes.length} filtered notes`);
      return notes;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },

  async deleteNote(note: Note) {
    const path = `notes/${note.id}`;
    try {
      // 1. Delete from Storage if storagePath exists
      if (note.storagePath) {
        const storageRef = ref(storage, note.storagePath);
        await deleteObject(storageRef);
      }

      // 2. Delete from Firestore
      await deleteDoc(doc(db, 'notes', note.id!));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }
};
