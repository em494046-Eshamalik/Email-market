'use client';

import React, { useState } from 'react';
import { MessageSquare, RefreshCw, Sparkles, CheckCircle2, XCircle, HelpCircle, ExternalLink, Filter, Calendar } from 'lucide-react';
import { EmailReply, ReplyClassification } from '@/lib/types';

interface ReplyMonitorProps {
  replies: EmailReply[];
  onSyncReplies: () => Promise<void>;
  syncing: boolean;
  onSelectReply?: (reply: EmailReply) => void;
}

export const ReplyMonitor: React.FC<ReplyMonitorProps> = ({
  replies,
  onSyncReplies,
  syncing,
  onSelectReply,
}) => {
  const [filter, setFilter] = useState<ReplyClassification | 'ALL'>('ALL');
  const [selectedReply, setSelectedReply] = useState<EmailReply | null>(null);

  const filteredReplies = replies.filter((r) => {
    if (filter === 'ALL') return true;
    return r.classification === filter;
  });

  const interestedCount = replies.filter((r) => r.classification === 'INTERESTED').length;
  const notInterestedCount = replies.filter((r) => r.classification === 'NOT_INTERESTED').length;
  const reviewCount = replies.filter((r) => r.classification === 'NEEDS_REVIEW').length;

  const handleOpenDetail = (reply: EmailReply) => {
    setSelectedReply(reply);
    if (onSelectReply) onSelectReply(reply);
  };

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-700/60 shadow-xl space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-indigo-400" />
            AI Reply Monitoring & Classification
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Monitors incoming responses and automatically classifies intent with AI
          </p>
        </div>

        <button
          onClick={onSyncReplies}
          disabled={syncing}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white text-xs font-semibold rounded-xl shadow-md transition active:scale-95 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? 'Checking Gmail for Replies...' : 'Sync Replies from Gmail'}
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setFilter('ALL')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
            filter === 'ALL'
              ? 'bg-slate-700 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          All Replies ({replies.length})
        </button>

        <button
          onClick={() => setFilter('INTERESTED')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 ${
            filter === 'INTERESTED'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
              : 'text-emerald-400/80 hover:bg-emerald-500/10'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          Interested ({interestedCount})
        </button>

        <button
          onClick={() => setFilter('NOT_INTERESTED')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 ${
            filter === 'NOT_INTERESTED'
              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm'
              : 'text-rose-400/80 hover:bg-rose-500/10'
          }`}
        >
          <XCircle className="w-3.5 h-3.5" />
          Not Interested ({notInterestedCount})
        </button>

        <button
          onClick={() => setFilter('NEEDS_REVIEW')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 ${
            filter === 'NEEDS_REVIEW'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
              : 'text-amber-400/80 hover:bg-amber-500/10'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          Needs Review ({reviewCount})
        </button>
      </div>

      {/* Replies Feed */}
      {filteredReplies.length === 0 ? (
        <div className="text-center py-10 px-4 rounded-xl border border-slate-800 bg-slate-950/40">
          <MessageSquare className="w-8 h-8 text-slate-600 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-300">No replies in this category yet</p>
          <p className="text-xs text-slate-500 mt-1">
            Click "Sync Replies from Gmail" to check for new inbound prospect responses.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredReplies.map((reply) => {
            const isPositive = reply.classification === 'INTERESTED';
            const isNegative = reply.classification === 'NOT_INTERESTED';

            return (
              <div
                key={reply.id}
                onClick={() => handleOpenDetail(reply)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  isPositive
                    ? 'bg-emerald-950/20 border-emerald-500/30 hover:border-emerald-500/60'
                    : isNegative
                    ? 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                    : 'bg-amber-950/20 border-amber-500/30 hover:border-amber-500/60'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider ${
                        isPositive
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : isNegative
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      }`}
                    >
                      {isPositive && <Sparkles className="w-3 h-3 text-emerald-400" />}
                      {isNegative && <XCircle className="w-3 h-3 text-rose-400" />}
                      {!isPositive && !isNegative && <HelpCircle className="w-3 h-3 text-amber-400" />}
                      {reply.classification.replace('_', ' ')}
                    </span>

                    <h4 className="text-sm font-semibold text-white">
                      {reply.senderName || reply.senderEmail}
                    </h4>
                    <span className="text-xs text-slate-400 font-mono hidden md:inline">
                      &lt;{reply.senderEmail}&gt;
                    </span>
                  </div>

                  <span className="text-[11px] text-slate-500 flex items-center gap-1" suppressHydrationWarning>
                    <Calendar className="w-3 h-3" />
                    {new Date(reply.receivedAt).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                <p className="text-xs font-medium text-slate-300 mb-1">
                  Subject: <span className="text-white">{reply.subject}</span>
                </p>

                <p className="text-xs text-slate-300 line-clamp-2 italic bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/80">
                  "{reply.snippet}"
                </p>

                {reply.reasoning && (
                  <p className="text-[11px] text-slate-400 mt-2 flex items-center gap-1.5">
                    <span className="text-indigo-400 font-semibold">AI Analysis:</span>
                    <span>{reply.reasoning}</span>
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Reply Detail Modal */}
      {selectedReply && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-6 shadow-2xl relative text-slate-200">
            <button
              onClick={() => setSelectedReply(null)}
              className="absolute right-4 top-4 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              ✕
            </button>

            <div className="flex items-center gap-2 mb-3">
              <span
                className={`px-2.5 py-0.5 rounded-md text-xs font-bold uppercase tracking-wider ${
                  selectedReply.classification === 'INTERESTED'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : selectedReply.classification === 'NOT_INTERESTED'
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                }`}
              >
                {selectedReply.classification.replace('_', ' ')}
              </span>
              <span className="text-xs text-slate-400 font-medium">Thread Details</span>
            </div>

            <h3 className="text-base font-bold text-white mb-1">{selectedReply.subject}</h3>
            <p className="text-xs text-slate-400 font-mono mb-4">
              From: {selectedReply.senderName ? `${selectedReply.senderName} ` : ''}&lt;{selectedReply.senderEmail}&gt;
            </p>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto font-sans mb-4">
              {selectedReply.fullBody || selectedReply.snippet}
            </div>

            {selectedReply.reasoning && (
              <div className="p-3 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300 mb-4">
                <strong>AI Classification Logic:</strong> {selectedReply.reasoning}
              </div>
            )}

            <div className="flex justify-between items-center pt-3 border-t border-slate-800">
              <a
                href={`https://mail.google.com/mail/u/0/#search/${encodeURIComponent(selectedReply.senderEmail)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition"
              >
                <ExternalLink className="w-3.5 h-3.5 text-indigo-400" />
                Open Thread in Gmail
              </a>

              <button
                onClick={() => setSelectedReply(null)}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
