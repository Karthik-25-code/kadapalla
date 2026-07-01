import React, { useState, useEffect } from 'react';
import { Layers, Mail, Key, Shield, User, Lock, AlertCircle, ArrowRight } from 'lucide-react';
import api from '../api';

export default function LoginPage({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [users, setUsers] = useState([]);
  
  // Loading & error status
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch mock users list to build demo login helper cards
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await api.get('/api/users');
        setUsers(res.data);
      } catch (err) {
        console.error('Failed to fetch mock users:', err);
      } finally {
        setFetchLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const handleDemoSelect = (userEmail) => {
    setEmail(userEmail);
    setPassword('password123'); // Standard password for all seeded users
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await api.post('/api/auth/login', {
        email: email.trim(),
        password: password.trim()
      });
      
      const { token, user } = res.data;
      
      // Store token and details in localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      // Callback to app parent
      onLoginSuccess(user);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Invalid credentials or server connection issue.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center px-6 py-12 relative overflow-hidden font-sans">
      
      {/* Dynamic background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl -z-10 animate-pulse duration-[6000ms]"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl -z-10 animate-pulse duration-[8000ms]"></div>

      {/* Main card */}
      <div className="max-w-md w-full bg-slate-900/60 border border-slate-800/80 p-8 rounded-3xl backdrop-blur-md shadow-2xl relative space-y-6">
        
        {/* Header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="bg-gradient-to-tr from-indigo-500 to-purple-500 p-3 rounded-2xl shadow-xl shadow-indigo-500/20">
            <Layers className="h-7 w-7 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-black bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              Kadapalla Portal
            </h2>
            <p className="text-xs text-slate-400 font-semibold mt-1">
              Contributions Management & Verification
            </p>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-300 px-4 py-3 rounded-xl text-xs flex items-center space-x-2 animate-fadeIn">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Mail className="h-3 w-3 text-indigo-400" /> Email Address
            </label>
            <input
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950/60 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-3 text-sm font-semibold transition"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Lock className="h-3 w-3 text-indigo-400" /> Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-950/60 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-3 text-sm font-semibold transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800/50 text-white font-bold py-3.5 rounded-xl transition duration-200 shadow-xl shadow-indigo-600/10 flex items-center justify-center space-x-2 text-sm"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex items-center justify-center py-2">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-800"></div>
          </div>
          <span className="relative bg-slate-900 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Or Click to Autocomplete
          </span>
        </div>

        {/* Demo Cards Section */}
        <div className="space-y-2.5">
          {fetchLoading ? (
            <div className="flex justify-center py-3">
              <div className="w-6 h-6 rounded-full border-t-2 border-indigo-500 animate-spin"></div>
            </div>
          ) : users.length === 0 ? (
            <p className="text-[10px] text-center text-slate-500 italic">No users found. Please restart backend to seed DB.</p>
          ) : (
            <div className="grid grid-cols-1 gap-2">
              {users.map((u) => {
                const isAdmin = u.role === 'admin';
                return (
                  <button
                    key={u._id}
                    type="button"
                    onClick={() => handleDemoSelect(u.email || `${u.name.split(' ')[0].toLowerCase()}@example.com`)}
                    className="w-full text-left p-3 rounded-xl border border-slate-800 bg-slate-950/30 hover:bg-slate-900 hover:border-slate-700 transition flex items-center justify-between group"
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      {isAdmin ? (
                        <div className="bg-amber-500/10 text-amber-400 p-2 rounded-lg border border-amber-500/20 shrink-0">
                          <Shield className="h-3.5 w-3.5" />
                        </div>
                      ) : (
                        <div className="bg-indigo-500/10 text-indigo-400 p-2 rounded-lg border border-indigo-500/20 shrink-0">
                          <User className="h-3.5 w-3.5" />
                        </div>
                      )}
                      <div className="text-xs truncate">
                        <div className="font-bold text-slate-200 group-hover:text-white transition">
                          {u.name}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate">
                          {u.email || `${u.name.split(' ')[0].toLowerCase()}@example.com`}
                        </div>
                      </div>
                    </div>
                    <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md tracking-wider shrink-0 bg-slate-800 text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                      {u.role}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* Footer */}
      <div className="text-center text-[10px] text-slate-600 mt-8 space-y-1">
        <p>© 2026 Kadapalla Contributions System. Developed by Antigravity AI.</p>
        <p className="font-mono">Demo Password: <span className="text-indigo-400">password123</span></p>
      </div>

    </div>
  );
}
