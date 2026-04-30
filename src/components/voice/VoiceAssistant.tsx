import { useState, useEffect, useRef } from 'react';
import { SpeechRecognitionHandler } from '../../lib/SpeechRecognitionHandler';
import { TextToSpeechHandler } from '../../lib/TextToSpeechHandler';
import VoiceControls from './VoiceControls';
import VoiceWaveAnimation from './VoiceWaveAnimation';
import { motion, AnimatePresence } from 'motion/react';

interface VoiceAssistantProps {
  onTranscript: (transcript: string) => void;
  lastResponse?: string;
  language?: string;
  onAutoSubmit?: () => void;
}

export default function VoiceAssistant({ 
  onTranscript, 
  lastResponse, 
  language = 'en-US',
  onAutoSubmit 
}: VoiceAssistantProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcriptPreview, setTranscriptPreview] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  const recognitionRef = useRef<SpeechRecognitionHandler | null>(null);
  const ttsRef = useRef<TextToSpeechHandler | null>(null);
  const lastTranscriptRef = useRef('');

  useEffect(() => {
    recognitionRef.current = new SpeechRecognitionHandler(language);
    ttsRef.current = new TextToSpeechHandler();
    ttsRef.current.setLanguage(language);

    return () => {
      recognitionRef.current?.stop();
      ttsRef.current?.stop();
    };
  }, [language]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      if (isSpeaking) {
        ttsRef.current?.stop();
        setIsSpeaking(false);
      }
      
      setError(null);
      setTranscriptPreview('');
      lastTranscriptRef.current = '';
      recognitionRef.current?.start(
        (t) => {
          lastTranscriptRef.current = t;
          setTranscriptPreview(t);
          onTranscript(t);
        },
        (status) => {
          const listening = status === 'listening';
          setIsListening(listening);
          // If it was listening and now it's idle, trigger submit
          if (!listening && lastTranscriptRef.current.trim()) {
            onAutoSubmit?.();
          }
        },
        (err) => {
          if (err === 'not-allowed') {
            setError('Microphone access denied. Please enable it in your browser settings.');
          } else if (err === 'network') {
            setError('Connection lost. Please check your internet and try again.');
          } else if (err === 'no-speech') {
            // Quietly reset on no speech
            setIsListening(false);
            return;
          } else {
            setError(`Speech Error: ${err}`);
          }
          setIsListening(false);
          setTranscriptPreview('');
          setTimeout(() => setError(null), 4000);
        }
      );
    }
  };

  const toggleSpeaking = () => {
    if (isSpeaking) {
      ttsRef.current?.stop();
      setIsSpeaking(false);
    } else if (lastResponse) {
      setIsSpeaking(true);
      ttsRef.current?.speak(lastResponse, () => {
        setIsSpeaking(false);
      });
    }
  };

  return (
    <div className="w-full">
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="mb-4 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-500 text-xs font-bold"
          >
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-4 p-3 bg-white/5 border border-white/10 rounded-[2rem] backdrop-blur-xl">
        <div className="flex items-center gap-3 flex-1 px-4">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all flex-shrink-0 ${
            isListening ? 'bg-red-500' : isSpeaking ? 'bg-emerald-500' : 'bg-cyan-500/20 border border-cyan-500/30'
          }`}>
             <div className={`w-2 h-2 rounded-full bg-white ${isListening ? 'animate-ping' : ''}`} />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">
                {isListening ? 'LISTENING' : isSpeaking ? 'SPEAKING' : 'VOICE_READY'}
              </h3>
              <VoiceWaveAnimation isListening={isListening} isSpeaking={isSpeaking} />
            </div>
            
            <div className="truncate">
              {isListening && transcriptPreview ? (
                <p className="text-xs font-bold italic text-cyan-400 truncate">"{transcriptPreview}"</p>
              ) : (
                <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest truncate">AI Voice Assistant Active</p>
              )}
            </div>
          </div>
        </div>

        <VoiceControls 
          isListening={isListening}
          isSpeaking={isSpeaking}
          onToggleListening={toggleListening}
          onToggleSpeaking={toggleSpeaking}
          canSpeak={!!lastResponse}
        />
      </div>
    </div>
  );
}
