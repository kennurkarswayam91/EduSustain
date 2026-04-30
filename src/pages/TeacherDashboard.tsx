import { motion } from "framer-motion";
import { Upload, Plus, Users, BarChart3, Star, Clock, ShieldAlert } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { Link } from "react-router-dom";

export default function TeacherDashboard() {
  const { user, loading } = useAuth();
  
  const stats = [
    { label: "Active Students", value: "124", icon: Users, color: "text-blue-500" },
    { label: "Average Quiz Score", value: "78%", icon: BarChart3, color: "text-emerald-500" },
    { label: "Materials Uploaded", value: "48", icon: Star, color: "text-orange-500" },
  ];

  if (loading) return <div className="flex items-center justify-center min-h-[50vh]"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div></div>;

  if (!user || user.role !== "teacher") {
    return (
      <div className="max-w-2xl mx-auto mt-20 text-center space-y-8 p-16 bg-white border-4 border-vibrant-dark rounded-[4rem] shadow-brutal-lg">
        <div className="w-24 h-24 bg-vibrant-red border-4 border-vibrant-dark text-white rounded-full flex items-center justify-center mx-auto shadow-brutal rotate-6">
          <ShieldAlert size={48} />
        </div>
        <h1 className="text-4xl font-black text-vibrant-dark tracking-tighter underline decoration-vibrant-red decoration-4 transition-all">Teacher Access Only</h1>
        <p className="text-xl font-bold text-vibrant-dark/50 leading-relaxed">This area is reserved for verified educators. Please use the student dashboard to continue learning.</p>
        <Link to="/dashboard" className="brutal-btn-primary text-lg px-10 py-4">
          Back to Student Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-16 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-10">
        <div className="flex items-center gap-4">
           <div className="w-16 h-16 bg-vibrant-teal border-4 border-vibrant-dark rounded-2xl flex items-center justify-center shadow-brutal -rotate-3 transition-transform hover:rotate-0">
              <Star className="text-white fill-current" size={32} />
           </div>
           <div>
              <h1 className="text-5xl font-black text-vibrant-dark tracking-tight">Teacher Console</h1>
              <p className="text-lg font-bold text-vibrant-dark/40 tracking-wide">Managing 1.2k global learners today.</p>
           </div>
        </div>
        <div className="flex gap-4">
          <button className="brutal-btn-primary flex items-center gap-2">
            <Plus size={20} className="stroke-[3px]" /> Create Content
          </button>
          <button className="brutal-btn bg-white border-4 border-vibrant-dark shadow-brutal flex items-center gap-2">
            <Upload size={20} className="stroke-[3px]" /> Upload Data
          </button>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {stats.map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className="p-8 bg-white border-4 border-vibrant-dark rounded-[2.5rem] shadow-brutal hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all group"
          >
            <div className={`p-4 bg-gray-50 border-2 border-vibrant-dark rounded-2xl w-14 h-14 flex items-center justify-center mb-4 shadow-[3px_3px_0px_0px_#1A1A1A] group-hover:bg-vibrant-bg transition-colors`}>
              <stat.icon className={stat.color} size={28} />
            </div>
            <p className="text-xs font-black text-vibrant-dark/40 uppercase tracking-widest">{stat.label}</p>
            <p className="text-4xl font-black text-vibrant-dark mt-1">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="bg-white border-4 border-vibrant-dark rounded-[3rem] p-10 shadow-brutal-lg">
          <div className="flex items-center justify-between mb-8 pb-4 border-b-4 border-vibrant-dark border-dashed">
            <h2 className="text-3xl font-black italic">Recent Uploads</h2>
            <Clock className="text-vibrant-dark/30" />
          </div>
          <div className="space-y-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex items-center justify-between p-6 bg-vibrant-bg rounded-2xl border-4 border-vibrant-dark shadow-[4px_4px_0px_0px_#1A1A1A] hover:bg-white transition-colors cursor-pointer group">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-vibrant-dark rounded-xl flex items-center justify-center text-white">
                    <Upload size={20} />
                  </div>
                  <div>
                    <h4 className="font-black text-vibrant-dark">Chapter {i + 5}: Advanced Genetics</h4>
                    <p className="text-xs font-bold text-vibrant-dark/40">Uploaded 2 days ago • PDF & Video</p>
                  </div>
                </div>
                <button className="text-vibrant-red text-sm font-black underline decoration-2 underline-offset-4">Edit</button>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-8 flex flex-col">
            <h2 className="text-2xl font-black dark:text-white flex items-center gap-2">
              <Users size={24} className="text-vibrant-purple" /> Student Performance
            </h2>
            <div className="flex-1 bg-vibrant-dark border-4 border-vibrant-dark rounded-[3rem] p-10 shadow-brutal flex flex-col items-center justify-center text-center text-white min-h-[300px]">
              <div className="text-6xl mb-4">📊</div>
              <p className="font-black text-xl italic opacity-50 tracking-widest uppercase">Analytical Chart Placeholder</p>
              <p className="text-xs font-bold mt-2 opacity-30">Real-time engagement metrics will appear here</p>
            </div>
        </div>
      </div>
    </div>
  );
}
