import React, { useState } from 'react';
import { Issue } from '../types';
import { AlertCircle, AlertTriangle, Info, ChevronDown, ChevronUp, Briefcase, Code, Terminal, Copy, Check } from 'lucide-react';

interface IssueCardProps {
  issue: Issue;
  index: number;
}

const IssueCard: React.FC<IssueCardProps> = ({ issue, index }) => {
  const [isExpanded, setIsExpanded] = useState(index === 0);
  const [copied, setCopied] = useState(false);

  const copyCode = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(issue.codeSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getSeverityColor = (sev: string) => {
    switch (sev.toLowerCase()) {
      case 'critical': return 'text-red-700 bg-red-50 border-red-200 ring-red-100';
      case 'serious': return 'text-orange-700 bg-orange-50 border-orange-200 ring-orange-100';
      case 'moderate': return 'text-amber-700 bg-amber-50 border-amber-200 ring-amber-100';
      default: return 'text-blue-700 bg-blue-50 border-blue-200 ring-blue-100';
    }
  };

  const getSeverityIcon = (sev: string) => {
    switch (sev.toLowerCase()) {
      case 'critical': return <AlertCircle className="w-5 h-5" />;
      case 'serious': return <AlertTriangle className="w-5 h-5" />;
      default: return <Info className="w-5 h-5" />;
    }
  };

  const severityStyle = getSeverityColor(issue.severity);

  return (
    <div 
      className={`bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-indigo-200 animate-fade-in-up delay-${(index % 3 + 1) * 100}`}
    >
      <button 
        className="w-full text-left p-5 sm:p-6 flex items-start justify-between focus:outline-none focus:bg-slate-50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
        aria-controls={`issue-content-${index}`}
      >
        <div className="flex-1 pr-4">
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <span className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold border ${severityStyle}`}>
              {getSeverityIcon(issue.severity)}
              <span className="uppercase tracking-wide">{issue.severity}</span>
            </span>
            <h3 className="text-lg font-bold text-slate-900 leading-tight">{issue.title}</h3>
          </div>
          <p className="text-slate-600 text-sm md:text-base line-clamp-2 md:line-clamp-none">
            {issue.businessExplanation}
          </p>
        </div>
        <div className={`text-slate-400 hover:text-indigo-600 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
          <ChevronDown className="w-6 h-6" />
        </div>
      </button>

      {isExpanded && (
        <div id={`issue-content-${index}`} className="border-t border-slate-100 bg-slate-50/50">
          <div className="p-5 sm:p-6 grid gap-6 lg:grid-cols-2">
            {/* Business Side */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2 text-indigo-700 font-bold text-xs uppercase tracking-wider">
                <Briefcase className="w-4 h-4" />
                <span>Impact Analysis</span>
              </div>
              <div className="text-slate-700 text-sm leading-relaxed bg-white p-5 rounded-lg border border-slate-200 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
                {issue.businessExplanation}
              </div>
            </div>

            {/* Developer Side */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2 text-emerald-700 font-bold text-xs uppercase tracking-wider">
                <Code className="w-4 h-4" />
                <span>Implementation Guide</span>
              </div>
              <div className="bg-[#1e293b] rounded-lg overflow-hidden shadow-lg border border-slate-700 flex flex-col h-full">
                <div className="flex items-center justify-between px-4 py-2 bg-[#0f172a] border-b border-slate-700">
                   <div className="flex items-center space-x-2">
                      <Terminal className="w-3 h-3 text-slate-400" />
                      <span className="text-xs text-slate-400 font-mono">suggestion.tsx</span>
                   </div>
                   <button 
                    onClick={copyCode}
                    className="text-slate-400 hover:text-white transition-colors"
                    title="Copy code"
                   >
                     {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                   </button>
                </div>
                
                <div className="p-4 bg-[#1e293b] flex-grow">
                  <p className="text-slate-300 text-xs mb-4 font-sans border-l-2 border-emerald-500 pl-3 italic">
                    {issue.developerFix}
                  </p>
                  <div className="relative group">
                    <pre className="text-xs sm:text-sm font-mono text-emerald-400 whitespace-pre-wrap overflow-x-auto custom-scrollbar p-2 rounded bg-[#0f172a]/50">
                      <code>{issue.codeSnippet}</code>
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IssueCard;