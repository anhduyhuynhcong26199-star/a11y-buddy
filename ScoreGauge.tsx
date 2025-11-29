import React, { useEffect, useState } from 'react';

interface ScoreGaugeProps {
  score: number;
}

const ScoreGauge: React.FC<ScoreGaugeProps> = ({ score }) => {
  const [displayScore, setDisplayScore] = useState(0);
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  
  // Animate the score number
  useEffect(() => {
    const duration = 1500;
    const steps = 60;
    const increment = score / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= score) {
        setDisplayScore(score);
        clearInterval(timer);
      } else {
        setDisplayScore(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [score]);

  const offset = circumference - (displayScore / 100) * circumference;
  
  // Determine color
  let colorClass = "text-red-500";
  let strokeClass = "stroke-red-500";
  let bgClass = "bg-red-50/50";
  
  if (score >= 90) {
    colorClass = "text-emerald-500";
    strokeClass = "stroke-emerald-500";
    bgClass = "bg-emerald-50/50";
  } else if (score >= 70) {
    colorClass = "text-amber-500";
    strokeClass = "stroke-amber-500";
    bgClass = "bg-amber-50/50";
  } else if (score >= 50) {
    colorClass = "text-orange-500";
    strokeClass = "stroke-orange-500";
    bgClass = "bg-orange-50/50";
  }

  return (
    <div className={`relative flex flex-col items-center justify-center p-8 rounded-3xl ${bgClass} shadow-sm border border-slate-100 animate-fade-in-up`}>
      <div className="relative w-44 h-44">
        {/* Background Circle */}
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="88"
            cy="88"
            r={radius}
            stroke="currentColor"
            strokeWidth="10"
            fill="transparent"
            className="text-slate-200"
          />
          {/* Progress Circle */}
          <circle
            cx="88"
            cy="88"
            r={radius}
            stroke="currentColor"
            strokeWidth="10"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className={`${strokeClass} transition-all duration-200 ease-out`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-5xl font-extrabold ${colorClass}`}>{displayScore}</span>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-2">Score</span>
        </div>
      </div>
      <div className="mt-6 text-center">
        <h3 className="text-xl font-bold text-slate-800">
          {score >= 90 ? "Excellent" : score >= 70 ? "Good" : score >= 50 ? "Needs Work" : "Critical"}
        </h3>
        <p className="text-sm text-slate-500 mt-1">Based on WCAG 2.1 AA</p>
      </div>
    </div>
  );
};

export default ScoreGauge;