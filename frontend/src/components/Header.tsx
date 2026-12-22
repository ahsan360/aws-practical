'use client';

import React from 'react';
import { CheckSquare, Server } from 'lucide-react';

interface HeaderProps {
  apiStatus: 'checking' | 'online' | 'offline';
}

export const Header: React.FC<HeaderProps> = ({ apiStatus }) => {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-sm">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Tasks</h1>
            <p className="text-xs text-slate-500 font-medium">Production-Ready Full-Stack Architecture</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
              apiStatus === 'online'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : apiStatus === 'offline'
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : 'bg-slate-100 text-slate-600 border-slate-200'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                apiStatus === 'online'
                  ? 'bg-emerald-500 animate-pulse'
                  : apiStatus === 'offline'
                  ? 'bg-rose-500'
                  : 'bg-slate-400'
              }`}
            />
            <Server className="w-3.5 h-3.5" />
            <span>
              {apiStatus === 'online'
                ? 'API Connected'
                : apiStatus === 'offline'
                ? 'API Disconnected'
                : 'Checking API...'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
