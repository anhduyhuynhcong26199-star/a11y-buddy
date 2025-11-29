import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import ScoreGauge from './components/ScoreGauge';
import IssueCard from './components/IssueCard';
import { ScanState } from './types';
import { scanWebsite } from './services/geminiService';
import { Search, Loader2, Globe, CheckCircle2, AlertOctagon, ArrowRight } from 'lucide-react';

const LOADING_MESSAGES = [
  "Connecting to A11y Scanner...",
  "Analyzing DOM structure...",
  "Checking Color Contrast ratios...",
  "Verifying ARIA labels...",
  "Simulating Screen Reader navigation...",
  "Compiling report..."
];

const PRESETS = [
  "wikipedia.org",
  "apple.com",
  "craigslist.org"
];

const App: React.FC = () => {
  const [urlInput, setUrlInput] = useState('');
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0);
  const [scanState, setScanState] = useState<ScanState>({
    status: 'idle',
    report: null,
    error: null,
  });

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (scanState.status === 'scanning') {
      interval = setInterval(() => {
        setLoadingMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
      }, 1500);
    } else {
      setLoadingMsgIndex(0);
    }
    return () => clearInterval(interval);
  }, [scanState.status]);

  const runScan = async (url: string) => {
    if (!url.trim()) return;

    // Basic URL validation/cleaning
    let cleanUrl = url.trim();
    if (!/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = 'https://' + cleanUrl;
    }

    setScanState({ status: 'scanning', report: null, error: null });

    try {
      const report = await scanWebsite(cleanUrl);
      setScanState({ status: 'complete', report, error: null });
    } catch (err: any) {
      setScanState({
        status: 'error',
        report: null,
        error: err.message || "Something went wrong during the scan. Please try again."
      });
    }
  };

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    runScan(urlInput);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 space-y-12">
        
        {/* Hero / Input Section */}
        <section className={`text-center space-y-8 max-w-4xl mx-auto transition-all duration-500 ${scanState.status !== 'idle' ? 'py-0' : 'py-10'}`}>
          {scanState.status === 'idle' && (
            <div className="animate-fade-in-up">
              <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight mb-6">
                Make your website <br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">accessible for everyone</span>.
              </h2>
              <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
                Get an instant AI-powered accessibility audit. We translate WCAG guidelines into plain English for business owners and ready-to-use code for developers.
              </p>
            </div>
          )}

          <div className="max-w-xl mx-auto animate-fade-in-up delay-100">
            <form onSubmit={handleScan} className="relative group z-10">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-violet-500 rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
              <div className="relative flex items-center bg-white rounded-xl shadow-xl overflow-hidden p-2 ring-1 ring-slate-900/5">
                <div className="pl-4 pr-3 text-slate-400">
                  <Globe className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="Enter website URL (e.g., example.com)"
                  className="flex-1 border-none focus:ring-0 text-slate-700 placeholder:text-slate-400 text-lg outline-none px-2 py-2"
                  disabled={scanState.status === 'scanning'}
                  aria-label="Website URL"
                />
                <button
                  type="submit"
                  disabled={scanState.status === 'scanning' || !urlInput}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 whitespace-nowrap"
                >
                  {scanState.status === 'scanning' ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span className="hidden sm:inline">Scanning...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-5 h-5" />
                      <span className="hidden sm:inline">Audit Site</span>
                      <span className="sm:hidden">Scan</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Quick Links & Loading Message */}
            <div className="mt-6 min-h-[40px]">
              {scanState.status === 'scanning' ? (
                 <p className="text-indigo-600 font-medium animate-pulse flex items-center justify-center gap-2">
                   <Loader2 className="w-4 h-4 animate-spin" />
                   {LOADING_MESSAGES[loadingMsgIndex]}
                 </p>
              ) : (
                <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-slate-500">
                  <span>Try examples:</span>
                  {PRESETS.map(preset => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => { setUrlInput(preset); runScan(preset); }}
                      className="px-3 py-1 bg-white border border-slate-200 rounded-full hover:border-indigo-300 hover:text-indigo-600 transition-colors"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Error State */}
        {scanState.status === 'error' && (
          <div className="max-w-2xl mx-auto bg-red-50 border border-red-200 rounded-xl p-8 text-center animate-fade-in-up">
            <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertOctagon className="w-8 h-8 text-red-600" />
            </div>
            <h3 className="text-xl font-bold text-red-900 mb-2">Scan Failed</h3>
            <p className="text-red-700 mb-6">{scanState.error}</p>
            <button 
              onClick={() => setScanState({ ...scanState, status: 'idle' })}
              className="inline-flex items-center space-x-2 text-sm font-semibold text-red-700 hover:text-red-900 bg-white border border-red-200 px-4 py-2 rounded-lg shadow-sm hover:bg-red-50 transition-colors"
            >
              <span>Try Again</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Results Section */}
        {scanState.status === 'complete' && scanState.report && (
          <div className="animate-fade-in-up space-y-8 pb-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Score Card */}
              <div className="lg:col-span-1">
                 <ScoreGauge score={scanState.report.score} />
              </div>

              {/* Summary Card */}
              <div className="lg:col-span-2 bg-white rounded-3xl p-8 border border-slate-200 shadow-sm flex flex-col justify-center relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                  <CheckCircle2 className="w-32 h-32 text-indigo-600" />
                </div>
                
                <div className="relative z-10">
                  <div className="flex items-center space-x-2 mb-4">
                    <div className="p-2 bg-indigo-50 rounded-lg">
                      <CheckCircle2 className="w-6 h-6 text-indigo-600" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">Executive Summary</h3>
                  </div>
                  <p className="text-slate-600 text-lg leading-relaxed font-medium">
                    {scanState.report.summary}
                  </p>
                  
                  <div className="mt-8 flex flex-wrap gap-4">
                    <div className="flex items-center space-x-2 px-4 py-2 bg-slate-50 border border-slate-100 rounded-lg">
                      <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                      <span className="text-sm font-semibold text-slate-600">Standard: WCAG 2.1 AA</span>
                    </div>
                    <div className="flex items-center space-x-2 px-4 py-2 bg-slate-50 border border-slate-100 rounded-lg">
                      <span className="w-2 h-2 rounded-full bg-red-500"></span>
                      <span className="text-sm font-semibold text-slate-600">{scanState.report.issues.length} Critical Issues</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Issues List Header */}
            <div className="flex items-end justify-between border-b border-slate-200 pb-4 mt-12">
              <div>
                <h3 className="text-2xl font-bold text-slate-900">Priority Fixes</h3>
                <p className="text-slate-500 mt-1">Actionable items sorted by impact on user experience.</p>
              </div>
            </div>
            
            {/* Issues List */}
            <div className="grid gap-6">
              {scanState.report.issues.map((issue, idx) => (
                <IssueCard key={issue.id || idx} issue={issue} index={idx} />
              ))}
            </div>
          </div>
        )}
      </main>
      
      <footer className="bg-white border-t border-slate-200 mt-auto py-8">
        <div className="max-w-5xl mx-auto px-4 text-center">
           <p className="text-slate-500 text-sm font-medium">© {new Date().getFullYear()} A11y Buddy. AI-Powered Accessibility Audits.</p>
           <p className="text-slate-400 text-xs mt-2">Results are simulated based on public structure analysis. Always verify with human auditors.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;