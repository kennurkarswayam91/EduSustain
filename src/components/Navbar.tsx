import { Link, useLocation } from "react-router-dom";
import { useLanguage } from "../contexts/LanguageContext";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../contexts/AuthContext";
import { LogOut, User, Menu, X } from "lucide-react";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";

export default function Navbar() {
  const { t } = useLanguage();
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { to: "/", label: t('nav.home'), color: 'hover:text-vibrant-red' },
    { to: "/catalog", label: t('nav.learning'), color: 'hover:text-vibrant-green' },
    { to: "/notes", label: "OFFLINE NOTES", color: 'hover:text-vibrant-blue' },
    { to: "/challenges", label: t('common.focus_quest'), color: 'hover:text-cyan-500' },
    { to: "/dashboard", label: t('nav.profile'), color: 'hover:text-vibrant-yellow' },
    { to: "/doubt-solver", label: t('nav.doubts'), color: 'hover:text-vibrant-purple' },
  ];

  return (
    <nav className="sticky top-0 z-[100] bg-vibrant-bg border-b-4 border-vibrant-dark py-4 px-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-vibrant-red border-4 border-vibrant-dark rounded-xl flex items-center justify-center shadow-[3px_3px_0px_0px_#1A1A1A] transform -rotate-3 transition-transform group-hover:rotate-0">
            <span className="text-white font-black text-xl">E</span>
          </div>
          <span className="text-2xl font-black text-vibrant-dark tracking-tighter">
            Edu<span className="text-vibrant-green underline decoration-4 underline-offset-4">Sustain</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.to} 
              to={link.to} 
              className={`text-sm font-black transition-colors uppercase tracking-widest ${link.color} ${location.pathname === link.to ? 'underline decoration-2 underline-offset-4' : ''}`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <LanguageSwitcher />

          {user ? (
            <div className="flex items-center gap-4">
              <Link to="/dashboard" className="w-10 h-10 border-2 border-vibrant-dark rounded-full flex items-center justify-center font-black shadow-[2px_2px_0px_0px_#1A1A1A] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all overflow-hidden bg-[#1A1A24]">
                {user.avatar ? (
                  <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.fullName}`} alt="Profile" className="w-full h-full object-cover" />
                )}
              </Link>
              <button 
                onClick={logout} 
                className="hidden md:flex items-center gap-2 text-xs font-black uppercase tracking-widest text-vibrant-dark/60 hover:text-vibrant-red transition-all group"
              >
                <LogOut size={16} className="group-hover:translate-x-1 transition-transform" /> {t('common.logout')}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link 
                to="/login" 
                className="px-6 py-2 bg-white text-vibrant-dark border-2 border-vibrant-dark rounded-xl text-sm font-black hover:bg-gray-50 transition-all hidden md:block"
              >
                LOGIN
              </Link>
              <Link 
                to="/signup" 
                className="px-6 py-2 bg-vibrant-dark text-white border-2 border-vibrant-dark rounded-xl text-sm font-black shadow-[3px_3px_0px_0px_#4D3BB2] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all hidden md:block"
              >
                JOIN
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 border-2 border-vibrant-dark rounded-xl active:bg-gray-100"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden mt-4 bg-white border-4 border-vibrant-dark rounded-[2rem] overflow-hidden"
          >
            <div className="p-6 flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link 
                  key={link.to} 
                  to={link.to} 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-lg font-black uppercase tracking-widest p-4 hover:bg-vibrant-bg rounded-2xl"
                >
                  {link.label}
                </Link>
              ))}
              {!user && (
                <div className="flex flex-col gap-3 mt-4">
                  <Link 
                    to="/login" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full py-4 bg-white border-2 border-vibrant-dark text-vibrant-dark rounded-2xl text-center font-black uppercase tracking-widest"
                  >
                    LOGIN
                  </Link>
                  <Link 
                    to="/signup" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full py-4 bg-vibrant-dark text-white rounded-2xl text-center font-black uppercase tracking-widest shadow-brutal"
                  >
                    JOIN NOW
                  </Link>
                </div>
              )}
              {user && (
                <button 
                  onClick={logout}
                  className="mt-4 w-full py-4 bg-vibrant-red text-white rounded-2xl text-center font-black uppercase tracking-widest shadow-brutal"
                >
                  {t('common.logout')}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
