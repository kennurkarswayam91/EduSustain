/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import Catalog from "./pages/Catalog";
import StudentDashboard from "./pages/StudentDashboard";
import ContentDetail from "./pages/ContentDetail";
import TeacherDashboard from "./pages/TeacherDashboard";
import DoubtSolver from "./pages/DoubtSolver";
import Challenges from "./pages/Challenges";
import NotesLibrary from "./pages/NotesLibrary";
import ExamPrep from "./pages/ExamPrep";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ProfileSettings from "./pages/ProfileSettings";
import PrivacySettings from "./pages/PrivacySettings";
import SecuritySettings from "./pages/SecuritySettings";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./contexts/AuthContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import Chatbot from "./components/Chatbot";
import Navbar from "./components/Navbar";

function AppContent() {
  const location = useLocation();
  const isFullScreenChat = location.pathname === "/doubt-solver";
  const isAuthPage = location.pathname === "/login" || location.pathname === "/signup";

  return (
    <div className={`min-h-screen ${isFullScreenChat || isAuthPage ? 'bg-[#0A0A0F]' : 'bg-vibrant-bg'} transition-colors duration-300`}>
      {!isFullScreenChat && !isAuthPage && <Navbar />}
      <main className={isFullScreenChat || isAuthPage ? "h-screen w-screen" : "container mx-auto px-4 py-8 max-w-7xl pt-24"}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/dashboard" element={<ProtectedRoute><StudentDashboard /></ProtectedRoute>} />
          <Route path="/content/:id" element={<ProtectedRoute><ContentDetail /></ProtectedRoute>} />
          <Route path="/teacher" element={<ProtectedRoute><TeacherDashboard /></ProtectedRoute>} />
          <Route path="/doubt-solver" element={<ProtectedRoute><DoubtSolver /></ProtectedRoute>} />
          <Route path="/challenges" element={<ProtectedRoute><Challenges /></ProtectedRoute>} />
          <Route path="/exam-prep" element={<ProtectedRoute><ExamPrep /></ProtectedRoute>} />
          <Route path="/notes" element={<ProtectedRoute><NotesLibrary /></ProtectedRoute>} />
          <Route path="/settings/profile" element={<ProtectedRoute><ProfileSettings /></ProtectedRoute>} />
          <Route path="/settings/privacy" element={<ProtectedRoute><PrivacySettings /></ProtectedRoute>} />
          <Route path="/settings/security" element={<ProtectedRoute><SecuritySettings /></ProtectedRoute>} />
        </Routes>
      </main>
      {!isFullScreenChat && !isAuthPage && <Chatbot />}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <Router>
            <AppContent />
          </Router>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
