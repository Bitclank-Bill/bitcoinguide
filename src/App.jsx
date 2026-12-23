import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { ThemeProvider } from '@/components/ThemeProvider';
import ScrollToTop from './components/ScrollToTop';
import BlockGlow from '@/components/BlockGlow';
import { PageAccentSetter } from '@/lib/pageAccent';
import Landing from '@/pages/Landing';
import Home from '@/pages/Home';
import GraduallyThenSuddenlySummary from '@/pages/GraduallyThenSuddenlySummary';
import Resources from '@/pages/Resources';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import SocialCard from '@/pages/SocialCard';
import DiceEntropy from '@/pages/DiceEntropy';
import Passphrase from '@/pages/Passphrase';
import VideoEssays from '@/pages/VideoEssays';
import OogaBoogaLand from '@/pages/OogaBoogaLand';
import Labs from '@/pages/Labs';
import OogaChat from '@/pages/OogaChat';
import GenesisMuseum from '@/pages/GenesisMuseum';
import DicePassphrase from '@/pages/DicePassphrase';
import Quantum from '@/pages/Quantum';
// Add page imports here

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Render the main app
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/" element={<Landing />} />
      <Route path="/literature" element={<Home />} />
      <Route path="/gradually-then-suddenly-summary" element={<GraduallyThenSuddenlySummary />} />
      <Route path="/resources" element={<Resources />} />
      <Route path="/social-card" element={<SocialCard />} />
      <Route path="/dice-entropy" element={<DiceEntropy />} />
      <Route path="/passphrase" element={<Passphrase />} />
      <Route path="/video-essays" element={<VideoEssays />} />
      <Route path="/quantum" element={<Quantum />} />
      <Route path="/labs" element={<Labs />} />
      <Route path="/dice-passphrase" element={<DicePassphrase />} />
      <Route path="/oogabooga-land" element={<OogaBoogaLand />} />
      <Route path="/ooga-chat" element={<OogaChat />} />
      <Route path="/genesis-museum" element={<GenesisMuseum />} />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {

  return (
    <ThemeProvider>
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <PageAccentSetter />
          <AuthenticatedApp />
          <BlockGlow />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
    </ThemeProvider>
  )
}

export default App