import React, { useState, useEffect } from 'react';
import ReactDiffViewer from 'react-diff-viewer-continued';
import { 
  ShieldCheck, 
  FileDiff, 
  User, 
  Clock, 
  CheckCircle, 
  XCircle, 
  HelpCircle, 
  ChevronRight,
  Eye,
  Columns,
  Maximize2,
  Minimize2
} from 'lucide-react';
import api from '../api';

export default function AdminDashboard({ currentUser, onResolutionSuccess }) {
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  
  // Loading & status
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState(null);

  // Viewer options
  const [splitView, setSplitView] = useState(true);
  const [isMaximized, setIsMaximized] = useState(false);

  const fetchPendingRequests = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/api/admin/requests');
      const data = res.data;
      setRequests(data);
      
      // Keep selection if it's still in the list, otherwise clear it
      if (selectedRequest) {
        const stillPending = data.find(r => r._id === selectedRequest._id);
        if (!stillPending) setSelectedRequest(null);
      }
    } catch (err) {
      console.error(err);
      setError('Could not connect to the backend server. Make sure the Node server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser?.role === 'admin') {
      fetchPendingRequests();
    }
  }, [currentUser]);

  // Handle resolution action (approve/reject)
  const handleResolve = async (id, status) => {
    if (!currentUser || currentUser.role !== 'admin') {
      setActionError('Access Denied. You must be authenticated as an Admin.');
      return;
    }

    setActionLoading(true);
    setActionError(null);

    try {
      await api.patch(`/api/admin/requests/${id}/resolve`, {
        status,
        resolverId: currentUser._id
      });

      // Success callback to trigger general page refresh
      onResolutionSuccess();
      setSelectedRequest(null);
      await fetchPendingRequests();
    } catch (err) {
      console.error(err);
      setActionError(err.response?.data?.error || err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    const options = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateStr).toLocaleDateString(undefined, options);
  };

  // If user is not an admin, show a gorgeous lock screen
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto my-12 text-center space-y-6">
        <div className="mx-auto w-24 h-24 bg-amber-500/10 border border-amber-500/25 text-amber-500 rounded-full flex items-center justify-center shadow-lg shadow-amber-500/5 animate-pulse">
          <ShieldCheck className="h-12 w-12" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-extrabold text-white">Administrator Verification Required</h2>
          <p className="text-slate-400 text-sm max-w-sm mx-auto">
            This module is restricted to administrators. Switch your role to **Charlie Admin** in the header to audit pending contributions.
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl inline-block text-xs text-slate-500 font-mono">
          SUID: RESTRICTED_NODE_AUTH
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
          Admin Audit Console
        </h2>
        <p className="text-slate-400 mt-1">Audit draft revisions side-by-side and publish approved content directly to live production.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Request List (4/12 width) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Pending Requests</span>
              <span className="bg-slate-800 text-slate-300 text-xs px-2.5 py-0.5 rounded-full font-bold">
                {requests.length} Requests
              </span>
            </div>

            {loading ? (
              <div className="space-y-3 pt-2">
                {[1, 2].map((n) => (
                  <div key={n} className="h-16 bg-slate-800/40 border border-slate-800/60 rounded-xl animate-pulse"></div>
                ))}
              </div>
            ) : requests.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-slate-800 rounded-xl mt-2">
                <p className="text-slate-500 text-sm font-medium">All queues are clear!</p>
                <p className="text-xs text-slate-600 mt-0.5">No verification requests pending.</p>
              </div>
            ) : (
              <div className="space-y-2 mt-2 max-h-[580px] overflow-y-auto pr-1">
                {requests.map((reqItem) => {
                  const isSelected = selectedRequest?._id === reqItem._id;
                  return (
                    <button
                      key={reqItem._id}
                      onClick={() => {
                        setSelectedRequest(reqItem);
                        setActionError(null);
                      }}
                      className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-center justify-between group ${
                        isSelected
                          ? 'bg-indigo-600/10 border-indigo-500 shadow-md shadow-indigo-500/5'
                          : 'bg-slate-950/40 border-slate-800/80 hover:bg-slate-900/40 hover:border-slate-700'
                      }`}
                    >
                      <div className="space-y-1.5 min-w-0 pr-2">
                        <div className="flex items-center space-x-2">
                          <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md ${
                            reqItem.type === 'edit'
                              ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                              : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          }`}>
                            {reqItem.type}
                          </span>
                          <span className="text-xs text-slate-500 font-mono">
                            {formatDate(reqItem.createdAt)}
                          </span>
                        </div>
                        <h4 className="font-bold text-slate-200 text-sm truncate group-hover:text-white transition-colors">
                          {reqItem.title}
                        </h4>
                        <div className="flex items-center space-x-1 text-slate-500 text-xs truncate">
                          <User className="h-3 w-3" />
                          <span>{reqItem.requestedBy?.name}</span>
                        </div>
                      </div>
                      <ChevronRight className={`h-4 w-4 shrink-0 transition-transform ${
                        isSelected ? 'text-indigo-400 translate-x-0.5' : 'text-slate-600 group-hover:text-slate-400'
                      }`} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Diff Comparison (8/12 width) */}
        <div className="lg:col-span-8">
          {selectedRequest ? (
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-6 backdrop-blur-sm">
              {/* Selected header details */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800/80 pb-5 gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">
                    Verification ID: {selectedRequest._id}
                  </span>
                  <h3 className="text-2xl font-extrabold text-white">{selectedRequest.title}</h3>
                  <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-slate-400">
                    <span className="flex items-center space-x-1.5">
                      <User className="h-3.5 w-3.5 text-indigo-400/80" />
                      <span className="font-medium text-slate-300">{selectedRequest.requestedBy?.name}</span>
                    </span>
                    <span className="flex items-center space-x-1.5">
                      <Clock className="h-3.5 w-3.5 text-slate-500" />
                      <span>Submitted: {formatDate(selectedRequest.createdAt)}</span>
                    </span>
                  </div>
                </div>

                {/* Diff controls & Maximize */}
                <div className="flex items-center space-x-2 self-start sm:self-auto">
                  <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                    <button
                      type="button"
                      onClick={() => setSplitView(true)}
                      className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-bold transition ${
                        splitView 
                          ? 'bg-slate-800 text-white border border-slate-700/50' 
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Columns className="h-3.5 w-3.5" />
                      <span>Split</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSplitView(false)}
                      className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-bold transition ${
                        !splitView 
                          ? 'bg-slate-800 text-white border border-slate-700/50' 
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Unified</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsMaximized(true)}
                    className="bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-450 hover:text-white p-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shrink-0 shadow shadow-slate-950/20 active:scale-95"
                    title="Maximize View"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Maximize</span>
                  </button>
                </div>
              </div>

              {/* Action error banner */}
              {actionError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-300 px-5 py-4 rounded-xl text-sm">
                  <span className="font-bold">Execution Failed:</span> {actionError}
                </div>
              )}

              {/* Text Diff Content */}
              <div className="space-y-2">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                  Revision Review (Original vs Proposed)
                </span>
                
                <div className="border border-slate-800/80 rounded-xl overflow-x-auto bg-slate-950/40 p-1 diff-viewer-container">
                  <ReactDiffViewer
                    oldValue={selectedRequest.originalText || ''}
                    newValue={selectedRequest.proposedText}
                    splitView={splitView}
                    leftTitle={selectedRequest.type === 'edit' ? 'Live Current Version' : 'Original Draft (Empty)'}
                    rightTitle="Proposed Revisions"
                    useDarkTheme={true}
                    styles={{
                      variables: {
                        dark: {
                          diffViewerBackground: '#090d16',
                          addedBackground: '#064e3b50',
                          addedColor: '#34d399',
                          removedBackground: '#7f1d1d50',
                          removedColor: '#f87171',
                          wordAddedBackground: '#065f46a0',
                          wordRemovedBackground: '#991b1ba0',
                        }
                      },
                      line: {
                        padding: '6px 8px',
                      }
                    }}
                  />
                </div>
              </div>

              {/* Resolution Action buttons */}
              <div className="pt-4 border-t border-slate-850 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-xs text-slate-500 font-medium">
                  {selectedRequest.type === 'edit' 
                    ? 'Approving replaces the contents of the live document.' 
                    : 'Approving publishes this as a new document in the directory.'}
                </div>
                
                <div className="flex space-x-3 self-end sm:self-auto">
                  <button
                    onClick={() => handleResolve(selectedRequest._id, 'rejected')}
                    disabled={actionLoading}
                    className="flex items-center space-x-2 bg-red-950/30 border border-red-500/30 hover:border-red-500 hover:bg-red-500/10 disabled:opacity-50 text-red-400 font-bold px-5 py-3 rounded-xl transition duration-200 active:scale-95 text-sm"
                  >
                    <XCircle className="h-4 w-4" />
                    <span>Reject Revision</span>
                  </button>

                  <button
                    onClick={() => handleResolve(selectedRequest._id, 'approved')}
                    disabled={actionLoading}
                    className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800/50 disabled:opacity-50 text-white font-bold px-6 py-3 rounded-xl transition duration-200 shadow-lg shadow-emerald-600/10 active:scale-95 text-sm"
                  >
                    <CheckCircle className="h-4 w-4" />
                    <span>Approve & Publish</span>
                  </button>
                </div>
              </div>

            </div>
          ) : (
            <div className="bg-slate-900/20 border border-dashed border-slate-800 rounded-2xl h-80 flex flex-col items-center justify-center text-center p-6">
              <FileDiff className="h-10 w-10 text-slate-700 mb-3 animate-pulse" />
              <p className="text-slate-400 font-semibold">No revision selected</p>
              <p className="text-slate-600 text-xs mt-1 max-w-xs">
                Select a pending verification request from the left-hand column to load code comparisons and resolve changes.
              </p>
            </div>
          )}
        </div>

      </div>

      {/* Maximize Fullscreen Overlay */}
      {isMaximized && selectedRequest && (
        <div className="fixed inset-0 z-50 bg-slate-950/98 flex flex-col p-6 animate-fadeIn overflow-hidden">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-900 pb-4 mb-4 gap-4 text-left">
            <div>
              <div className="flex items-center space-x-2">
                <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-md ${
                  selectedRequest.type === 'edit'
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                    : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                }`}>
                  {selectedRequest.type}
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  ID: {selectedRequest._id}
                </span>
              </div>
              <h3 className="text-xl font-bold text-white mt-1">{selectedRequest.title}</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Submitted by: <span className="font-semibold text-slate-300">{selectedRequest.requestedBy?.name}</span>
              </p>
            </div>

            {/* Controls */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Diff type toggle */}
              <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
                <button
                  type="button"
                  onClick={() => setSplitView(true)}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-bold transition ${
                    splitView 
                      ? 'bg-slate-800 text-white' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Columns className="h-3.5 w-3.5" />
                  <span>Split</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSplitView(false)}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-bold transition ${
                    !splitView 
                      ? 'bg-slate-800 text-white' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Unified</span>
                </button>
              </div>

              {/* Action Buttons inside maximized overlay */}
              <div className="flex space-x-2 bg-slate-900/50 p-1 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    handleResolve(selectedRequest._id, 'rejected');
                    setIsMaximized(false);
                  }}
                  disabled={actionLoading}
                  className="flex items-center space-x-1 px-3 py-1.5 bg-red-950/20 hover:bg-red-950/40 text-red-400 border border-red-500/20 hover:border-red-500/40 rounded-lg text-xs font-bold transition"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  <span>Reject</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleResolve(selectedRequest._id, 'approved');
                    setIsMaximized(false);
                  }}
                  disabled={actionLoading}
                  className="flex items-center space-x-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition"
                >
                  <CheckCircle className="h-3.5 w-3.5" />
                  <span>Approve & Publish</span>
                </button>
              </div>

              {/* Exit Fullscreen */}
              <button
                type="button"
                onClick={() => setIsMaximized(false)}
                className="bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white p-2 rounded-xl text-xs font-bold border border-slate-800 hover:border-slate-700 transition flex items-center justify-center gap-1.5 shadow-md active:scale-95"
                title="Exit Fullscreen"
              >
                <Minimize2 className="h-4 w-4" />
                <span>Minimize</span>
              </button>
            </div>
          </div>

          {/* Large Scrollable Diff Content */}
          <div className="flex-grow overflow-auto border border-slate-900 rounded-2xl bg-slate-950 p-1 diff-viewer-container max-w-full">
            <ReactDiffViewer
              oldValue={selectedRequest.originalText || ''}
              newValue={selectedRequest.proposedText}
              splitView={splitView}
              leftTitle={selectedRequest.type === 'edit' ? 'Live Current Version' : 'Original Draft (Empty)'}
              rightTitle="Proposed Revisions"
              useDarkTheme={true}
              styles={{
                variables: {
                  dark: {
                    diffViewerBackground: '#090d16',
                    addedBackground: '#064e3b50',
                    addedColor: '#34d399',
                    removedBackground: '#7f1d1d50',
                    removedColor: '#f87171',
                    wordAddedBackground: '#065f46a0',
                    wordRemovedBackground: '#991b1ba0',
                  }
                },
                line: {
                  padding: '8px 12px',
                }
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
