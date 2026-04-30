import { motion } from "motion/react";
import { Search, ChevronRight, Sparkles, BookOpen, GraduationCap, Users, Play, LogIn, UserPlus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useLanguage } from "../contexts/LanguageContext";
import { useAuth } from "../contexts/AuthContext";

export default function Home() {
  const { t } = useLanguage();
  const { user, continueAsGuest } = useAuth();
  const navigate = useNavigate();

  const magazines = [
    { title: "Quantum Physics", category: "Tech", image: "https://picsum.photos/seed/physics/400/500", desc: "Unlock the secrets of the universe." },
    { title: "Human Anatomy", category: "Medical", image: "https://picsum.photos/seed/med/400/500", desc: "A deep dive into our biological systems." },
    { title: "Modern CBSE Guide", category: "School", image: "https://picsum.photos/seed/school/400/500", desc: "Top strategies for Board exams." },
    { title: "AI Revolution", category: "Tech", image: "https://picsum.photos/seed/ai/400/500", desc: "How AI is changing education." }
  ];

  return (
    <div className="space-y-24 pb-20 overflow-hidden">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          <div className="flex-1 space-y-10">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              className="inline-flex items-center gap-2 bg-vibrant-bg border-4 border-vibrant-dark px-6 py-2 rounded-full shadow-[4px_4px_0px_0px_#1A1A1A] -rotate-2"
            >
              <Sparkles className="text-vibrant-purple" size={20} />
              <span className="font-black text-xs uppercase tracking-widest">{t('home.hero_badge')}</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-7xl lg:text-8xl font-black text-vibrant-dark tracking-tighter leading-none italic"
            >
              {t('home.hero_title').split('Education')[0]} <span className="text-vibrant-purple underline decoration-vibrant-yellow decoration-8">Education</span> {t('home.hero_title').split('Education')[1]}
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl font-bold text-vibrant-dark/60 leading-relaxed max-w-xl"
            >
              {t('home.hero_subtitle')}
            </motion.p>
            
            <motion.div 
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay: 0.3 }}
               className="flex flex-col sm:flex-row flex-wrap gap-6 pt-6"
            >
              <Link to="/catalog" className="brutal-btn bg-vibrant-yellow px-10 py-5 text-xl font-black shadow-brutal hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[10px_10px_0px_0px_#1A1A1A] transition-all flex items-center gap-3">
                {t('home.start_learning')} <ChevronRight size={24} />
              </Link>
              
              {!user ? (
                <>
                  <Link to="/login" className="brutal-btn bg-white border-4 border-vibrant-dark px-10 py-5 text-xl font-black shadow-brutal hover:bg-vibrant-bg transition-all flex items-center gap-3">
                    {t('common.access')} <LogIn size={24} className="text-vibrant-red" />
                  </Link>
                  <button 
                    onClick={() => {
                      continueAsGuest();
                      navigate('/dashboard');
                    }}
                    className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-vibrant-dark/40 hover:text-vibrant-purple transition-all"
                  >
                    Continue as Guest <Sparkles size={16} />
                  </button>
                </>
              ) : (
                <Link to="/dashboard" className="brutal-btn bg-vibrant-green text-white px-10 py-5 text-xl font-black shadow-brutal hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[10px_10px_0px_0px_#1A1A1A] transition-all flex items-center gap-3">
                  GO TO DASHBOARD <ChevronRight size={24} />
                </Link>
              )}
            </motion.div>
          </div>
          
          <div className="flex-1 relative">
             <motion.div
               animate={{ 
                 y: [0, -20, 0],
                 rotate: [-2, 2, -2]
               }}
               transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
               className="w-full aspect-square bg-[#FF8E8E] border-8 border-vibrant-dark rounded-[4rem] shadow-[20px_20px_0px_0px_#1A1A1A] relative overflow-hidden"
             >
                <img 
                  src="https://picsum.photos/seed/edu/1000/1000" 
                  alt="Hero" 
                  className="w-full h-full object-cover grayscale mix-blend-overlay opacity-50" 
                />
                <div className="absolute inset-0 flex items-center justify-center p-12">
                   <div className="bg-white border-8 border-vibrant-dark p-8 rounded-[3rem] shadow-brutal-purple -rotate-6">
                      <Play className="text-vibrant-dark fill-vibrant-purple" size={100} />
                   </div>
                </div>
             </motion.div>
             <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-vibrant-teal border-4 border-vibrant-dark rounded-full shadow-brutal flex items-center justify-center text-5xl animate-bounce">🌱</div>
             <div className="absolute -top-10 -right-10 w-40 h-40 bg-vibrant-yellow border-4 border-vibrant-dark rounded-full shadow-brutal flex items-center justify-center text-5xl animate-pulse">📚</div>
          </div>
        </div>
      </section>

      {/* Floating Magazines Carousel */}
      <section className="space-y-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-4">
             <h2 className="text-5xl font-black text-vibrant-dark italic tracking-tight">{t('home.interactive_magazines')}</h2>
             <p className="text-lg font-bold text-vibrant-dark/40 italic uppercase tracking-widest">{t('home.magazines_subtitle')}</p>
          </div>
          <Link to="/catalog" className="text-vibrant-purple font-black flex items-center gap-2 hover:underline">
            {t('home.view_all_magazines')} <ChevronRight size={20} />
          </Link>
        </div>

        <div className="flex gap-10 overflow-x-auto pb-12 pt-4 px-4 -mx-4 snap-x custom-scrollbar">
          {magazines.map((mag, idx) => (
            <motion.div
              key={mag.title}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="min-w-[320px] max-w-[320px] bg-white border-4 border-vibrant-dark rounded-[2.5rem] overflow-hidden shadow-brutal hover:translate-y-[-10px] transition-all snap-center group cursor-pointer"
            >
              <div className="h-96 relative overflow-hidden bg-vibrant-dark border-b-4 border-vibrant-dark">
                <img 
                  src={mag.image} 
                  alt={mag.title} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-90" 
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-6 left-6 bg-vibrant-yellow border-2 border-vibrant-dark px-4 py-1.5 rounded-xl font-black text-xs shadow-brutal transform group-hover:-rotate-6 transition-transform">
                  {mag.category}
                </div>
              </div>
              <div className="p-8 space-y-4">
                <h3 className="text-2xl font-black text-vibrant-dark leading-tight">{mag.title}</h3>
                <p className="text-sm font-bold text-vibrant-dark/40">{mag.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Stats / Features Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-10">
        <div className="p-10 bg-vibrant-purple border-4 border-vibrant-dark rounded-[3rem] text-white space-y-6 shadow-brutal">
          <BookOpen size={48} className="text-vibrant-yellow" />
          <h3 className="text-3xl font-black italic">{t('home.features.curriculum_title')}</h3>
          <p className="font-bold opacity-80 leading-relaxed text-lg">{t('home.features.curriculum_desc')}</p>
        </div>
        <div className="p-10 bg-vibrant-green border-4 border-vibrant-dark rounded-[3rem] text-white space-y-6 shadow-brutal">
          <GraduationCap size={48} className="text-vibrant-yellow" />
          <h3 className="text-3xl font-black italic">{t('home.features.mentored_flow_title')}</h3>
          <p className="font-bold opacity-80 leading-relaxed text-lg">{t('home.features.mentored_flow_desc')}</p>
        </div>
        <div className="p-10 bg-vibrant-red border-4 border-vibrant-dark rounded-[3rem] text-white space-y-6 shadow-brutal">
          <Users size={48} className="text-vibrant-yellow" />
          <h3 className="text-3xl font-black italic">{t('home.features.community_title')}</h3>
          <p className="font-bold opacity-80 leading-relaxed text-lg">{t('home.features.community_desc')}</p>
        </div>
      </section>
    </div>
  );
}
