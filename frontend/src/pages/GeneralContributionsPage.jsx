import React, { useState, useEffect } from 'react';
import { Search, Calendar, User, ArrowRight, FileEdit, RefreshCw, Lock } from 'lucide-react';
import api from '../api';

export default function GeneralContributionsPage({ currentUser, onEditContribution, fetchTrigger }) {
  const [contributions, setContributions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCard, setExpandedCard] = useState(null);

  const fetchContributions = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/api/contributions');
      setContributions(res.data);
    } catch (err) {
      console.error(err);
      setError('Could not connect to the backend server. Make sure the Node server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContributions();
  }, [fetchTrigger]);

  const filteredContributions = contributions.filter(item => 
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (dateStr) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateStr).toLocaleDateString(undefined, options);
  };

  return (
    <div className="space-y-6">
      {/* Intro section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white">Live Contributions Directory</h2>
          <p className="text-slate-400 mt-1">Explore live, approved documentation and resources verified by our administrators.</p>
        </div>
        <button
          onClick={fetchContributions}
          className="flex items-center space-x-2 bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition px-4 py-2 rounded-xl text-sm font-semibold self-start md:self-auto"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-500" />
        <input
          type="text"
          placeholder="Search by title, description or content keywords..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-slate-900/60 border border-slate-800/80 rounded-2xl pl-12 pr-4 py-3.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/80 transition-all font-medium"
        />
      </div>

      {/* Error state */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-300 px-6 py-5 rounded-2xl flex items-start space-x-3">
          <div className="mt-0.5 text-red-400">⚠️</div>
          <div>
            <h4 className="font-bold">Database Error</h4>
            <p className="text-sm text-red-300/80 mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Loading state */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((n) => (
            <div key={n} className="bg-slate-900/40 border border-slate-800/60 p-6 rounded-2xl space-y-4 animate-pulse">
              <div className="h-6 bg-slate-800 rounded-lg w-2/3"></div>
              <div className="space-y-2">
                <div className="h-4 bg-slate-800 rounded-lg w-full"></div>
                <div className="h-4 bg-slate-800 rounded-lg w-5/6"></div>
              </div>
              <div className="h-10 bg-slate-800 rounded-lg w-1/3 mt-4"></div>
            </div>
          ))}
        </div>
      ) : filteredContributions.length === 0 ? (
        <div className="bg-slate-900/20 border border-dashed border-slate-800 p-12 rounded-2xl text-center">
          <p className="text-slate-400 font-medium">
            {searchQuery ? 'No live contributions match your search query.' : 'No live contributions found in the system.'}
          </p>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-indigo-400 hover:text-indigo-300 font-semibold text-sm mt-2 transition"
            >
              Clear search query
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredContributions.map((contribution) => {
            const isExpanded = expandedCard === contribution._id;
            const snippet = contribution.content.length > 220 
              ? `${contribution.content.substring(0, 220)}...` 
              : contribution.content;

            return (
              <div
                key={contribution._id}
                className="group relative bg-gradient-to-b from-slate-900 to-slate-950/80 border border-slate-800/80 hover:border-indigo-500/40 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-indigo-500/5 flex flex-col justify-between"
              >
                {/* Visual hover border glow */}
                <div className="absolute inset-0 -z-10 bg-gradient-to-tr from-indigo-500/5 to-purple-500/0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <h3 className="text-xl font-bold text-white group-hover:text-indigo-200 transition-colors">
                      {contribution.title}
                    </h3>
                  </div>

                  <div className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap font-sans">
                    {isExpanded ? contribution.content : snippet}
                    {contribution.content.length > 220 && (
                      <button
                        onClick={() => setExpandedCard(isExpanded ? null : contribution._id)}
                        className="text-indigo-400 hover:text-indigo-300 font-bold ml-1.5 focus:outline-none"
                      >
                        {isExpanded ? 'Show Less' : 'Show More'}
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-400">
                  <div className="flex flex-col space-y-1">
                    <div className="flex items-center space-x-1.5">
                      <User className="h-3.5 w-3.5 text-indigo-400/80" />
                      <span className="font-semibold text-slate-300">
                        {contribution.lastUpdatedBy?.name || 'Unknown User'}
                      </span>
                    </div>
                    <div className="flex items-center space-x-1.5 text-slate-500">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>Updated {formatDate(contribution.updatedAt)}</span>
                    </div>
                  </div>

                  {currentUser && (currentUser._id === contribution.lastUpdatedBy?._id || currentUser._id === contribution.lastUpdatedBy || currentUser.role === 'admin') ? (
                    <button
                      onClick={() => onEditContribution(contribution)}
                      className="flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2.5 rounded-xl transition duration-200 shadow-lg shadow-indigo-600/20 active:scale-95"
                    >
                      <FileEdit className="h-3.5 w-3.5" />
                      <span>Request Edit</span>
                    </button>
                  ) : (
                    <div className="flex items-center space-x-1.5 bg-slate-950 border border-slate-850 px-3 py-2.5 rounded-xl text-slate-500">
                      <Lock className="h-3.5 w-3.5 text-slate-650" />
                      <span className="font-semibold">Read Only (Owner Only)</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
