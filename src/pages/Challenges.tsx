import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Target, 
  Layout, 
  Flame, 
  Coins, 
  Gem, 
  Play, 
  X, 
  CheckCircle2, 
  Activity,
  Sparkles,
  Loader2,
  AlertCircle,
  HelpCircle,
  Brain
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useChallenges } from '../hooks/useChallenges';
import { generateQuestChallenge } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';

interface QuestObject {
  id: string;
  type: 'Balloon' | 'Block' | 'Target' | 'Orb' | 'Crystal' | 'Capsule';
  label: string;
  color: string;
  x: number;
  y: number;
  delay: number;
}

interface MissionData {
  missionTitle: string;
  objective: string;
  challenge: {
    question: string;
    options: string[];
    correctAnswer: string;
    hint: string;
  };
  visualDescription: string;
  aiAnalysis: string;
}

export default function Challenges() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { stats, addXP, addBadge, markDayComplete, getLevelName, xpProgress } = useChallenges();
  
  const [isStarted, setIsStarted] = useState(false);
  const [selectedBoard, setSelectedBoard] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedChapter, setSelectedChapter] = useState("");
  
  const [activeTask, setActiveTask] = useState<QuestObject | null>(null);
  const [missionData, setMissionData] = useState<MissionData | null>(null);
  const [isLoadingMission, setIsLoadingMission] = useState(false);
  
  const [questObjects, setQuestObjects] = useState<QuestObject[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  const boards = ["CBSE", "ICSE", "State Board"];
  const classes = ["6", "7", "8", "9", "10", "11", "12"];
  const subjects = ["Mathematics", "Science", "Physics", "Chemistry", "Biology", "History", "Geography"];

  const handleStartQuest = () => {
    if (!selectedBoard || !selectedClass || !selectedSubject || !selectedChapter) {
      alert("Please select Board, Class, Subject and Chapter first!");
      return;
    }

    const objects: QuestObject[] = [
      { id: '1', type: 'Balloon', label: t('quest.math_battle'), color: 'bg-gradient-to-br from-red-500 to-rose-600', x: 20, y: 30, delay: 0 },
      { id: '2', type: 'Block', label: t('quest.science_experiment'), color: 'bg-gradient-to-br from-blue-500 to-indigo-600', x: 70, y: 25, delay: 0.5 },
      { id: '3', type: 'Target', label: t('quest.physics_motion'), color: 'bg-gradient-to-br from-emerald-500 to-teal-600', x: 45, y: 60, delay: 1 },
      { id: '4', type: 'Orb', label: t('quest.chem_atom'), color: 'bg-gradient-to-br from-purple-500 to-fuchsia-600', x: 80, y: 70, delay: 1.5 },
      { id: '5', type: 'Crystal', label: t('quest.bio_organ'), color: 'bg-gradient-to-br from-cyan-500 to-sky-600', x: 15, y: 75, delay: 2 },
    ];
    setQuestObjects(objects);
    setIsStarted(true);
  };

  const fetchMissionData = async () => {
    if (!activeTask) return;
    setIsLoadingMission(true);
    try {
      const data = await generateQuestChallenge(selectedChapter, selectedSubject, activeTask.type, language);
      setMissionData(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoadingMission(false);
    }
  };

  const handleAnswerSubmit = (option: string) => {
    setSelectedAnswer(option);
    const correct = option === missionData?.challenge.correctAnswer;
    setIsCorrect(correct);
    setShowFeedback(true);

    if (correct) {
      addXP(300);
      setTimeout(() => {
        setQuestObjects(prev => prev.filter(o => o.id !== activeTask?.id));
        setActiveTask(null);
        setMissionData(null);
        setSelectedAnswer(null);
        setIsCorrect(null);
        setShowFeedback(false);
      }, 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white p-6 md:p-10 font-sans selection:bg-cyan-500 selection:text-white">
      {/* Header Stats Bar */}
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-6 mb-10 bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-[2rem] shadow-2xl">
        <div className="flex items-center gap-6">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full blur opacity-25 group-hover:opacity-100 transition duration-1000"></div>
            <div className="relative w-16 h-16 bg-[#12121A] rounded-full flex items-center justify-center border border-white/10 text-2xl">
              🚀
            </div>
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tighter italic text-cyan-400">CHALLENGES</h1>
            <p className="text-xs font-bold text-white/40 uppercase tracking-widest">{getLevelName(stats.level)} • {t('quest.level')} {stats.level}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-8">
          <div className="space-y-2 min-w-[200px]">
            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-white/40">
              <span>{t('quest.xp')} PROGRESS</span>
              <span>{Math.round(xpProgress)}%</span>
            </div>
            <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/10">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${xpProgress}%` }}
                className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 shadow-[0_0_10px_#06b6d4]"
              />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                <Coins size={16} className="text-yellow-500" />
              </div>
              <div className="leading-none">
                <p className="text-lg font-black">{stats.coins}</p>
                <p className="text-[8px] font-bold text-white/40 uppercase tracking-widest">{t('quest.coins')}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-pink-500/10 rounded-lg border border-pink-500/20">
                <Gem size={16} className="text-pink-500" />
              </div>
              <div className="leading-none">
                <p className="text-lg font-black">{stats.gems}</p>
                <p className="text-[8px] font-bold text-white/40 uppercase tracking-widest">{t('quest.gems')}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-orange-500/10 rounded-lg border border-orange-500/20">
                <Flame size={16} className="text-orange-500" />
              </div>
              <div className="leading-none">
                <p className="text-lg font-black">{stats.streak}</p>
                <p className="text-[8px] font-bold text-white/40 uppercase tracking-widest">STREAK</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Sidebar Controls */}
        <div className="lg:col-span-4 space-y-10">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] space-y-8">
            <h2 className="text-xl font-black italic flex items-center gap-3">
              <Layout size={24} className="text-cyan-400" /> MISSION CONFIG
            </h2>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40">{t('common.board')}</label>
                <select 
                  className="w-full bg-[#12121A] border border-white/10 rounded-xl p-3 font-bold text-sm outline-none focus:border-cyan-500/50 transition-colors"
                  value={selectedBoard}
                  onChange={(e) => setSelectedBoard(e.target.value)}
                >
                  <option value="">Select Board</option>
                  {boards.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40">{t('common.class')}</label>
                <select 
                  className="w-full bg-[#12121A] border border-white/10 rounded-xl p-3 font-bold text-sm outline-none focus:border-cyan-500/50 transition-colors"
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                >
                  <option value="">Select Class</option>
                  {classes.map(c => <option key={c} value={c}>Class {c}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40">{t('common.subject')}</label>
                <select 
                  className="w-full bg-[#12121A] border border-white/10 rounded-xl p-3 font-bold text-sm outline-none focus:border-cyan-500/50 transition-colors"
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                >
                  <option value="">Select Subject</option>
                  {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40">{t('common.chapters')}</label>
                <input 
                  type="text"
                  placeholder="Enter Chapter Name"
                  className="w-full bg-[#12121A] border border-white/10 rounded-xl p-3 font-bold text-sm outline-none focus:border-cyan-500/50 transition-colors placeholder:text-white/10"
                  value={selectedChapter}
                  onChange={(e) => setSelectedChapter(e.target.value)}
                />
              </div>

              {!isStarted && (
                <button 
                  onClick={handleStartQuest}
                  className="w-full py-4 rounded-2xl bg-cyan-500 text-[#0A0A0F] font-black text-sm uppercase tracking-widest shadow-[0_0_30px_rgba(6,182,212,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                >
                  <Play size={20} fill="currentColor" /> {t('quest.start')}
                </button>
              )}
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] space-y-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-white/40">{t('quest.badges')}</h3>
            <div className="grid grid-cols-3 gap-4">
              {['Revision Hero', 'Science Genius', 'Math Warrior', 'Focus Expert', 'Streak Champion', 'Problem Solver'].map((badge, i) => (
                <div 
                  key={badge} 
                  className={`aspect-square rounded-2xl border-2 flex items-center justify-center text-2xl transition-all ${
                    stats.badges.includes(badge) 
                    ? 'bg-cyan-500/20 border-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.3)]' 
                    : 'bg-white/5 border-white/10 grayscale opacity-30'
                  }`}
                  title={badge}
                >
                  {['📘', '🧠', '➗', '⚡', '🔥', '🎯'][i]}
                </div>
              ))}
            </div>
          </div>

          <button 
            onClick={() => {
              if (markDayComplete()) {
                alert(t('quest.streak_updated'));
              } else {
                alert("You have already completed today's journey!");
              }
            }}
            className="w-full py-6 rounded-[2rem] bg-white text-[#0A0A0F] font-black text-sm uppercase tracking-widest hover:bg-white/90 transition-all flex items-center justify-center gap-3"
          >
            <CheckCircle2 size={24} /> {t('quest.finish_day')}
          </button>
        </div>

        {/* Quest Canvas */}
        <div className="lg:col-span-8 bg-white/5 backdrop-blur-xl border border-white/10 rounded-[3rem] p-1 relative overflow-hidden h-[600px] lg:h-[800px] shadow-inner">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(6,182,212,0.05),transparent)] pointer-events-none"></div>
          
          {!isStarted ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center space-y-6">
              <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center animate-pulse border border-white/10 text-4xl">
                 🛡️
              </div>
              <div className="space-y-4 max-w-md">
                <h3 className="text-3xl font-black italic">{t('quest.select_mission')}</h3>
                <p className="text-white/40 font-bold leading-relaxed">Config your board and class in the profile side to unlock holographic learning modules.</p>
              </div>
            </div>
          ) : (
            <div className="w-full h-full relative">
              <AnimatePresence>
                {questObjects.map((obj) => (
                  <motion.button
                    key={obj.id}
                    initial={{ opacity: 0, scale: 0, y: 100 }}
                    animate={{ 
                      opacity: 1, 
                      scale: 1, 
                      y: [0, -20, 0],
                      x: [0, 10, 0]
                    }}
                    transition={{
                      scale: { duration: 0.5, delay: obj.delay },
                      opacity: { duration: 0.5, delay: obj.delay },
                      y: { duration: 5 + Math.random() * 2, repeat: Infinity, ease: "easeInOut" },
                      x: { duration: 4 + Math.random() * 2, repeat: Infinity, ease: "easeInOut" }
                    }}
                    onClick={() => setActiveTask(obj)}
                    className="absolute group flex flex-col items-center gap-4 cursor-pointer"
                    style={{ left: `${obj.x}%`, top: `${obj.y}%` }}
                  >
                    <div className={`relative w-24 h-24 rounded-full flex items-center justify-center shadow-2xl transition-all group-hover:scale-110 group-hover:shadow-cyan-500/50 ${obj.color} border-4 border-white/20`}>
                      <div className="absolute inset-2 border-2 border-white/20 rounded-full animate-spin-slow"></div>
                      <div className="text-4xl">
                        {obj.type === 'Balloon' && '🎈'}
                        {obj.type === 'Block' && '🧱'}
                        {obj.type === 'Target' && '🎯'}
                        {obj.type === 'Orb' && '⚡'}
                        {obj.type === 'Crystal' && '📘'}
                        {obj.type === 'Capsule' && '🧪'}
                      </div>
                      <div className="absolute -inset-6 rounded-full blur-3xl opacity-0 group-hover:opacity-30 transition-opacity bg-cyan-400"></div>
                    </div>
                    <span className="bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/10 group-hover:bg-white/20 transition-all opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 text-cyan-400">
                      {obj.label}
                    </span>
                  </motion.button>
                ))}
              </AnimatePresence>

              {questObjects.length === 0 && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-full h-full flex flex-col items-center justify-center p-10 text-center space-y-8"
                >
                  <div className="w-32 h-32 bg-cyan-500 rounded-full flex items-center justify-center text-6xl shadow-[0_0_50px_rgba(6,182,212,0.5)] border-4 border-white/20">
                    🏆
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-5xl font-black italic tracking-tight">{t('quest.mission_complete')}</h3>
                    <p className="text-xl font-bold text-white/40">You've mastered every concept in {selectedChapter}!</p>
                  </div>
                  <button 
                    onClick={() => {
                      setIsStarted(false);
                      addBadge('Focus Expert');
                    }}
                    className="bg-white text-[#0A0A0F] px-10 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-brutal hover:scale-105 transition-all"
                  >
                    Return to Mission Control
                  </button>
                </motion.div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Task Modal Overlay */}
      <AnimatePresence>
        {activeTask && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                if (!isLoadingMission) {
                  setActiveTask(null);
                  setMissionData(null);
                  setSelectedAnswer(null);
                  setIsCorrect(null);
                  setShowFeedback(false);
                }
              }}
              className="absolute inset-0 bg-[#0A0A0F]/90 backdrop-blur-md"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-[#12121A] border-4 border-white/10 rounded-[3rem] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)]"
            >
              <div className={`h-24 flex items-center justify-between px-10 ${activeTask.color}`}>
                <div className="flex items-center gap-4">
                  <span className="text-4xl">
                    {activeTask.type === 'Balloon' && '🎈'}
                    {activeTask.type === 'Block' && '🧱'}
                    {activeTask.type === 'Target' && '🎯'}
                    {activeTask.type === 'Orb' && '⚡'}
                    {activeTask.type === 'Crystal' && '📘'}
                    {activeTask.type === 'Capsule' && '🧪'}
                  </span>
                  <h3 className="text-2xl font-black italic uppercase tracking-tight text-white">{missionData?.missionTitle || activeTask.label}</h3>
                </div>
                <button 
                  onClick={() => {
                    setActiveTask(null);
                    setMissionData(null);
                    setSelectedAnswer(null);
                    setIsCorrect(null);
                    setShowFeedback(false);
                  }}
                  className="bg-[#0A0A0F]/20 p-2 rounded-xl text-white hover:bg-[#0A0A0F]/40 transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-10 space-y-8">
                {!missionData ? (
                  <div className="text-center space-y-8 py-10">
                    <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto border border-white/10">
                      {isLoadingMission ? <Loader2 size={32} className="animate-spin text-cyan-400" /> : <Brain size={32} className="text-cyan-400" />}
                    </div>
                    <div className="space-y-2">
                       <h4 className="text-xl font-black italic uppercase tracking-tight">{isLoadingMission ? "DECRYPTING MISSION DATA..." : "INITIALIZE MODULE?"}</h4>
                       <p className="text-white/40 font-bold max-w-xs mx-auto">This holographic module requires manual activation to fetch the latest AI curriculum seeds.</p>
                    </div>
                    {!isLoadingMission && (
                      <button 
                        onClick={fetchMissionData}
                        className="bg-cyan-500 text-[#0A0A0F] px-10 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg hover:scale-105 transition-all"
                      >
                        ACTIVATE MODULE
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-widest text-cyan-400 flex items-center gap-2">
                         <Target size={14} /> MISSION OBJECTIVE
                      </h4>
                      <p className="text-lg font-bold leading-relaxed text-white/80">
                        {missionData.objective}
                      </p>
                    </div>

                    <div className="space-y-6">
                      <div className="p-6 bg-white/5 border border-white/10 rounded-3xl space-y-4">
                        <h5 className="font-black italic text-cyan-400">{missionData.challenge.question}</h5>
                        <div className="grid grid-cols-1 gap-3">
                          {missionData.challenge.options.map((option) => (
                            <button
                               key={option}
                               disabled={isCorrect === true}
                               onClick={() => handleAnswerSubmit(option)}
                               className={`w-full p-4 rounded-xl font-bold text-left border-2 transition-all flex items-center justify-between ${
                                 selectedAnswer === option
                                 ? isCorrect 
                                   ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' 
                                   : 'bg-red-500/20 border-red-500 text-red-400'
                                 : 'bg-[#0A0A0F] border-white/10 hover:border-white/20'
                               }`}
                            >
                              {option}
                              {selectedAnswer === option && (
                                isCorrect ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>

                      {showFeedback && (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className={`p-6 rounded-3xl border-2 space-y-3 ${isCorrect ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-red-500/10 border-red-500/20'}`}
                        >
                          <div className="flex items-center gap-3 font-black text-sm uppercase tracking-widest">
                            {isCorrect ? <Sparkles className="text-yellow-500" /> : <HelpCircle className="text-red-500" />}
                            {isCorrect ? "MISSION SUCCESS!" : "AI DETECTION: CONCEPT CONFUSION"}
                          </div>
                          <p className="text-sm font-bold opacity-80 leading-relaxed">
                            {isCorrect 
                              ? missionData.aiAnalysis 
                              : `HINT: ${missionData.challenge.hint}`}
                          </p>
                        </motion.div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
        .shadow-brutal {
          box-shadow: 6px 6px 0px 0px #1A1A1A;
        }
      `}</style>
    </div>
  );
}
