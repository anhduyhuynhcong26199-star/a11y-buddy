import React from 'react';

interface ScoreGaugeProps {
  score: number;
}

const ScoreGauge: React.FC<ScoreGaugeProps> = ({ score }) => {
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  
  // Determine color
  let colorClass = "text-red-500";
  let bgClass = "bg-red-50";
  if (score >= 90) {
    colorClass = "text-emerald-500";
    bgClass = "bg-emerald-50";
  } else if (score >= 70) {
    colorClass = "text-amber-500";
    bgClass = "bg-amber-50";
  } else if (score >= 50) {
    colorClass = "text-orange-500";
    bgClass = "bg-orange-50";
  }

  return (
    <div className={`relative flex flex-col items-center justify-center p-8 rounded-3xl ${bgClass} shadow-sm border border-slate-100`}>
      <div className="relative w-40 h-40">
        {/* Background Circle */}
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke="currentColor"
            strokeWidth="12"
            fill="transparent"
            className="text-slate-200 opacity-30"
          />
          {/* Progress Circle */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke="currentColor"
            strokeWidth="12"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className={`${colorClass} transition-all duration-1000 ease-out`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-4xl font-bold ${colorClass}`}>{score}</span>
          <span className="text-sm font-medium text-slate-400 uppercase tracking-wider mt-1">Score</span>
        </div>
      </div>
      <div className="mt-4 text-center">
        <h3 className="text-lg font-semibold text-slate-800">
          {score >= 90 ? "Excellent!" : score >= 70 ? "Good Start" : "Needs Work"}
        </h3>
        <p className="text-sm text-slate-500">WCAG 2.1 AA Standard</p>
      </div>
    </div>
  );
};

export default ScoreGauge;
