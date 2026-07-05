import React from 'react';
import { Layers, User, Users, ShieldAlert, Award, FileText, LogOut } from 'lucide-react';

export default function Header({ currentUser, onLogout, activeTab, setActiveTab }) {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-900/80 border-b border-slate-800 px-6 py-4">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Logo and title */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('general')}>
          <div className="bg-gradient-to-tr from-indigo-500 to-purple-500 p-2.5 rounded-xl shadow-lg shadow-indigo-500/20">
            <Layers className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              Kadapalla Contributions
            </h1>
            <p className="text-xs text-slate-400 font-medium">Contributions Management & Review</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex space-x-1 bg-slate-950/60 p-1.5 rounded-xl border border-slate-800/80">
          <button
            onClick={() => setActiveTab('general')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
              activeTab === 'general'
                ? 'bg-slate-800 text-white shadow-md border border-slate-700/50'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>General Contributions</span>
          </button>
          
          <button
            onClick={() => setActiveTab('submit')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
              activeTab === 'submit'
                ? 'bg-slate-800 text-white shadow-md border border-slate-700/50'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Intern Workspace</span>
          </button>

          {currentUser?.role === 'admin' && (
            <button
              onClick={() => setActiveTab('admin')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                activeTab === 'admin'
                  ? 'bg-slate-800 text-white shadow-md border border-slate-700/50'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }`}
            >
              <ShieldAlert className="h-4 w-4" />
              <span>Admin Review Panel</span>
            </button>
          )}
        </nav>

        {/* User Profile and Sign Out / Sign In */}
        {currentUser ? (
          <div className="flex items-center space-x-4 bg-slate-950/40 border border-slate-800/80 px-4 py-2 rounded-2xl">
            <div className="flex items-center space-x-2.5">
              {currentUser.role === 'admin' ? (
                <div className="bg-amber-500/10 text-amber-400 p-2 rounded-xl border border-amber-500/20 shadow-md">
                  <Award className="h-4.5 w-4.5" />
                </div>
              ) : (
                <div className="bg-indigo-500/10 text-indigo-400 p-2 rounded-xl border border-indigo-500/20 shadow-md">
                  <User className="h-4.5 w-4.5" />
                </div>
              )}
              <div className="text-left hidden sm:block">
                <div className="text-[10px] uppercase font-extrabold tracking-wider text-slate-500">
                  Logged In As
                </div>
                <div className="text-xs font-bold text-slate-200 max-w-[140px] truncate" title={currentUser.name}>
                  {currentUser.name}
                </div>
              </div>
            </div>
            
            <button
              onClick={onLogout}
              className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/40 text-red-400 hover:text-red-300 p-2 rounded-xl text-xs font-bold transition duration-200 flex items-center justify-center gap-1.5 shrink-0 shadow-lg shadow-red-500/5 active:scale-95"
              title="Sign Out"
            >
              <LogOut className="h-4.5 w-4.5" />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          </div>
        ) : (
          <button
            onClick={() => setActiveTab('login')}
            className="flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs transition duration-200 shadow-lg shadow-indigo-600/10 active:scale-95"
          >
            <User className="h-4 w-4" />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
}
