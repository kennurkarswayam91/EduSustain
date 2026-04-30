import { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, X, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { noteService } from '../services/noteService';
import { Grade, Board } from '../types';

interface UploadFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export default function UploadForm({ onSuccess, onCancel }: UploadFormProps) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [grade, setGrade] = useState<Grade>('10');
  const [board, setBoard] = useState<Board>('CBSE');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const boards: Board[] = ["CBSE", "ICSE", "State Board"];
  const grades: Grade[] = ["6", "7", "8", "9", "10", "11", "12"];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a PDF file');
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      await noteService.uploadNote(file, {
        title,
        class: grade,
        board,
        subject,
        description
      });
      onSuccess();
    } catch (err) {
      setError('Failed to upload note. Please ensure you are logged in as a teacher/admin.');
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white border-4 border-vibrant-dark rounded-[2.5rem] p-8 shadow-brutal-lg max-w-2xl w-full mx-auto"
    >
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-black italic">Upload New Notes</h2>
        <button onClick={onCancel} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-black uppercase tracking-widest text-vibrant-dark/60">Note Title</label>
            <input
              required
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Chemical Bonding Master Notes"
              className="w-full bg-vibrant-bg border-2 border-vibrant-dark rounded-xl py-3 px-4 font-bold focus:outline-none focus:ring-2 ring-vibrant-purple/20"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-black uppercase tracking-widest text-vibrant-dark/60">Subject</label>
            <input
              required
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Science"
              className="w-full bg-vibrant-bg border-2 border-vibrant-dark rounded-xl py-3 px-4 font-bold focus:outline-none focus:ring-2 ring-vibrant-purple/20"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-black uppercase tracking-widest text-vibrant-dark/60">Class</label>
            <select
              value={grade}
              onChange={(e) => setGrade(e.target.value as Grade)}
              className="w-full bg-vibrant-bg border-2 border-vibrant-dark rounded-xl py-3 px-4 font-bold focus:outline-none"
            >
              {grades.map(g => <option key={g} value={g}>Class {g}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-black uppercase tracking-widest text-vibrant-dark/60">Board</label>
            <select
              value={board}
              onChange={(e) => setBoard(e.target.value as Board)}
              className="w-full bg-vibrant-bg border-2 border-vibrant-dark rounded-xl py-3 px-4 font-bold focus:outline-none"
            >
              {boards.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-black uppercase tracking-widest text-vibrant-dark/60">Description</label>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What's included in these notes?"
            className="w-full bg-vibrant-bg border-2 border-vibrant-dark rounded-xl py-3 px-4 font-bold focus:outline-none focus:ring-2 ring-vibrant-purple/20"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-black uppercase tracking-widest text-vibrant-dark/60">PDF File</label>
          <div 
            className={`border-4 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center transition-all ${
              file ? 'bg-vibrant-teal/10 border-vibrant-teal' : 'bg-vibrant-bg border-vibrant-dark/20 hover:border-vibrant-purple hover:bg-vibrant-purple/5'
            }`}
          >
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="hidden"
              id="pdf-upload"
            />
            <label htmlFor="pdf-upload" className="cursor-pointer flex flex-col items-center gap-4 text-center">
              {file ? (
                <>
                  <CheckCircle2 className="text-vibrant-teal" size={48} />
                  <div>
                    <p className="font-black text-vibrant-dark">{file.name}</p>
                    <p className="text-xs font-bold text-vibrant-dark/40">Click to change file</p>
                  </div>
                </>
              ) : (
                <>
                  <Upload className="text-vibrant-dark/20" size={48} />
                  <div>
                    <p className="font-black text-vibrant-dark italic">Click to select PDF or drag & drop</p>
                    <p className="text-xs font-bold text-vibrant-dark/40 uppercase tracking-widest">Max size 10MB</p>
                  </div>
                </>
              )}
            </label>
          </div>
        </div>

        {error && (
          <div className="bg-vibrant-red/10 border-2 border-vibrant-red p-4 rounded-xl flex items-center gap-3 text-vibrant-red font-bold">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        <div className="flex gap-4 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-4 border-4 border-vibrant-dark rounded-2xl font-black uppercase tracking-widest hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isUploading}
            className="flex-1 py-4 bg-vibrant-purple text-white border-4 border-vibrant-dark rounded-2xl font-black uppercase tracking-widest shadow-brutal hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_#1A1A1A] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isUploading ? (
              <><Loader2 className="animate-spin" size={24} /> Uploading...</>
            ) : (
              'Publish Notes'
            )}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
