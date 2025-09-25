import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import SignupPage from './components/SignupPage';
import LoginPage from './components/LoginPage';
import ProfilePage from './components/ProfilePage';

function AppContent() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState<'signup' | 'login' | 'profile'>('signup');

  useEffect(() => {
    if (user) {
      setCurrentPage('profile');
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'signup':
        return <SignupPage onSwitchToLogin={() => setCurrentPage('login')} />;
      case 'login':
        return <LoginPage onSwitchToSignup={() => setCurrentPage('signup')} />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <SignupPage onSwitchToLogin={() => setCurrentPage('login')} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {renderPage()}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;