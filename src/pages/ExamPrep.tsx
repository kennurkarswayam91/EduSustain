import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Trophy, 
  Target, 
  Brain, 
  Zap, 
  ArrowLeft,
  ChevronRight,
  BookOpen,
  Filter,
  Sparkles,
  BarChart2
} from "lucide-react";
import { Link } from "react-router-dom";
import ExamSelector from "../components/exam/ExamSelector";
import ExamInterface from "../components/exam/ExamInterface";
import ExamAnalytics from "../components/exam/ExamAnalytics";
import { useLanguage } from "../contexts/LanguageContext";
import { useAuth } from "../contexts/AuthContext";
import { collection, query, where, getDocs, orderBy, limit } from "firebase/firestore";
import { db } from "../lib/firebase";

export default function ExamPrep() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const [stage, setStage] = useState<"selection" | "practice" | "analytics">("selection");
  const [selectedConfig, setSelectedConfig] = useState<{
    board: string;
    grade: string;
    subject: string;
    chapter: any;
  } | null>(null);
  const [recentSessions, setRecentSessions] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      fetchRecentSessions();
    }
  }, [user]);

  const fetchRecentSessions = async () => {
    try {
      const q = query(
        collection(db, "exam_sessions"),
        where("userId", "==", user?.uid),
        orderBy("createdAt", "desc"),
        limit(3)
      );
      const snap = await getDocs(q);
      setRecentSessions(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (err) {
      console.error("Error fetching sessions:", err);
    }
  };

  const startPractice = (config: any) => {
    setSelectedConfig(config);
    setStage("practice");
  };

  return (
    <div className="min-h-screen bg-vibrant-bg">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 text-vibrant-purple mb-2"
            >
              <Zap size={20} className="fill-current" />
              <span className="font-black tracking-widest uppercase text-xs">Dynamic Learning Engine</span>
            </motion.div>
            <h1 className="text-5xl md:text-6xl font-black text-vibrant-dark tracking-tight leading-none">
              Exam <span className="italic underline decoration-vibrant-yellow decoration-8 underline-offset-8">Preparation</span>
            </h1>
          </div>

          <div className="flex gap-4">
            <button 
              onClick={() => setStage("selection")}
              className={`px-6 py-3 rounded-xl font-black transition-all flex items-center gap-2 ${stage === "selection" ? "bg-vibrant-dark text-white shadow-brutal" : "bg-white border-4 border-vibrant-dark shadow-brutal"}`}
            >
              <Filter size={18} /> Practice
            </button>
            <button 
              onClick={() => setStage("analytics")}
              className={`px-6 py-3 rounded-xl font-black transition-all flex items-center gap-2 ${stage === "analytics" ? "bg-vibrant-dark text-white shadow-brutal" : "bg-white border-4 border-vibrant-dark shadow-brutal"}`}
            >
              <BarChart2 size={18} /> Analytics
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {stage === "selection" && (
            <motion.div
              key="selection"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8"
            >
              <div className="lg:col-span-2 space-y-8">
                <ExamSelector onStart={startPractice} />
              </div>

              <div className="space-y-6">
                <div className="brutal-card p-6 bg-vibrant-purple text-white relative overflow-hidden">
                  <div className="relative z-10">
                    <Trophy size={40} className="mb-4 text-vibrant-yellow" />
                    <h3 className="text-2xl font-black mb-2">Concept Mastery</h3>
                    <p className="font-bold opacity-80 text-sm mb-6">Our AI tracks your weak areas across all subjects and boards.</p>
                    <div className="h-4 border-2 border-white rounded-full overflow-hidden mb-2">
                       <div className="h-full bg-vibrant-yellow" style={{ width: '65%' }} />
                    </div>
                    <p className="text-xs font-black uppercase">Overall Progress: 65%</p>
                  </div>
                  <Sparkles className="absolute -bottom-4 -right-4 w-32 h-32 opacity-10 rotate-12" />
                </div>

                <div className="brutal-card p-6 bg-white border-vibrant-dark">
                  <h3 className="text-xl font-black text-vibrant-dark mb-4 flex items-center gap-2">
                    <Target size={20} className="text-vibrant-red" />
                    Recent Activity
                  </h3>
                  <div className="space-y-4">
                    {recentSessions.length > 0 ? (
                      recentSessions.map((session, i) => (
                        <div key={i} className="p-4 bg-vibrant-bg border-4 border-vibrant-dark rounded-xl">
                          <div className="flex justify-between items-start mb-2">
                            <span className="text-xs font-black uppercase text-vibrant-purple">{session.subject}</span>
                            <span className="text-xs font-bold opacity-60">2h ago</span>
                          </div>
                          <h4 className="font-black text-sm mb-2">{session.chapterId?.split('-').pop() || 'Quick Review'}</h4>
                          <div className="flex items-center gap-2 text-xs font-bold">
                            <span className="px-2 py-0.5 bg-vibrant-green/20 text-vibrant-green rounded">Acc: {Math.round((session.correctCount / session.totalQuestions) * 100)}%</span>
                            <span className="px-2 py-0.5 bg-vibrant-yellow/30 text-vibrant-dark rounded">Score: {session.correctCount}/{session.totalQuestions}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 bg-vibrant-bg/50 border-4 border-dashed border-vibrant-dark/20 rounded-xl">
                        <BookOpen size={30} className="mx-auto mb-2 opacity-20" />
                        <p className="text-xs font-bold opacity-40 uppercase tracking-widest text-vibrant-dark">No recent activity</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-6 bg-vibrant-yellow/10 border-4 border-dashed border-vibrant-yellow rounded-[2rem]">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-vibrant-yellow border-4 border-vibrant-dark rounded-2xl flex items-center justify-center shadow-brutal -rotate-6">
                      <Brain className="text-vibrant-dark" size={24} />
                    </div>
                    <div>
                      <h4 className="font-black text-vibrant-dark">AI Recommendation</h4>
                      <p className="text-xs font-bold text-vibrant-dark/60 mt-1">Based on your last Mathematics session, you should practice "Rationalization" more.</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {stage === "practice" && selectedConfig && (
            <motion.div
              key="practice"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <ExamInterface 
                config={selectedConfig} 
                onClose={() => {
                  setStage("selection");
                  fetchRecentSessions();
                }} 
              />
            </motion.div>
          )}

          {stage === "analytics" && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <ExamAnalytics />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
