import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import GeneralContributionsPage from './pages/GeneralContributionsPage';
import ContributionForm from './pages/ContributionForm';
import AdminDashboard from './pages/AdminDashboard';
import LoginPage from './pages/LoginPage';
import InternProfilePage from './pages/InternProfilePage';
import { Layers } from 'lucide-react';
import api from './api';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('general');
  const [internUsername, setInternUsername] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  
  // A simple counter to trigger page updates across tabs (e.g., when a request gets resolved)
  const [fetchTrigger, setFetchTrigger] = useState(0);

  // Status flags
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Custom routing helper to sync url pathnames
  const navigateTo = (tabName, username = null) => {
    setActiveTab(tabName);
    if (tabName === 'intern' && username) {
      setInternUsername(username);
      window.history.pushState(null, '', `/interns/${username}`);
    } else if (tabName === 'general') {
      setInternUsername(null);
      window.history.pushState(null, '', '/');
    } else if (tabName === 'login') {
      setInternUsername(null);
      window.history.pushState(null, '', '/login');
    } else {
      setInternUsername(null);
      window.history.pushState(null, '', `/${tabName}`);
    }
  };

  // Listen for navigation history popstate events (e.g., browser back/forward buttons)
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path.startsWith('/interns/')) {
        const username = path.split('/')[2];
        if (username) {
          setInternUsername(username);
          setActiveTab('intern');
        }
      } else if (path === '/' || path === '') {
        setInternUsername(null);
        setActiveTab('general');
      } else if (path === '/login') {
        setInternUsername(null);
        setActiveTab('login');
      } else {
        const tab = path.substring(1);
        setInternUsername(null);
        setActiveTab(tab);
      }
    };

    window.addEventListener('popstate', handlePopState);
    handlePopState(); // Trigger initial check on load

    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Verify backend connection and load saved token session
  useEffect(() => {
    const checkAuthAndBackend = async () => {
      try {
        // Ping backend first to verify connection
        await api.get('/api/contributions');
        
        const token = localStorage.getItem('token');
        if (token) {
          try {
            const res = await api.get('/api/auth/me');
            setCurrentUser(res.data);
          } catch (err) {
            console.error('Failed to validate session token:', err);
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            setCurrentUser(null);
          }
        }
      } catch (err) {
        console.error('Failed to connect to backend:', err);
        setError(`Server is not responding. Please make sure the backend is running at ${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}`);
      } finally {
        setLoading(false);
      }
    };
    checkAuthAndBackend();
  }, []);

  const handleEditContribution = (contribution) => {
    setEditTarget(contribution);
    navigateTo('submit');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentUser(null);
    navigateTo('general');
  };

  const isInternRoute = activeTab === 'intern' && internUsername;

  // Redirect to login page if user is not logged in and not on a public intern profile
  if (!loading && !currentUser && !error && !isInternRoute && activeTab !== 'login') {
    return (
      <LoginPage 
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          navigateTo('general');
        }} 
      />
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 font-sans">
      
      {/* Header and User Switcher */}
      <Header
        currentUser={currentUser}
        onLogout={handleLogout}
        activeTab={activeTab}
        setActiveTab={navigateTo}
      />

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-6 py-8">
        
        {loading ? (
          <div className="flex flex-col items-center justify-center h-80 space-y-4">
            <div className="relative flex items-center justify-center">
              <div className="w-12 h-12 rounded-full border-t-2 border-r-2 border-indigo-500 animate-spin"></div>
              <Layers className="h-5 w-5 text-indigo-400 absolute" />
            </div>
            <p className="text-slate-400 text-sm font-semibold animate-pulse">
              Authenticating & Loading Database Seeds...
            </p>
          </div>
        ) : error ? (
          <div className="max-w-xl mx-auto my-12 bg-red-500/10 border border-red-500/20 p-6 rounded-2xl text-center space-y-4">
            <span className="text-3xl">🔌</span>
            <h3 className="text-xl font-bold text-white">Backend Connection Offline</h3>
            <p className="text-slate-400 text-sm">
              We couldn't connect to the backend server at <code className="text-indigo-400 bg-indigo-500/5 px-1.5 py-0.5 rounded font-mono">{import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}</code>.
            </p>
            <p className="text-xs text-slate-500">
              Ensure you have run <code className="bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded font-mono">npm run dev</code> or <code className="bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded font-mono">node server.js</code> inside the <code className="font-mono">backend</code> directory, and MongoDB is running.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="bg-indigo-600 hover:bg-indigo-500 font-semibold px-4 py-2.5 rounded-xl text-xs transition duration-200"
            >
              Retry Connection
            </button>
          </div>
        ) : (
          <div className="animate-fadeIn">
            {activeTab === 'general' && (
              <GeneralContributionsPage 
                currentUser={currentUser}
                onEditContribution={handleEditContribution} 
                fetchTrigger={fetchTrigger}
              />
            )}
            {activeTab === 'submit' && (
              <ContributionForm
                currentUser={currentUser}
                editTarget={editTarget}
                clearEditTarget={() => setEditTarget(null)}
                setActiveTab={navigateTo}
              />
            )}
            {activeTab === 'admin' && currentUser?.role === 'admin' && (
              <AdminDashboard
                currentUser={currentUser}
                onResolutionSuccess={() => setFetchTrigger(prev => prev + 1)}
              />
            )}
            {activeTab === 'intern' && (
              <InternProfilePage 
                currentUser={currentUser}
                internUsername={internUsername}
                onEditContribution={handleEditContribution}
                navigateTo={navigateTo}
              />
            )}
            {activeTab === 'login' && (
              <LoginPage 
                onLoginSuccess={(user) => {
                  setCurrentUser(user);
                  if (internUsername) {
                    navigateTo('intern', internUsername);
                  } else {
                    navigateTo('general');
                  }
                }} 
              />
            )}
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-600 mt-12 bg-slate-950/40">
        <p>© 2026 Kadapalla Contributions System. Developed by Antigravity AI.</p>
      </footer>
    </div>
  );
}
