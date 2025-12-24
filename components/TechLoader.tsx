
import React from 'react';

export const TechLoader: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="relative w-32 h-32 mb-8">
        {/* Outer Rotating Ring */}
        <div className="absolute inset-0 border-4 border-dashed border-brand-primary/30 rounded-full animate-[spin_10s_linear_infinite]"></div>
        <div className="absolute inset-2 border-2 border-dotted border-brand-secondary/40 rounded-full animate-[spin_15s_linear_infinite_reverse]"></div>
        
        {/* Document Icon Container */}
        <div className="absolute inset-8 bg-brand-light/10 dark:bg-slate-800/50 backdrop-blur-sm rounded-lg border border-brand-primary/50 flex items-center justify-center overflow-hidden shadow-[0_0_15px_rgba(59,130,246,0.2)]">
            <svg className="w-10 h-10 text-brand-primary/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            
            {/* Scanning Laser Beam */}
            <div className="absolute top-0 left-0 w-full h-0.5 bg-cyan-400 scanner-beam opacity-80 animate-scan"></div>
        </div>

        {/* Orbiting Nodes */}
        <div className="absolute -top-1 left-1/2 w-2 h-2 bg-cyan-400 rounded-full shadow-[0_0_10px_#22d3ee] animate-pulse"></div>
        <div className="absolute -bottom-1 left-1/2 w-2 h-2 bg-blue-500 rounded-full shadow-[0_0_10px_#3b82f6] animate-pulse delay-75"></div>
        <div className="absolute top-1/2 -left-1 w-2 h-2 bg-indigo-500 rounded-full shadow-[0_0_10px_#6366f1] animate-pulse delay-150"></div>
        <div className="absolute top-1/2 -right-1 w-2 h-2 bg-cyan-400 rounded-full shadow-[0_0_10px_#22d3ee] animate-pulse delay-300"></div>
      </div>

      {/* Tech Text */}
      <div className="text-center space-y-2">
        <h3 className="text-lg font-bold text-gray-800 dark:text-white tracking-wider flex items-center justify-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-ping"></span>
            PROCESSING DOCUMENT
        </h3>
        <div className="flex flex-col items-center">
            <p className="text-sm font-mono text-brand-primary dark:text-brand-secondary animate-pulse">
                INITIALIZING NEURAL NETWORK...
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 font-mono">
                Extracting Features :: Parsing Layout
            </p>
        </div>
      </div>
    </div>
  );
};
