import React, { useState, useEffect } from 'react';
import { 
  User, Mail, Shield, BookOpen, Clock, FileText, ChevronLeft, 
  Lock, ArrowUpRight, CheckCircle2, XCircle, AlertCircle, RefreshCw, Edit2
} from 'lucide-react';
import api from '../api';

export default function InternProfilePage({ currentUser, internUsername, onEditContribution, navigateTo }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeSubTab, setActiveSubTab] = useState('live'); // 'live' or 'requests'
  const [expandedCard, setExpandedCard] = useState(null);
  const [expandedRequest, setExpandedRequest] = useState(null);

  const fetchProfileData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/api/interns/${internUsername}`);
      setProfile(res.data);
    } catch (err) {
      console.error('Failed to load profile:', err);
      setError(err.response?.data?.error || `Could not find an intern profile matching '${internUsername}'`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (internUsername) {
      fetchProfileData();
    }
  }, [internUsername]);

  const formatDate = (dateStr) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateStr).toLocaleDateString(undefined, options);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return (
          <span className="flex items-center space-x-1 bg-green-500/10 text-green-400 border border-green-500/20 px-2.5 py-1 rounded-full text-xs font-bold">
            <CheckCircle2 className="h-3 w-3" />
            <span>Approved</span>
          </span>
        );
      case 'rejected':
        return (
          <span className="flex items-center space-x-1 bg-red-500/10 text-red-400 border border-red-500/20 px-2.5 py-1 rounded-full text-xs font-bold">
            <XCircle className="h-3 w-3" />
            <span>Rejected</span>
          </span>
        );
      case 'pending':
      default:
        return (
          <span className="flex items-center space-x-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-1 rounded-full text-xs font-bold animate-pulse">
            <Clock className="h-3 w-3 animate-spin duration-3000" />
            <span>Pending Review</span>
          </span>
        );
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-80 space-y-4">
        <div className="relative flex items-center justify-center">
          <div className="w-12 h-12 rounded-full border-t-2 border-r-2 border-indigo-500 animate-spin"></div>
          <User className="h-5 w-5 text-indigo-400 absolute" />
        </div>
        <p className="text-slate-400 text-sm font-semibold animate-pulse">
          Loading Intern Portfolio Profile...
        </p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="max-w-xl mx-auto my-12 bg-slate-900/60 border border-slate-800 p-8 rounded-3xl text-center space-y-6 backdrop-blur-md">
        <span className="text-4xl text-red-400 block">🕵️‍♂️</span>
        <h3 className="text-xl font-bold text-white">Profile Not Found</h3>
        <p className="text-slate-400 text-sm">{error || "The requested intern could not be found."}</p>
        <div className="flex justify-center space-x-4 pt-2">
          <button
            onClick={() => navigateTo('general')}
            className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-4 py-2.5 rounded-xl text-xs transition duration-200"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Back to Directory</span>
          </button>
          <button
            onClick={() => window.location.reload()}
            className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-4 py-2.5 rounded-xl text-xs transition duration-200"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  const { user, contributions, verificationRequests } = profile;
  const isOwner = currentUser && currentUser._id === user._id;
  const isAdmin = currentUser && currentUser.role === 'admin';
  const canEdit = isOwner || isAdmin;

  // Calculate stats
  const pendingCount = verificationRequests.filter(r => r.status === 'pending').length;
  const approvedRequestsCount = verificationRequests.filter(r => r.status === 'approved').length;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      
      {/* Back button and profile header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigateTo('general')}
          className="flex items-center space-x-2 text-sm font-semibold text-indigo-400 hover:text-indigo-300 transition"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Back to General Directory</span>
        </button>
        <span className="text-xs text-slate-500 font-mono">PORTFOLIO PATH: /interns/{internUsername}</span>
      </div>

      {/* Intern Info Card */}
      <div className="relative bg-gradient-to-tr from-slate-900 to-slate-950 border border-slate-800/80 rounded-3xl p-6 md:p-8 overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl -z-10"></div>
        <div className="absolute bottom-0 left-1/3 w-60 h-60 bg-purple-500/5 rounded-full blur-3xl -z-10"></div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center space-x-5">
            <div className="h-16 w-16 md:h-20 md:w-20 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-indigo-600/20">
              {user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center space-x-2.5">
                <h2 className="text-2xl md:text-3xl font-black text-white">{user.name}</h2>
                <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md">
                  {user.role}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs text-slate-400 font-semibold">
                <span className="flex items-center space-x-1.5">
                  <Mail className="h-3.5 w-3.5 text-slate-500" />
                  <span>{user.email}</span>
                </span>
                <span className="hidden sm:inline text-slate-600">|</span>
                <span className="flex items-center space-x-1.5">
                  <Shield className="h-3.5 w-3.5 text-slate-500" />
                  <span>Intern ID: {user._id.substring(user._id.length - 8).toUpperCase()}</span>
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={fetchProfileData}
            className="flex items-center space-x-2 bg-slate-900/60 border border-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-800 transition px-3.5 py-2 rounded-xl text-xs font-bold"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh Portfolio</span>
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-8 border-t border-slate-800/80">
          <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-2xl text-center space-y-1">
            <span className="text-2xl font-black text-white">{contributions.length}</span>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-extrabold">Live Contributions</p>
          </div>
          <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-2xl text-center space-y-1">
            <span className="text-2xl font-black text-indigo-400">{verificationRequests.length}</span>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-extrabold">Total Submissions</p>
          </div>
          <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-2xl text-center space-y-1">
            <span className="text-2xl font-black text-amber-400">{pendingCount}</span>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-extrabold">Pending Verification</p>
          </div>
          <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-2xl text-center space-y-1">
            <span className="text-2xl font-black text-green-400">{approvedRequestsCount}</span>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-extrabold">Approved Requests</p>
          </div>
        </div>
      </div>

      {/* Guest Notice */}
      {!currentUser && (
        <div className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3 text-center sm:text-left">
            <div className="bg-indigo-500/10 text-indigo-400 p-2.5 rounded-xl border border-indigo-500/25">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">Guest Viewing Mode</h4>
              <p className="text-xs text-slate-400 mt-0.5">You are viewing this portfolio publicly. To make changes or request edits, sign in.</p>
            </div>
          </div>
          <button
            onClick={() => navigateTo('login')}
            className="flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition duration-200 whitespace-nowrap"
          >
            <span>Sign In to Portal</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main Tabs */}
      <div className="space-y-6">
        <div className="flex border-b border-slate-900">
          <button
            onClick={() => setActiveSubTab('live')}
            className={`flex items-center space-x-2 pb-4 px-4 font-bold text-sm border-b-2 transition-all ${
              activeSubTab === 'live'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Live Contributions ({contributions.length})</span>
          </button>
          
          <button
            onClick={() => setActiveSubTab('requests')}
            className={`flex items-center space-x-2 pb-4 px-4 font-bold text-sm border-b-2 transition-all ${
              activeSubTab === 'requests'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>Verification Requests ({verificationRequests.length})</span>
          </button>
        </div>

        {/* Live Contributions List */}
        {activeSubTab === 'live' && (
          <div className="space-y-6">
            {contributions.length === 0 ? (
              <div className="bg-slate-900/20 border border-dashed border-slate-800 p-12 rounded-3xl text-center">
                <p className="text-slate-400 font-medium">No live approved contributions exist for this intern yet.</p>
                {canEdit && (
                  <button
                    onClick={() => navigateTo('submit')}
                    className="mt-4 inline-flex items-center space-x-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition duration-200"
                  >
                    <span>Draft New Document</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {contributions.map((contribution) => {
                  const isExpanded = expandedCard === contribution._id;
                  const snippet = contribution.content.length > 200 
                    ? `${contribution.content.substring(0, 200)}...` 
                    : contribution.content;

                  return (
                    <div
                      key={contribution._id}
                      className="group relative bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800/80 hover:border-indigo-500/30 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-0.5 flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <h3 className="text-lg font-bold text-white group-hover:text-indigo-200 transition-colors">
                          {contribution.title}
                        </h3>
                        <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap font-sans">
                          {isExpanded ? contribution.content : snippet}
                          {contribution.content.length > 200 && (
                            <button
                              onClick={() => setExpandedCard(isExpanded ? null : contribution._id)}
                              className="text-indigo-400 hover:text-indigo-300 font-bold ml-1.5 focus:outline-none text-xs"
                            >
                              {isExpanded ? 'Show Less' : 'Show More'}
                            </button>
                          )}
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-slate-800/60 flex items-center justify-between gap-4 text-[10px] text-slate-500">
                        <span className="font-mono">Updated {formatDate(contribution.updatedAt)}</span>
                        
                        {canEdit ? (
                          <button
                            onClick={() => onEditContribution(contribution)}
                            className="flex items-center space-x-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3 py-2 rounded-xl transition duration-200"
                          >
                            <Edit2 className="h-3 w-3" />
                            <span>Edit Blog</span>
                          </button>
                        ) : (
                          <div className="flex items-center space-x-1.5 bg-slate-950 border border-slate-850 px-2.5 py-1.5 rounded-lg text-slate-500">
                            <Lock className="h-3 w-3 text-slate-600" />
                            <span>Read Only (Owner Only)</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Verification Requests List */}
        {activeSubTab === 'requests' && (
          <div className="space-y-4">
            {verificationRequests.length === 0 ? (
              <div className="bg-slate-900/20 border border-dashed border-slate-800 p-12 rounded-3xl text-center">
                <p className="text-slate-400 font-medium">No verification requests have been submitted by this intern.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {verificationRequests.map((request) => {
                  const isExpanded = expandedRequest === request._id;
                  const targetDoc = request.contributionId;

                  return (
                    <div 
                      key={request._id}
                      className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 hover:border-slate-700/60 transition-all"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <h4 className="font-bold text-white text-base">{request.title}</h4>
                            <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                              request.type === 'new' 
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                            }`}>
                              {request.type === 'new' ? 'New Post' : 'Revision'}
                            </span>
                          </div>
                          <div className="flex items-center space-x-1.5 text-xs text-slate-500">
                            <span>Submitted {formatDate(request.createdAt)}</span>
                            {request.type === 'edit' && targetDoc && (
                              <>
                                <span>•</span>
                                <span className="text-indigo-400 font-semibold">Editing live doc: {targetDoc.title}</span>
                              </>
                            )}
                          </div>
                        </div>
                        <div className="self-start sm:self-auto">
                          {getStatusBadge(request.status)}
                        </div>
                      </div>

                      {/* Expandable Proposed Content Preview */}
                      <div className="mt-4">
                        <button
                          onClick={() => setExpandedRequest(isExpanded ? null : request._id)}
                          className="text-xs text-indigo-400 hover:text-indigo-300 font-bold flex items-center space-x-1"
                        >
                          <span>{isExpanded ? 'Hide Details' : 'View Proposed Text'}</span>
                          <span className="text-[10px] text-slate-500 font-normal">({request.proposedText.length} characters)</span>
                        </button>

                        {isExpanded && (
                          <div className="mt-3 p-4 bg-slate-950/80 border border-slate-850 rounded-xl space-y-3 animate-slideDown">
                            {request.type === 'edit' && targetDoc && (
                              <div className="text-xs space-y-1 border-b border-slate-900 pb-3">
                                <span className="font-bold text-slate-400 uppercase tracking-wider text-[9px]">Original Live Text Snippet:</span>
                                <p className="text-slate-500 font-mono line-clamp-3 overflow-hidden text-[11px] whitespace-pre-wrap bg-slate-900/30 p-2 rounded">
                                  {targetDoc.content}
                                </p>
                              </div>
                            )}
                            <div className="text-xs space-y-1">
                              <span className="font-bold text-indigo-400 uppercase tracking-wider text-[9px]">
                                {request.type === 'new' ? 'Drafted Content:' : 'Proposed Revised Text:'}
                              </span>
                              <pre className="text-slate-200 font-mono text-[11px] whitespace-pre-wrap bg-slate-900/50 p-3 rounded-lg border border-slate-800 leading-relaxed max-h-80 overflow-y-auto">
                                {request.proposedText}
                              </pre>
                            </div>
                          </div>
                        )}
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
}
