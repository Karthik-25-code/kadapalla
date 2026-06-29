import React from 'react';
import { Layers, User, Users, ShieldAlert, Award, FileText } from 'lucide-react';

export default function Header({ users, currentUser, setCurrentUser, activeTab, setActiveTab }) {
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
        </nav>

        {/* User Switcher */}
        <div className="flex items-center space-x-3 bg-slate-950/40 border border-slate-800/80 px-3 py-1.5 rounded-xl">
          <div className="flex items-center space-x-2">
            {currentUser?.role === 'admin' ? (
              <div className="bg-amber-500/10 text-amber-400 p-1.5 rounded-lg border border-amber-500/20">
                <Award className="h-4 w-4" />
              </div>
            ) : (
              <div className="bg-indigo-500/10 text-indigo-400 p-1.5 rounded-lg border border-indigo-500/20">
                <User className="h-4 w-4" />
              </div>
            )}
            <div className="text-left hidden sm:block">
              <div className="text-xs text-slate-400">Acting As</div>
              <div className="text-xs font-bold text-slate-200 truncate max-w-[120px]">
                {currentUser ? currentUser.name : 'Loading...'}
              </div>
            </div>
          </div>
          
          <select
            value={currentUser?._id || ''}
            onChange={(e) => {
              const selected = users.find(u => u._id === e.target.value);
              if (selected) setCurrentUser(selected);
            }}
            className="bg-slate-900 border border-slate-700 text-xs font-semibold rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-200 cursor-pointer"
          >
            {users.map((user) => (
              <option key={user._id} value={user._id}>
                {user.role === 'admin' ? '🛡️ Admin: ' : '💻 Intern: '} {user.name.split(' ')[0]}
              </option>
            ))}
          </select>
        </div>
      </div>
    </header>
  );
}
