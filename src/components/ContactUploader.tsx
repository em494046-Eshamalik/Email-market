'use client';

import React, { useState, useRef } from 'react';
import { UploadCloud, FileSpreadsheet, CheckCircle, AlertTriangle, Trash2, Sparkles, Filter, ChevronDown } from 'lucide-react';
import { ParsedContact, FileParseResult } from '@/lib/types';

interface ContactUploaderProps {
  contacts: ParsedContact[];
  onUploadSuccess: (contacts: ParsedContact[], parseResult?: FileParseResult) => void;
  onClear: () => void;
  detectedColumns?: {
    email: string | null;
    contactName: string | null;
    businessName: string | null;
    allColumns: string[];
  };
}

export const ContactUploader: React.FC<ContactUploaderProps> = ({
  contacts,
  onUploadSuccess,
  onClear,
  detectedColumns,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [stats, setStats] = useState<{ valid: number; duplicates: number; invalid: number } | null>(null);
  const [searchFilter, setSearchFilter] = useState('');
  const [showTable, setShowTable] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = async (file: File) => {
    setUploading(true);
    setErrorMsg(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/contacts/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to process file');
      }

      setStats({
        valid: data.parseResult.validCount,
        duplicates: data.parseResult.duplicateCount,
        invalid: data.parseResult.invalidCount,
      });

      onUploadSuccess(data.parseResult.contacts.filter((c: ParsedContact) => c.isValid && !c.isDuplicate), data.parseResult);
    } catch (err: any) {
      console.error('File upload error:', err);
      setErrorMsg(err.message || 'Error uploading file');
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleLoadSample = async () => {
    setUploading(true);
    setErrorMsg(null);
    try {
      const sampleCsv = `Contact Name,Business Name,Email,Industry,Role
Sarah Jenkins,Apex Cloud Solutions,sarah.jenkins@apexcloud.io,SaaS,VP of Operations
Marcus Vance,Vanguard Logistics,marcus.v@vanguardlogistics.com,Supply Chain,Head of Growth
Elena Rostova,FinTech Pulse,elena@fintechpulse.co,Financial Services,CEO
David Chen,Nexus BioLabs,david.chen@nexusbiolabs.com,Biotechnology,Director of Strategy
Rachel Adams,Summit Digital,rachel@summitdigital.agency,Marketing Agency,Founder & Creative Director
Sarah Jenkins,Apex Cloud Solutions,sarah.jenkins@apexcloud.io,SaaS,VP of Operations
invalid-email-address,Broken Lead Corp,bad-email,Software,CTO
Carlos Gomez,Elevate Media,carlos.g@elevatemedia.net,Media & Publishing,Managing Partner`;

      const blob = new Blob([sampleCsv], { type: 'text/csv' });
      const file = new File([blob], 'sample_leads.csv', { type: 'text/csv' });
      await processFile(file);
    } catch (err: any) {
      setErrorMsg(err.message);
      setUploading(false);
    }
  };

  const filteredContacts = contacts.filter((c) => {
    const q = searchFilter.toLowerCase();
    return (
      c.email.toLowerCase().includes(q) ||
      (c.contactName && c.contactName.toLowerCase().includes(q)) ||
      (c.businessName && c.businessName.toLowerCase().includes(q))
    );
  });

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-700/60 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-indigo-400" />
            Upload File (Excel / CSV)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Auto-detects emails, business names, contact names, and cleans duplicates
          </p>
        </div>

        {contacts.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg border border-slate-700 transition"
            >
              Upload Another
            </button>
            <button
              onClick={onClear}
              className="px-3 py-1.5 bg-rose-950/40 hover:bg-rose-900/50 text-rose-300 text-xs font-medium rounded-lg border border-rose-800/40 transition flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Upload Dropzone */}
      {contacts.length === 0 ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-indigo-400 bg-indigo-500/10 scale-[1.01]'
              : 'border-slate-700 hover:border-indigo-500/50 hover:bg-slate-800/40'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex flex-col items-center">
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center mb-3 shadow-inner">
              <UploadCloud className="w-7 h-7" />
            </div>

            <p className="text-sm font-medium text-slate-200">
              {uploading ? 'Processing & Cleaning File...' : 'Click to upload or drag & drop file here'}
            </p>
            <p className="text-xs text-slate-400 mt-1">Supports .xlsx, .xls, and .csv files</p>

            <div className="mt-4 pt-4 border-t border-slate-800 flex items-center gap-3">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleLoadSample();
                }}
                disabled={uploading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 text-xs font-medium rounded-lg border border-indigo-500/30 transition shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                Load Sample Leads File
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Uploaded Info & Summary */
        <div className="space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
            onChange={handleFileChange}
            className="hidden"
          />

          {/* Stats Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60">
              <span className="text-[11px] text-slate-400 uppercase font-medium">Valid Ready Leads</span>
              <p className="text-xl font-bold text-emerald-400 mt-0.5">{contacts.length}</p>
            </div>
            {stats && (
              <>
                <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60">
                  <span className="text-[11px] text-slate-400 uppercase font-medium">Duplicates Removed</span>
                  <p className="text-xl font-bold text-amber-400 mt-0.5">{stats.duplicates}</p>
                </div>
                <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60">
                  <span className="text-[11px] text-slate-400 uppercase font-medium">Invalid Skipped</span>
                  <p className="text-xl font-bold text-rose-400 mt-0.5">{stats.invalid}</p>
                </div>
              </>
            )}
            <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60">
              <span className="text-[11px] text-slate-400 uppercase font-medium">Detected Columns</span>
              <p className="text-sm font-semibold text-indigo-300 mt-1 truncate">
                {detectedColumns?.allColumns.length || 0} columns mapped
              </p>
            </div>
          </div>

          {/* Auto-detected column pills */}
          {detectedColumns && (
            <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-400 font-medium">Auto-detected Columns:</span>
              {detectedColumns.email && (
                <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 rounded-md">
                  ✉️ Email: <strong>{detectedColumns.email}</strong>
                </span>
              )}
              {detectedColumns.contactName && (
                <span className="px-2 py-0.5 bg-blue-500/10 text-blue-300 border border-blue-500/30 rounded-md">
                  👤 Contact Name: <strong>{detectedColumns.contactName}</strong>
                </span>
              )}
              {detectedColumns.businessName && (
                <span className="px-2 py-0.5 bg-purple-500/10 text-purple-300 border border-purple-500/30 rounded-md">
                  🏢 Business Name: <strong>{detectedColumns.businessName}</strong>
                </span>
              )}
              {detectedColumns.allColumns
                .filter(
                  (c) =>
                    c !== detectedColumns.email &&
                    c !== detectedColumns.contactName &&
                    c !== detectedColumns.businessName
                )
                .map((col) => (
                  <span
                    key={col}
                    className="px-2 py-0.5 bg-slate-800 text-slate-300 border border-slate-700 rounded-md"
                  >
                    🏷️ {col}
                  </span>
                ))}
            </div>
          )}

          {/* Contacts Table Filter & View */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="relative w-64">
                <Filter className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter contacts..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="w-full bg-slate-800/80 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                onClick={() => setShowTable(!showTable)}
                className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1"
              >
                {showTable ? 'Hide Table' : 'Show Table'}
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showTable ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {showTable && (
              <div className="max-h-56 overflow-y-auto border border-slate-800 rounded-xl bg-slate-950/40">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900/80 sticky top-0 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="px-3 py-2 font-medium">Recipient Email</th>
                      <th className="px-3 py-2 font-medium">Contact Name</th>
                      <th className="px-3 py-2 font-medium">Business Name</th>
                      <th className="px-3 py-2 font-medium text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {filteredContacts.map((c, i) => (
                      <tr key={c.email + i} className="hover:bg-slate-800/40 transition">
                        <td className="px-3 py-2 font-medium text-white">{c.email}</td>
                        <td className="px-3 py-2 text-slate-400">{c.contactName || '—'}</td>
                        <td className="px-3 py-2 text-slate-400">{c.businessName || '—'}</td>
                        <td className="px-3 py-2 text-right">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-medium ${
                              c.status === 'SENT'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                                : c.status === 'FAILED'
                                ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                                : c.status === 'REPLIED'
                                ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/30'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {c.status || 'Ready'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="mt-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center gap-2 text-xs text-rose-300">
          <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
};
