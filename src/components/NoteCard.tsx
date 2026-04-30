import { motion } from 'framer-motion';
import { FileText, Download, Eye, Calendar, User, Trash2, BookOpen } from 'lucide-react';
import { Note, Chapter } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface NoteCardProps {
  note: Note;
  onDelete?: (note: Note) => void;
}

export default function NoteCard({ note, onDelete }: NoteCardProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isOwner = user?.uid === note.uploadedBy || user?.role === 'admin';

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.href = note.fileUrl;
    link.download = note.fileName;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleInternalView = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Wrap note as a chapter to view in ContentDetail
    const dynamicChapter: Partial<Chapter> = {
      id: note.id,
      title: note.title,
      subject: note.subject,
      grade: note.class,
      board: note.board,
      explanation: note.description,
      fileUrl: note.fileUrl,
      summary: note.description,
      isNote: true,
    };
    navigate(`/content/${note.id}`, { state: { dynamicChapter } });
  };

  const uploadDateFormatted = note.uploadDate?.toDate 
    ? note.uploadDate.toDate().toLocaleDateString() 
    : new Date(note.uploadDate).toLocaleDateString();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="brutal-card p-6 flex flex-col h-full bg-white group"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-vibrant-teal/10 border-2 border-vibrant-dark rounded-xl group-hover:bg-vibrant-teal/20 transition-colors">
          <FileText className="text-vibrant-purple" size={24} />
        </div>
        <div className="flex gap-2">
          <span className="px-2 py-1 bg-vibrant-yellow border-2 border-vibrant-dark rounded-lg text-[10px] font-black shadow-[2px_2px_0px_0px_#1A1A1A]">
            Class {note.class}
          </span>
          <span className="px-2 py-1 bg-vibrant-pink border-2 border-vibrant-dark rounded-lg text-[10px] font-black shadow-[2px_2px_0px_0px_#1A1A1A]">
            {note.board}
          </span>
        </div>
      </div>

      <h3 className="text-xl font-black text-vibrant-dark mb-2 line-clamp-2">{note.title}</h3>
      <p className="text-sm font-bold text-vibrant-dark/60 mb-4 line-clamp-3">{note.description}</p>
      
      <div className="mt-auto pt-4 border-t-2 border-vibrant-dark/10 border-dashed space-y-3">
        <div className="flex items-center gap-4 text-[10px] font-black text-vibrant-dark/40 uppercase tracking-widest">
          <div className="flex items-center gap-1">
            <Calendar size={12} />
            {uploadDateFormatted}
          </div>
          <div className="flex items-center gap-1">
            <User size={12} />
            ID: {note.uploadedBy.slice(0, 5)}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleInternalView}
            className="flex-1 flex items-center justify-center gap-2 py-2 bg-vibrant-bg border-2 border-vibrant-dark rounded-xl text-xs font-black hover:bg-gray-100 transition-colors shadow-[3px_3px_0px_0px_#1A1A1A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            <Eye size={16} /> View PDF
          </button>
          <button
            onClick={handleDownload}
            className="flex-1 flex items-center justify-center gap-2 py-2 bg-vibrant-teal text-white border-2 border-vibrant-dark rounded-xl text-xs font-black shadow-[3px_3px_0px_0px_#1A1A1A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none hover:brightness-105"
          >
            <Download size={16} /> Download
          </button>
          {isOwner && onDelete && (
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(note); }}
              className="p-2 bg-vibrant-red text-white border-2 border-vibrant-dark rounded-xl shadow-[3px_3px_0px_0px_#1A1A1A] hover:bg-red-600 transition-colors active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
