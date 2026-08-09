import React from 'react';
import { Building2, FileText, HelpCircle, History } from 'lucide-react';

interface HeaderProps {
  activeTab: 'uploader' | 'history' | 'guidelines';
  setActiveTab: (tab: 'uploader' | 'history' | 'guidelines') => void;
  historyCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  historyCount,
}) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs" id="app-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3.5 gap-3">
          
          {/* Company Branding */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-sm shadow-blue-200">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-base sm:text-lg text-blue-700 uppercase tracking-wider leading-tight">
                  Boon Huat <span className="text-slate-500 font-medium text-xs sm:text-sm lowercase tracking-normal">Hardware &amp; Supplies</span>
                </h1>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100">
                  AP Assistant
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Accounts Payable Supplier Invoice Extraction
              </p>
            </div>
          </div>

          {/* User Status & Navigation */}
          <div className="flex items-center flex-wrap gap-2 sm:gap-3">
            
            {/* User Badge for Madam Lim */}
            <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
              <div className="w-7 h-7 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold text-xs">
                ML
              </div>
              <div>
                <span className="block font-bold text-slate-800 leading-none">Madam Lim</span>
                <span className="block text-[10px] text-slate-500 font-medium">Accounts Payable</span>
              </div>
            </div>

            {/* Nav Buttons */}
            <div className="flex items-center bg-slate-100/80 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => setActiveTab('uploader')}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  activeTab === 'uploader'
                    ? 'bg-white text-blue-700 shadow-xs border border-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                id="nav-btn-upload"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Extract Invoice</span>
              </button>

              <button
                onClick={() => setActiveTab('history')}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  activeTab === 'history'
                    ? 'bg-white text-blue-700 shadow-xs border border-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                id="nav-btn-history"
              >
                <History className="w-3.5 h-3.5" />
                <span>History Log</span>
                {historyCount > 0 && (
                  <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                    {historyCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('guidelines')}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  activeTab === 'guidelines'
                    ? 'bg-white text-blue-700 shadow-xs border border-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                id="nav-btn-guidelines"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>AP Rules</span>
              </button>
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};
