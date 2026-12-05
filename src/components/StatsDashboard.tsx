'use client';

import React from 'react';
import { Users, Send, AlertOctagon, MessageCircle, Flame, ArrowUpRight } from 'lucide-react';
import { DashboardStats } from '@/lib/types';

interface StatsDashboardProps {
  stats: DashboardStats;
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
      {/* Uploaded Contacts */}
      <div className="glass-panel rounded-2xl p-4 border border-slate-700/60 shadow-lg relative overflow-hidden group hover:border-indigo-500/40 transition">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider">Contacts</span>
          <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
            <Users className="w-4 h-4" />
          </div>
        </div>
        <p className="text-2xl font-black text-white">{stats.totalContacts}</p>
        <span className="text-[10px] text-slate-400 mt-1 block">In Active Database</span>
      </div>

      {/* Sent Emails */}
      <div className="glass-panel rounded-2xl p-4 border border-slate-700/60 shadow-lg relative overflow-hidden group hover:border-emerald-500/40 transition">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider">Sent</span>
          <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <Send className="w-4 h-4" />
          </div>
        </div>
        <p className="text-2xl font-black text-emerald-400">{stats.sentEmails}</p>
        <span className="text-[10px] text-slate-400 mt-1 block">Delivered via Gmail</span>
      </div>

      {/* Failed Emails */}
      <div className="glass-panel rounded-2xl p-4 border border-slate-700/60 shadow-lg relative overflow-hidden group hover:border-rose-500/40 transition">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider">Failed</span>
          <div className="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center">
            <AlertOctagon className="w-4 h-4" />
          </div>
        </div>
        <p className="text-2xl font-black text-rose-400">{stats.failedEmails}</p>
        <span className="text-[10px] text-slate-400 mt-1 block">Bounced / Rejected</span>
      </div>

      {/* Total Replies */}
      <div className="glass-panel rounded-2xl p-4 border border-slate-700/60 shadow-lg relative overflow-hidden group hover:border-blue-500/40 transition">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider">Replies</span>
          <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
            <MessageCircle className="w-4 h-4" />
          </div>
        </div>
        <p className="text-2xl font-black text-blue-400">{stats.totalReplies}</p>
        <span className="text-[10px] text-slate-400 mt-1 block">Tracked Inbox Threads</span>
      </div>

      {/* Interested Leads */}
      <div className="glass-panel rounded-2xl p-4 border border-emerald-500/40 bg-emerald-950/20 shadow-lg relative overflow-hidden group col-span-2 md:col-span-1">
        <div className="flex items-center justify-between text-emerald-400 mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider">Interested</span>
          <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center animate-pulse">
            <Flame className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-1.5">
          <p className="text-2xl font-black text-emerald-300">{stats.interestedLeads}</p>
          {stats.sentEmails > 0 && (
            <span className="text-xs font-semibold text-emerald-400 font-mono">
              ({stats.conversionRate}%)
            </span>
          )}
        </div>
        <span className="text-[10px] text-emerald-400/80 mt-1 block font-medium">High Intent Conversions</span>
      </div>
    </div>
  );
};
