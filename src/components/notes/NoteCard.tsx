import { motion } from 'motion/react';
import { Download, CheckCircle2, Loader2, Trash2, FileText, ChevronRight } from 'lucide-react';
import { NoteMetadata } from '../../lib/offline/storage';

interface NoteCardProps {
  note: NoteMetadata;
  onDownload: (id: string) => void;
  onDelete: (id: string) => void;
  onOpen: (id: string) => void;
  progress?: number;
}

export default function NoteCard({ note, onDownload, onDelete, onOpen, progress }: NoteCardProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="group relative bg-white/[0.03] border border-white/5 rounded-[2rem] p-6 hover:bg-white/[0.05] transition-all duration-500 overflow-hidden"
    >
      {/* Background Glow */}
      <div className="absolute -right-10 -top-10 w-32 h-32 bg-cyan-500/10 blur-[50px] group-hover:bg-cyan-500/20 transition-all duration-700" />
      
      <div className="flex flex-col h-full space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-500 group-hover:text-cyan-400 group-hover:border-cyan-500/30 transition-all duration-500">
            <FileText size={24} />
          </div>
          
          <div className="flex items-center gap-2">
            {note.downloadStatus === 'downloaded' ? (
              <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                <CheckCircle2 size={12} className="text-emerald-400" />
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500">Offline</span>
              </div>
            ) : note.downloadStatus === 'downloading' ? (
              <div className="flex items-center gap-1.5 px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 rounded-full">
                <Loader2 size={12} className="text-cyan-400 animate-spin" />
                <span className="text-[10px] font-black uppercase tracking-widest text-cyan-500">
                  {progress !== undefined ? `${progress}%` : 'Syncing'}
                </span>
              </div>
            ) : (
              <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full">
                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Cloud Only</span>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-cyan-500 uppercase tracking-widest px-2 py-0.5 bg-cyan-500/10 rounded-md">
              {note.chapter}
            </span>
            <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
              {note.subject}
            </span>
          </div>
          <h3 className="text-lg font-black italic text-zinc-100 leading-tight group-hover:text-cyan-400 transition-colors">
            {note.title}
          </h3>
          <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
            {note.board} • Class {note.class} • {note.fileSize}
          </p>
          
          {/* Progress Bar */}
          {note.downloadStatus === 'downloading' && progress !== undefined && (
            <div className="w-full h-1 bg-white/5 rounded-full mt-4 overflow-hidden">
               <motion.div 
                 className="h-full bg-cyan-500"
                 initial={{ width: 0 }}
                 animate={{ width: `${progress}%` }}
                 transition={{ duration: 0.3 }}
               />
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-4 border-t border-white/5">
          <button
            onClick={() => onOpen(note.id)}
            className="flex-1 py-3 bg-white/[0.07] hover:bg-white/[0.15] border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2"
          >
            {note.downloadStatus === 'downloaded' ? 'Open Offline' : 'View Online'} <ChevronRight size={14} />
          </button>
          
          {note.downloadStatus === 'downloaded' ? (
            <button
              onClick={() => onDelete(note.id)}
              className="p-3 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl text-red-400 transition-all"
              title="Delete Offline"
            >
              <Trash2 size={16} />
            </button>
          ) : (
            <button
              onClick={() => onDownload(note.id)}
              disabled={note.downloadStatus === 'downloading'}
              className="p-3 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 rounded-xl text-cyan-400 transition-all disabled:opacity-50"
              title="Download for offline"
            >
              {note.downloadStatus === 'downloading' ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
