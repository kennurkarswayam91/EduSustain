import { motion } from 'motion/react';

interface VoiceWaveAnimationProps {
  isListening: boolean;
  isSpeaking: boolean;
}

export default function VoiceWaveAnimation({ isListening, isSpeaking }: VoiceWaveAnimationProps) {
  if (!isListening && !isSpeaking) return null;

  const barCount = 12;
  const bars = Array.from({ length: barCount });

  return (
    <div className="flex items-center justify-center gap-1 h-8 px-4">
      {bars.map((_, i) => (
        <motion.div
          key={i}
          className={`w-1 rounded-full ${isSpeaking ? 'bg-emerald-400' : 'bg-cyan-400'}`}
          animate={{
            height: isListening || isSpeaking ? [8, 24, 12, 20, 8] : 8,
          }}
          transition={{
            duration: 1,
            repeat: Infinity,
            delay: i * 0.1,
            ease: "easeInOut",
          }}
          style={{
            opacity: 0.4 + (i / barCount) * 0.6
          }}
        />
      ))}
    </div>
  );
}
