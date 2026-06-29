import React, { useState, useEffect } from 'react';
import { Send, FileText, Edit, CornerDownRight, CheckCircle2, ChevronLeft } from 'lucide-react';
import api from '../api';

export default function ContributionForm({ currentUser, editTarget, clearEditTarget, setActiveTab }) {
  const [type, setType] = useState('new'); // 'new' or 'edit'
  const [contributions, setContributions] = useState([]);
  const [selectedContributionId, setSelectedContributionId] = useState('');
  
  // Form fields
  const [title, setTitle] = useState('');
  const [proposedText, setProposedText] = useState('');
  
  // Status states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [loadError, setLoadError] = useState(null);

  // Fetch contributions list for the dropdown
  const fetchContributions = async () => {
    try {
      const res = await api.get('/api/contributions');
      setContributions(res.data);
    } catch (err) {
      console.error(err);
      setLoadError('Failed to load active contributions database. Dropdown edit options might be unavailable.');
    }
  };

  useEffect(() => {
    fetchContributions();
  }, []);

  // Handle incoming edit target from the General page
  useEffect(() => {
    if (editTarget) {
      setType('edit');
      setSelectedContributionId(editTarget._id);
      setTitle(editTarget.title);
      setProposedText(editTarget.content);
    }
  }, [editTarget]);

  // When selected contribution changes, load its data
  const handleSelectContribution = (id) => {
    setSelectedContributionId(id);
    const target = contributions.find(c => c._id === id);
    if (target) {
      setTitle(target.title);
      setProposedText(target.content);
    } else {
      setTitle('');
      setProposedText('');
    }
  };

  // Submit request
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !proposedText.trim()) {
      setError('Title and Proposed Content are required fields.');
      return;
    }

    if (type === 'edit' && !selectedContributionId) {
      setError('Please select an existing contribution to edit.');
      return;
    }

    if (!currentUser) {
      setError('No active user session detected. Please select a mock user at the top.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const body = {
        title: title.trim(),
        proposedText: proposedText.trim(),
        requestedBy: currentUser._id,
        type,
        ...(type === 'edit' && { contributionId: selectedContributionId })
      };

      await api.post('/api/verify/request', body);
      setSuccess(true);
      // Reset form
      handleReset();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setTitle('');
    setProposedText('');
    setSelectedContributionId('');
    clearEditTarget();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back to list & title */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            clearEditTarget();
            setActiveTab('general');
          }}
          className="flex items-center space-x-2 text-sm font-semibold text-indigo-400 hover:text-indigo-300 transition"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Back to General Directory</span>
        </button>
        <span className="text-xs text-slate-500 font-mono">WORKSPACE ID: 0927x-INTN</span>
      </div>

      {/* Main card */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 md:p-8 backdrop-blur-sm relative overflow-hidden">
        
        {/* Glow decoration */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl -z-10"></div>

        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white">Verification Workspace</h2>
          <p className="text-slate-400 text-sm mt-1">
            As an intern, you can draft a new document or modify an existing one. Submissions require admin approval.
          </p>
        </div>

        {/* Success Modal / Banner */}
        {success && (
          <div className="mb-8 bg-green-500/10 border border-green-500/30 text-green-300 px-6 py-6 rounded-2xl flex items-start space-x-4 animate-fadeIn">
            <CheckCircle2 className="h-6 w-6 text-green-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-lg text-white">Request Submitted Successfully!</h4>
              <p className="text-sm text-green-300/80 mt-1">
                Your draft has been routed to the pending queue. The administrator will compare the proposed text and merge the edits once approved.
              </p>
              <div className="mt-4 flex space-x-3">
                <button
                  onClick={() => setSuccess(false)}
                  className="bg-green-600/20 hover:bg-green-600/30 border border-green-500/30 text-green-200 text-xs font-bold px-4 py-2 rounded-xl transition"
                >
                  Create Another Submission
                </button>
                <button
                  onClick={() => {
                    setSuccess(false);
                    setActiveTab('general');
                  }}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-4 py-2 rounded-xl transition"
                >
                  View Directory
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Errors */}
        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-300 px-5 py-4 rounded-xl text-sm">
            <span className="font-bold">Error:</span> {error}
          </div>
        )}

        {loadError && (
          <div className="mb-6 bg-amber-500/10 border border-amber-500/20 text-amber-300 px-5 py-4 rounded-xl text-sm">
            <span className="font-bold">Warning:</span> {loadError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* 1. Toggle Type */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Submission Type</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => {
                  setType('new');
                  handleReset();
                }}
                className={`flex items-center justify-center space-x-2 py-3 px-4 rounded-xl border text-sm font-semibold transition ${
                  type === 'new'
                    ? 'bg-indigo-600/15 border-indigo-500 text-indigo-300 shadow-inner shadow-indigo-500/5'
                    : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <FileText className="h-4 w-4" />
                <span>New Contribution</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setType('edit');
                  handleReset();
                }}
                className={`flex items-center justify-center space-x-2 py-3 px-4 rounded-xl border text-sm font-semibold transition ${
                  type === 'edit'
                    ? 'bg-indigo-600/15 border-indigo-500 text-indigo-300 shadow-inner shadow-indigo-500/5'
                    : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <Edit className="h-4 w-4" />
                <span>Edit Contribution</span>
              </button>
            </div>
          </div>

          {/* 2. Choose contribution (Edit Mode Only) */}
          {type === 'edit' && (
            <div className="space-y-2 animate-slideDown">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                Select Live Document to Modify
              </label>
              <select
                value={selectedContributionId}
                onChange={(e) => handleSelectContribution(e.target.value)}
                className="w-full bg-slate-950/60 border border-slate-800/80 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm font-medium"
              >
                <option value="">-- Choose a live document --</option>
                {contributions.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* 3. Document Title */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
              {type === 'new' ? 'Document Title' : 'Proposed Title'}
            </label>
            <input
              type="text"
              placeholder="e.g. Coding Standards, Employee Portal FAQ..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-950/60 border border-slate-800/80 rounded-xl px-4 py-3 text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm font-semibold"
            />
          </div>

          {/* 4. Proposed Content */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                {type === 'new' ? 'Document Content' : 'Proposed Text Changes'}
              </label>
              {type === 'edit' && selectedContributionId && (
                <span className="text-[10px] text-amber-400 font-mono flex items-center">
                  <CornerDownRight className="h-3 w-3 mr-1" /> Overwrites live version after approval
                </span>
              )}
            </div>
            <textarea
              rows={8}
              placeholder="Write the full proposed markdown or plain text documentation here..."
              value={proposedText}
              onChange={(e) => setProposedText(e.target.value)}
              className="w-full bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm font-mono leading-relaxed"
            ></textarea>
          </div>

          {/* User ID visual indicator */}
          <div className="bg-slate-950/40 border border-slate-800/60 p-4 rounded-xl flex items-center justify-between text-xs text-slate-500">
            <span>Submitting as: <strong className="text-slate-400">{currentUser?.name}</strong></span>
            <span>Role: <strong className="text-slate-400 font-mono uppercase">{currentUser?.role}</strong></span>
          </div>

          {/* 5. Submit Button */}
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800/50 text-white font-bold px-6 py-3.5 rounded-xl transition duration-200 shadow-xl shadow-indigo-600/10 active:scale-95 text-sm"
            >
              <Send className="h-4 w-4" />
              <span>{loading ? 'Submitting Request...' : 'Submit for Verification'}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
