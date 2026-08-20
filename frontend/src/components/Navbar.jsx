import React from 'react';
import { Shield, Activity, Terminal, BarChart2, Database, FileSearch, Zap, BookOpen, Compass, Radio } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, isConnected, metrics }) {
  const tabs = [
    { id: 'overview', label: 'Whitepaper & Specs', icon: BookOpen },
    { id: 'dashboard', label: 'SOC Console', icon: Activity },
    { id: 'playground', label: 'DNS Inspector & XAI', icon: Terminal },
    { id: 'analytics', label: 'Threat Metrics', icon: BarChart2 },
    { id: 'threat-intel', label: 'Threat Intelligence', icon: Database },
    { id: 'forensics', label: 'Forensic Studio', icon: FileSearch },
    { id: 'simulator', label: 'Attack Simulator', icon: Zap }
  ];

  return (
    <header className="border-b border-[#232730] bg-[#0E1015]/95 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Aerospace Telemetry Meta */}
          <div 
            onClick={() => setActiveTab('overview')}
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="w-8 h-8 rounded bg-[#1A1E26] border border-[#2F3646] flex items-center justify-center text-[#FF5500] shadow-inner group-hover:border-[#FF5500]/60 transition-colors">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-bold tracking-tight text-[#F2F4F8] uppercase font-mono">
                  Vajra<span className="text-[#FF5500]">DNS</span>
                </span>
                <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase bg-[#181C24] text-[#A0A6B5] rounded border border-[#2B313E]">
                  ISRO // SIH1524
                </span>
              </div>
              <p className="text-[10px] font-mono text-[#7D8494] leading-none mt-0.5">
                Sovereign Autonomous Zero-Trust Defense Gateway
              </p>
            </div>
          </div>

          {/* Segmented Mechanical Navigation */}
          <nav className="hidden lg:flex items-center p-1 bg-[#12151B] rounded border border-[#232730]">
            {tabs.map((t) => {
              const Icon = t.icon;
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-[#FF5500] text-white font-semibold shadow-sm'
                      : 'text-[#8C93A3] hover:text-[#F2F4F8] hover:bg-[#1A1E27]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-[#7D8494]'}`} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Aerospace Telemetry & G-Force Status */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 px-2.5 py-1 rounded bg-[#12151B] border border-[#232730] text-xs font-mono">
              <span className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-[#00E599] shadow-sm shadow-[#00E599]/50 animate-pulse' : 'bg-[#FF3B30]'}`} />
              <span className={isConnected ? 'text-[#C7CBD4] text-[10.5px]' : 'text-[#FF3B30] text-[10.5px]'}>
                {isConnected ? 'STREAM: 0.0g INERTIA' : 'DISCONNECTED'}
              </span>
            </div>

            <div className="hidden sm:flex items-center space-x-3 pl-3 border-l border-[#232730]">
              <div className="text-right">
                <span className="text-[9px] uppercase font-mono text-[#7D8494] block leading-none">Queries</span>
                <span className="text-xs font-mono font-bold text-[#F2F4F8] mt-0.5 block">
                  {metrics?.total_queries !== undefined ? metrics.total_queries : 0}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[9px] uppercase font-mono text-[#7D8494] block leading-none">Interceptions</span>
                <span className="text-xs font-mono font-bold text-[#FF5500] mt-0.5 block">
                  {metrics?.block_rate_pct !== undefined ? metrics.block_rate_pct : 0}%
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </header>
  );
}
