import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, CheckCircle2, AlertCircle, Youtube, Lightbulb, Brain, ArrowRight, ExternalLink, Sparkles } from "lucide-react";
import { VisualLearningResponse } from "../services/geminiService";
import { searchVideos, YouTubeVideo } from "../services/youtubeService";

interface Props {
  data: VisualLearningResponse;
}

export default function VisualLearningContent({ data }: Props) {
  const [activeTab, setActiveTab] = useState<"learn" | "visualize" | "video" | "quiz">("learn");
  const [currentScene, setCurrentScene] = useState(0);
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [isVideoLoading, setIsVideoLoading] = useState(false);
  const [quizScore, setQuizScore] = useState<{ [key: number]: string }>({});
  const [showExplanation, setShowExplanation] = useState<{ [key: number]: boolean }>({});

  useEffect(() => {
    async function fetchVideos() {
      setIsVideoLoading(true);
      const results = await searchVideos(data.youtubeQuery);
      setVideos(results);
      setIsVideoLoading(false);
    }
    fetchVideos();
  }, [data.youtubeQuery]);

  const handleQuizSelect = (qIdx: number, option: string) => {
    setQuizScore(prev => ({ ...prev, [qIdx]: option }));
    setShowExplanation(prev => ({ ...prev, [qIdx]: true }));
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Navigation Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        {[
          { id: "learn", label: "Teaching", icon: Lightbulb, color: "bg-vibrant-yellow" },
          { id: "visualize", label: "Animation", icon: Play, color: "bg-vibrant-purple text-white" },
          { id: "video", label: "Videos", icon: Youtube, color: "bg-vibrant-red text-white" },
          { id: "quiz", label: "Practice", icon: Brain, color: "bg-emerald-500 text-white" }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-black text-xs border-2 border-vibrant-dark transition-all whitespace-nowrap ${
              activeTab === tab.id ? `${tab.color} shadow-[2px_2px_0px_0px_#1A1A1A] -translate-y-0.5` : "bg-white text-vibrant-dark/60"
            }`}
          >
            <tab.icon size={14} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="bg-white border-4 border-vibrant-dark rounded-3xl p-4 shadow-brutal min-h-[300px]">
        <AnimatePresence mode="wait">
          {activeTab === "learn" && (
            <motion.div
              key="learn"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-4"
            >
              <div className="p-4 bg-vibrant-yellow/10 border-2 border-dashed border-vibrant-yellow rounded-2xl">
                <h4 className="font-black text-vibrant-dark mb-2 flex items-center gap-2">
                  <Lightbulb size={18} className="text-vibrant-yellow" />
                  Quick Explanation
                </h4>
                <p className="text-sm font-bold text-vibrant-dark/80 leading-relaxed italic">
                  "{data.explanation}"
                </p>
              </div>

              {data.importantPoints && (
                <div className="grid grid-cols-1 gap-2">
                  {data.importantPoints.map((point, idx) => (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      key={idx} 
                      className="flex gap-3 items-start p-3 bg-vibrant-bg border-4 border-vibrant-dark rounded-2xl"
                    >
                      <div className="bg-vibrant-purple text-white w-6 h-6 rounded-lg flex-shrink-0 flex items-center justify-center font-black text-xs">
                        {idx + 1}
                      </div>
                      <p className="text-xs font-black text-vibrant-dark">{point}</p>
                    </motion.div>
                  ))}
                </div>
              )}

              {data.realLifeExample && (
                <div className="p-4 bg-emerald-50 border-4 border-vibrant-dark rounded-2xl">
                  <h4 className="text-xs font-black uppercase text-emerald-600 mb-1 tracking-widest">Real Life Connection</h4>
                  <p className="text-xs font-bold text-vibrant-dark">{data.realLifeExample}</p>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === "visualize" && (
            <motion.div
              key="visualize"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-4"
            >
              <div className="aspect-video bg-vibrant-dark/5 rounded-2xl border-4 border-vibrant-dark relative overflow-hidden flex items-center justify-center p-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentScene}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="text-center space-y-4"
                  >
                    <div className="text-5xl mb-4">
                      {data.subjectContext === "science" ? "🔬" : 
                       data.subjectContext === "math" ? "📐" :
                       data.subjectContext === "history" ? "⏳" :
                       data.subjectContext === "geography" ? "🌍" : "💡"}
                    </div>
                    <h5 className="font-black text-lg text-vibrant-dark px-4">
                      {data.animationFlow[currentScene]?.scene}
                    </h5>
                    <p className="text-xs font-bold text-vibrant-dark/60 max-w-xs mx-auto">
                      {data.animationFlow[currentScene]?.description}
                    </p>
                  </motion.div>
                </AnimatePresence>

                {/* Progress Indicators */}
                <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
                  {data.animationFlow.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentScene(idx)}
                      className={`h-2 rounded-full transition-all border-2 border-vibrant-dark ${
                        idx === currentScene ? "w-8 bg-vibrant-purple" : "w-2 bg-white"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-center bg-vibrant-bg p-3 rounded-2xl border-4 border-vibrant-dark">
                <button 
                  disabled={currentScene === 0}
                  onClick={() => setCurrentScene(s => Math.max(0, s - 1))}
                  className="px-4 py-2 font-black text-xs disabled:opacity-30"
                >
                  PREVIOUS
                </button>
                <span className="font-black text-xs text-vibrant-dark/40">
                  SCENE {currentScene + 1} / {data.animationFlow.length}
                </span>
                <button 
                  disabled={currentScene === data.animationFlow.length - 1}
                  onClick={() => setCurrentScene(s => Math.min(data.animationFlow.length - 1, s + 1))}
                  className="px-4 py-2 bg-vibrant-purple text-white rounded-lg border-2 border-vibrant-dark font-black text-xs shadow-brutal-sm active:translate-y-0.5"
                >
                  NEXT STEP
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === "video" && (
            <motion.div
              key="video"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-2 mb-2">
                 <Youtube className="text-vibrant-red" size={20} />
                 <h4 className="font-black text-sm">Top Animated Visuals</h4>
              </div>
              
              {isVideoLoading ? (
                <div className="flex flex-col items-center justify-center py-12 gap-4">
                  <div className="w-12 h-12 border-4 border-vibrant-dark border-t-vibrant-red rounded-full animate-spin"></div>
                  <p className="text-xs font-black uppercase tracking-widest text-vibrant-dark/40">Fetching Animations...</p>
                </div>
              ) : videos.length > 0 ? (
                <div className="grid grid-cols-1 gap-4">
                  {videos.map((vid) => (
                    <div key={vid.id} className="group cursor-pointer">
                      <a 
                        href={`https://www.youtube.com/watch?v=${vid.id}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="block space-y-2"
                      >
                        <div className="aspect-video rounded-2xl border-4 border-vibrant-dark overflow-hidden relative shadow-brutal-sm group-hover:translate-x-[-2px] group-hover:translate-y-[-2px] group-hover:shadow-brutal transition-all">
                          <img src={vid.thumbnail} alt={vid.title} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-vibrant-dark/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                             <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border-4 border-vibrant-dark">
                                <Play className="text-vibrant-red fill-current" size={24} />
                             </div>
                          </div>
                        </div>
                        <div className="px-1">
                          <h5 className="font-black text-sm text-vibrant-dark line-clamp-1">{vid.title}</h5>
                          <p className="text-[10px] font-bold text-vibrant-dark/40 uppercase tracking-widest">{vid.channelTitle}</p>
                        </div>
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 bg-gray-50 border-4 border-dashed border-vibrant-dark rounded-2xl gap-3">
                  <AlertCircle size={32} className="text-vibrant-dark/20" />
                  <p className="text-xs font-black uppercase tracking-widest text-vibrant-dark/40">No animations found</p>
                  <button 
                    onClick={async () => {
                      setIsVideoLoading(true);
                      const results = await searchVideos(data.youtubeQuery);
                      setVideos(results);
                      setIsVideoLoading(false);
                    }}
                    className="text-[10px] font-black text-vibrant-purple underline uppercase tracking-widest"
                  >
                    REFRESH SEARCH
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === "quiz" && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {data.quiz && data.quiz.length > 0 ? (
                data.quiz.map((q, qIdx) => (
                  <div key={qIdx} className="space-y-3">
                    <div className="p-4 bg-vibrant-bg border-4 border-vibrant-dark rounded-2xl">
                      <h5 className="font-black text-sm text-vibrant-dark">{q.question}</h5>
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {q.options.map((opt, oIdx) => {
                        const isSelected = quizScore[qIdx] === opt;
                        const isCorrect = opt === q.correctAnswer;
                        const showResult = showExplanation[qIdx];

                        let btnStyle = "bg-white border-2 border-vibrant-dark text-vibrant-dark";
                        if (showResult) {
                          if (isCorrect) btnStyle = "bg-emerald-500 border-2 border-vibrant-dark text-white";
                          else if (isSelected) btnStyle = "bg-vibrant-red border-2 border-vibrant-dark text-white";
                        } else if (isSelected) {
                          btnStyle = "bg-vibrant-purple border-2 border-vibrant-dark text-white";
                        }

                        return (
                          <button
                            key={oIdx}
                            disabled={showResult}
                            onClick={() => handleQuizSelect(qIdx, opt)}
                            className={`p-3 rounded-xl font-bold text-xs text-left transition-all ${btnStyle} ${!showResult && "hover:bg-vibrant-purple/5"}`}
                          >
                            <div className="flex items-center justify-between">
                              <span>{opt}</span>
                              {showResult && isCorrect && <CheckCircle2 size={14} />}
                              {showResult && !isCorrect && isSelected && <AlertCircle size={14} />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    {showExplanation[qIdx] && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="p-3 bg-white border-2 border-dashed border-vibrant-dark rounded-xl"
                      >
                        <p className="text-[10px] font-black uppercase tracking-widest text-vibrant-dark/40 mb-1">Explanation</p>
                        <p className="text-xs font-bold text-vibrant-dark leading-relaxed">
                          {q.explanation}
                        </p>
                      </motion.div>
                    )}
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-12 bg-white border-4 border-dashed border-vibrant-dark rounded-2xl gap-3">
                   <Brain size={32} className="text-vibrant-dark/20" />
                   <p className="text-xs font-black uppercase tracking-widest text-vibrant-dark/40">Quiz not available for this topic</p>
                </div>
              )}

              <div className="p-4 bg-vibrant-purple border-4 border-vibrant-dark rounded-2xl text-white">
                <div className="flex items-center gap-3">
                  <Brain size={24} />
                  <div>
                    <h5 className="font-black text-sm italic">Brain Power Boost!</h5>
                    <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest">Keep practicing to unlock mastery</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      {data.memoryTrick && (
        <div className="flex gap-2 items-center bg-vibrant-yellow p-3 px-4 rounded-full border-2 border-vibrant-dark shadow-brutal-sm">
           <Sparkles size={16} className="text-vibrant-dark" />
           <p className="text-[10px] font-black uppercase text-vibrant-dark">
             <span className="opacity-60">Memory Hack: </span> {data.memoryTrick}
           </p>
        </div>
      )}
    </div>
  );
}
