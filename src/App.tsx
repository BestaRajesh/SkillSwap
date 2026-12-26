import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppProvider } from './context/AppContext';
import { PracticeProvider } from './context/PracticeContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/Toast';
import { ProfileDetailModal } from './components/ProfileDetailModal';
import { SendRequestModal } from './components/SendRequestModal';
import { ScrollToTop } from './components/ScrollToTop';
import { Home } from './pages/Home';
import { Explore } from './pages/Explore';
import { SkillDetails } from './pages/SkillDetails';
import { OfferSkill } from './pages/OfferSkill';
import { Community } from './pages/Community';
import { About } from './pages/About';
import { Dashboard } from './pages/Dashboard';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { ForgotPassword } from './pages/ForgotPassword';
import { ResetPassword } from './pages/ResetPassword';
import { Resources } from './pages/Resources';
import { PracticeSessions } from './pages/PracticeSessions';
import { PracticeSessionDetails } from './pages/PracticeSessionDetails';
import { PracticeRoom } from './pages/PracticeRoom';

const AppShell: React.FC = () => {
  const location = useLocation();
  const hideFooterOn = ['/dashboard'];
  const showFooter = !hideFooterOn.includes(location.pathname);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--theme-bg)] text-[var(--theme-text)] transition-colors duration-200">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/skills/:slug" element={<SkillDetails />} />
          <Route path="/offer-skill" element={<OfferSkill />} />
          <Route path="/community" element={<Community />} />
          <Route path="/about" element={<About />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/practice-sessions" element={<PracticeSessions />} />
          <Route path="/practice-sessions/:sessionId" element={<PracticeSessionDetails />} />
          <Route path="/practice-sessions/:sessionId/room" element={<PracticeRoom />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/resources/:topic" element={<Resources />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {showFooter && <Footer />}
      <ProfileDetailModal />
      <SendRequestModal />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <AppProvider>
          <PracticeProvider>
            <BrowserRouter>
              <AppShell />
            </BrowserRouter>
          </PracticeProvider>
        </AppProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
