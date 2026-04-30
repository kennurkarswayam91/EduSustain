import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Loader2, 
  Sparkles, 
  ChevronRight, 
  X, 
  HelpCircle, 
  CheckCircle2, 
  AlertCircle,
  Brain,
  Timer,
  Lightbulb,
  ArrowRight,
  TrendingUp,
  RotateCcw
} from "lucide-react";
import { generateExamQuestions, analyzeMisconception, ExamQuestion } from "../../services/geminiService";
import { db } from "../../lib/firebase";
import { collection, query, where, getDocs, addDoc, doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LanguageContext";

interface Props {
  config: {
    board: string;
    grade: string;
    subject: string;
    chapter: any;
  };
  onClose: () => void;
}

export default function ExamInterface({ config, onClose }: Props) {
  const { user } = useAuth();
  const { language } = useLanguage();
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [misconception, setMisconception] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [startTime, setStartTime] = useState(Date.now());
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    loadQuestions();
  }, [config]);

  const loadQuestions = async () => {
    setLoading(true);
    try {
      // 1. Check Firestore for existing questions
      const q = query(
        collection(db, "exam_questions"),
        where("board", "==", config.board),
        where("grade", "==", config.grade),
        where("chapterId", "==", config.chapter.id)
      );
      const snap = await getDocs(q);
      
      let fetchedQuestions: ExamQuestion[] = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));

      // 2. If < 15, generate more
      if (fetchedQuestions.length < 10) { // Using 10 as minimum threshold for faster prototype feel, but AI generates 15
        const newQs = await generateExamQuestions(
          config.board,
          config.grade,
          config.subject,
          config.chapter.title,
          language === 'en' ? 'English' : language === 'hi' ? 'Hindi' : language === 'mr' ? 'Marathi' : 'Kannada'
        );

        // Save new questions to Firestore
        const savePromises = newQs.map(q => 
          addDoc(collection(db, "exam_questions"), {
            ...q,
            board: config.board,
            grade: config.grade,
            subject: config.subject,
            chapterId: config.chapter.id,
            createdAt: serverTimestamp()
          })
        );
        await Promise.all(savePromises);
        
        // Refresh
        const freshSnap = await getDocs(q);
        fetchedQuestions = freshSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      }

      setQuestions(fetchedQuestions.sort(() => Math.random() - 0.5)); // Shuffle for variety
      
      // 3. Create Session
      const sessionDoc = await addDoc(collection(db, "exam_sessions"), {
        userId: user?.uid,
        board: config.board,
        grade: config.grade,
        subject: config.subject,
        chapterId: config.chapter.id,
        status: "in-progress",
        totalQuestions: fetchedQuestions.length,
        correctCount: 0,
        incorrectCount: 0,
        timeSpent: 0,
        attempts: [],
        createdAt: serverTimestamp()
      });
      setSession({ id: sessionDoc.id });

    } catch (err) {
      console.error("Error loading exam prep:", err);
    } finally {
      setLoading(false);
      setStartTime(Date.now());
    }
  };

  const currentQ = questions[currentIndex];

  const handleAnswer = async (option: string) => {
    if (isAnswered) return;
    
    const correct = option === currentQ.correctAnswer;
    setIsAnswered(true);
    setSelectedAnswer(option);
    setIsCorrect(correct);
    if (correct) setScore(prev => prev + 1);

    const timeTaken = Math.round((Date.now() - startTime) / 1000);

    // Save attempt to session
    try {
      const sessionRef = doc(db, "exam_sessions", session.id);
      const newAttempt = {
        questionId: currentQ.id || 'gen',
        selectedAnswer: option,
        isCorrect: correct,
        timeTaken: timeTaken
      };
      
      // Update session counts locally then push
      await updateDoc(sessionRef, {
        [`attempts`]: [...((await getDocs(query(collection(db, "exam_sessions"), where("sessionId", "==", session.id)))).docs[0]?.data().attempts || []), newAttempt],
        correctCount: correct ? score + 1 : score,
        incorrectCount: !correct ? (currentIndex + 1) - (correct ? score + 1 : score) : (currentIndex + 1) - score
      });
    } catch (e) { console.error(e); }

    // If incorrect, trigger AI Misconception Analysis
    if (!correct) {
      setAnalyzing(true);
      const analysis = await analyzeMisconception(
        currentQ.question,
        option,
        currentQ.correctAnswer,
        currentQ.explanation,
        language === 'en' ? 'English' : 'Regional'
      );
      setMisconception(analysis);
      setAnalyzing(false);
    }
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setIsAnswered(false);
      setSelectedAnswer(null);
      setShowHint(false);
      setMisconception(null);
      setStartTime(Date.now());
    } else {
      finishExam();
    }
  };

  const finishExam = async () => {
    setFinished(true);
    try {
      await updateDoc(doc(db, "exam_sessions", session.id), {
        status: "completed",
        timeSpent: 0, // Should track total
        finishedAt: serverTimestamp()
      });
    } catch (e) { console.error(e); }
  };

  if (loading) {
    return (
      <div className="brutal-card bg-white p-20 flex flex-col items-center justify-center gap-6 min-h-[500px]">
        <div className="relative">
          <Loader2 className="animate-spin text-vibrant-purple" size={64} />
          <Brain className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-vibrant-purple" size={24} />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-black text-vibrant-dark">Initializing AI Tutor...</h2>
          <p className="font-bold text-vibrant-dark/60 max-w-sm mx-auto">We're Curating 15-20 conceptual questions specifically for your {config.subject} exam preparation.</p>
        </div>
      </div>
    );
  }

  if (finished) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="brutal-card bg-vibrant-purple text-white p-12 text-center"
      >
        <div className="text-9xl mb-8 -rotate-6 scale-110">🏆</div>
        <h2 className="text-6xl font-black mb-4 italic tracking-tighter">Mission Accomplished!</h2>
        <div className="max-w-2xl mx-auto mb-10 p-8 bg-black/20 border-4 border-white/20 rounded-[3rem] backdrop-blur-md">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <p className="text-xs font-black uppercase opacity-60 mb-1">Total</p>
              <p className="text-3xl font-black">{questions.length}</p>
            </div>
            <div>
              <p className="text-xs font-black uppercase opacity-60 mb-1">Correct</p>
              <p className="text-3xl font-black text-vibrant-green">{score}</p>
            </div>
            <div>
              <p className="text-xs font-black uppercase opacity-60 mb-1">Accuracy</p>
              <p className="text-3xl font-black">{Math.round((score / questions.length) * 100)}%</p>
            </div>
            <div>
              <p className="text-xs font-black uppercase opacity-60 mb-1">Rank</p>
              <p className="text-3xl font-black italic">Alpha</p>
            </div>
          </div>
        </div>
        <div className="flex flex-col md:flex-row justify-center gap-6">
          <button 
            onClick={onClose}
            className="px-10 py-5 bg-white border-4 border-vibrant-dark text-vibrant-dark rounded-2xl font-black text-xl shadow-brutal hover:translate-x-[-2px] transition-all"
          >
            Go to Dashboard
          </button>
          <button 
            onClick={() => window.location.reload()}
            className="px-10 py-5 bg-vibrant-yellow border-4 border-vibrant-dark text-vibrant-dark rounded-2xl font-black text-xl shadow-brutal hover:translate-x-[-2px] transition-all flex items-center gap-2"
          >
            <RotateCcw size={20} /> Try New Set
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Sidebar Info */}
      <div className="lg:col-span-1 space-y-6 order-2 lg:order-1">
        <div className="brutal-card p-6 bg-white border-vibrant-dark">
          <h3 className="text-xs font-black text-vibrant-purple uppercase tracking-widest mb-4">Exam Stats</h3>
          <div className="space-y-4">
             <div className="flex justify-between items-center">
                <span className="text-sm font-bold flex items-center gap-2"><Timer size={14} /> Progress</span>
                <span className="font-black">{currentIndex + 1} / {questions.length}</span>
             </div>
             <div className="w-full h-3 bg-vibrant-bg border-2 border-vibrant-dark rounded-full overflow-hidden">
                <div 
                  className="h-full bg-vibrant-purple transition-all duration-500" 
                  style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} 
                />
             </div>
             <div className="flex justify-between items-center pt-2">
                <span className="text-sm font-bold flex items-center gap-2"><CheckCircle2 size={14} className="text-vibrant-green" /> Correct</span>
                <span className="font-black text-vibrant-green">{score}</span>
             </div>
          </div>
        </div>

        <div className="brutal-card p-6 bg-vibrant-yellow/10 border-4 border-dashed border-vibrant-yellow">
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb className="text-vibrant-dark" />
            <h4 className="font-black">Study Hint</h4>
          </div>
          {showHint ? (
            <p className="text-xs font-bold leading-relaxed">{currentQ.hint}</p>
          ) : (
            <button 
              onClick={() => setShowHint(true)}
              className="text-xs font-black uppercase text-vibrant-purple underline underline-offset-4 decoration-2"
            >
              Unlock AI Hint (-5% points)
            </button>
          )}
        </div>

        <button 
          onClick={onClose}
          className="w-full flex items-center justify-center gap-2 p-4 border-4 border-vibrant-dark rounded-2xl font-black text-vibrant-dark/40 hover:bg-white hover:text-vibrant-red transition-colors"
        >
          <X size={20} /> Quit Practice
        </button>
      </div>

      {/* Main Question Area */}
      <div className="lg:col-span-3 order-1 lg:order-2 space-y-6">
        <motion.div 
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="brutal-card bg-white p-8 md:p-12"
        >
          <div className="flex justify-between items-start mb-8 pb-6 border-b-4 border-vibrant-bg">
            <div className="flex items-center gap-3">
              <span className={`px-4 py-1 rounded-lg border-2 border-vibrant-dark font-black text-xs uppercase ${
                currentQ.difficulty === 'Easy' ? 'bg-vibrant-green/20 text-vibrant-green' :
                currentQ.difficulty === 'Medium' ? 'bg-vibrant-yellow text-vibrant-dark' :
                'bg-vibrant-red text-white'
              }`}>
                {currentQ.difficulty}
              </span>
              <span className="px-4 py-1 bg-vibrant-teal/20 border-2 border-vibrant-teal/30 text-vibrant-teal rounded-lg font-black text-xs uppercase">
                {currentQ.type}
              </span>
            </div>
            <div className="font-black text-vibrant-dark/20 text-3xl italic">#{currentIndex + 1}</div>
          </div>

          <h3 className="text-3xl font-black text-vibrant-dark mb-10 leading-tight">
            {currentQ.question}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentQ.options.map((option, idx) => {
              const isSelected = selectedAnswer === option;
              const isCorrectTarget = option === currentQ.correctAnswer;
              
              let styles = "bg-white border-4 border-vibrant-dark text-vibrant-dark hover:bg-vibrant-bg";
              if (isAnswered) {
                if (isCorrectTarget) styles = "bg-vibrant-green border-vibrant-dark text-white";
                else if (isSelected) styles = "bg-vibrant-red border-vibrant-dark text-white";
                else styles = "bg-vibrant-bg border-vibrant-dark/10 opacity-50";
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleAnswer(option)}
                  disabled={isAnswered}
                  className={`p-6 rounded-2xl font-black text-lg text-left transition-all relative overflow-hidden group ${styles} ${!isAnswered ? 'hover:translate-x-[-2px] hover:translate-y-[-2px] shadow-brutal active:translate-x-[1px] active:translate-y-[1px]' : ''}`}
                >
                  <div className="flex items-center gap-4">
                    <span className="w-8 h-8 rounded-lg bg-vibrant-dark/10 flex items-center justify-center group-hover:bg-vibrant-purple group-hover:text-white transition-colors">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    {option}
                  </div>
                  {isAnswered && isCorrectTarget && (
                    <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                      <CheckCircle2 size={24} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* AI Feedback & Misconception Analysis */}
          <AnimatePresence>
            {isAnswered && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-10 overflow-hidden"
              >
                <div className={`p-8 rounded-[3rem] border-4 border-vibrant-dark ${isCorrect ? 'bg-vibrant-green/5' : 'bg-vibrant-red/5'}`}>
                  <div className="flex flex-col md:flex-row gap-8 items-start">
                    <div className="flex-1 space-y-6">
                      <div className="flex items-center gap-3">
                         <div className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 border-vibrant-dark ${isCorrect ? 'bg-vibrant-green text-white' : 'bg-vibrant-red text-white'}`}>
                           {isCorrect ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
                         </div>
                         <h4 className="text-xl font-black text-vibrant-dark">
                           {isCorrect ? "Brilliant Analysis!" : "Not quite, but let's learn."}
                         </h4>
                      </div>
                      
                      <div className="space-y-4">
                        <p className="font-bold text-gray-700 leading-relaxed italic">
                          "{currentQ.explanation}"
                        </p>

                        {!isCorrect && analyzing && (
                          <div className="flex items-center gap-3 py-4 border-t-2 border-dashed border-vibrant-dark/10">
                            <Loader2 className="animate-spin text-vibrant-purple" size={20} />
                            <span className="text-xs font-black uppercase text-vibrant-purple">Analyzing Misconception...</span>
                          </div>
                        )}

                        {misconception && (
                          <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="p-5 bg-white border-2 border-vibrant-dark rounded-2xl shadow-brutal-purple"
                          >
                             <div className="flex items-center gap-2 mb-3">
                               <Brain className="text-vibrant-purple" size={16} />
                               <span className="text-[10px] font-black uppercase text-vibrant-purple tracking-widest">Misconception Detected</span>
                             </div>
                             <h5 className="font-black text-sm mb-2 text-vibrant-red underline decoration-1 underline-offset-2">The Common Trap:</h5>
                             <p className="text-xs font-bold text-vibrant-dark/80 mb-4">{misconception.detectedMisconception}</p>
                             
                             <h5 className="font-black text-sm mb-2 text-vibrant-green">The "Aha!" Moment:</h5>
                             <p className="text-xs font-bold text-vibrant-dark/80 italic">{misconception.transformativeExplanation}</p>

                             <div className="mt-4 pt-4 border-t-2 border-vibrant-bg flex items-center justify-between">
                                <span className="text-[10px] font-bold text-vibrant-dark/40 uppercase">Refresher: {misconception.refresherTopic}</span>
                                <button className="text-[10px] font-black text-vibrant-purple flex items-center gap-1 hover:underline">
                                  Learn Chapter <ArrowRight size={10} />
                                </button>
                             </div>
                          </motion.div>
                        )}
                      </div>

                      <button 
                        onClick={nextQuestion}
                        className="brutal-btn-dark w-full py-4 flex items-center justify-center gap-3 text-lg"
                      >
                         {currentIndex < questions.length - 1 ? "Next Question" : "View Final Report"}
                         <ChevronRight size={20} />
                      </button>
                    </div>

                    <div className="hidden md:block w-40 h-40 bg-vibrant-bg border-4 border-vibrant-dark rounded-[2.5rem] p-6 shadow-brutal flex-shrink-0">
                       <div className="flex flex-col items-center justify-center h-full text-center">
                          <TrendingUp className="text-vibrant-purple mb-2" size={32} />
                          <span className="text-[10px] font-black uppercase text-vibrant-purple">Growth</span>
                          <span className="text-2xl font-black">+{isCorrect ? '10' : '2'}</span>
                       </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
