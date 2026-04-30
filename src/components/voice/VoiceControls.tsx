import { Mic, MicOff, Volume2, VolumeX, Square, Play } from 'lucide-react';
import { motion } from 'motion/react';

interface VoiceControlsProps {
  isListening: boolean;
  isSpeaking: boolean;
  onToggleListening: () => void;
  onToggleSpeaking: () => void;
  canSpeak: boolean;
}

export default function VoiceControls({ 
  isListening, 
  isSpeaking, 
  onToggleListening, 
  onToggleSpeaking,
  canSpeak
}: VoiceControlsProps) {
  return (
    <div className="flex items-center gap-3">
      {/* Mic Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onToggleListening}
        className={`p-3 rounded-2xl border-2 transition-all flex items-center gap-2 group ${
          isListening 
            ? 'bg-red-500/20 border-red-500 text-red-500 shadow-[0_0_20px_rgba(239,68,68,0.3)]' 
            : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400 hover:border-cyan-400'
        }`}
      >
        {isListening ? (
          <>
            <MicOff size={18} className="animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest">Stop Listening</span>
          </>
        ) : (
          <>
            <Mic size={18} className="group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-black uppercase tracking-widest hidden md:inline">Voice Input</span>
          </>
        )}
      </motion.button>

      {/* Speaker Button */}
      {canSpeak && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onToggleSpeaking}
          className={`p-3 rounded-2xl border-2 transition-all flex items-center gap-2 group ${
            isSpeaking 
              ? 'bg-emerald-500/20 border-emerald-500 text-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)]' 
              : 'bg-white/5 border-white/10 text-white/40 hover:border-emerald-500/50 hover:text-emerald-400'
          }`}
        >
          {isSpeaking ? (
            <>
              <VolumeX size={18} />
              <span className="text-[10px] font-black uppercase tracking-widest">Stop Audio</span>
            </>
          ) : (
            <>
              <Volume2 size={18} className="group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-black uppercase tracking-widest hidden md:inline">Read Aloud</span>
            </>
          )}
        </motion.button>
      )}
    </div>
  );
}
