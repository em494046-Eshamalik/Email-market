'use client';

import React, { useState, useEffect } from 'react';
import OutreachConsole from '@/components/OutreachConsole';

export default function Page() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-slate-400 gap-3"
        suppressHydrationWarning
      >
        <div className="w-9 h-9 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-semibold tracking-wide text-slate-300">
          Loading AI Email Outreach Console...
        </span>
      </div>
    );
  }

  return <OutreachConsole />;
}
