import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import ResearchLandingPage from './components/ResearchLandingPage';
import LiveThreatTicker from './components/LiveThreatTicker';
import QueryPlayground from './components/QueryPlayground';
import ThreatAnalytics from './components/ThreatAnalytics';
import ThreatIntelManager from './components/ThreatIntelManager';
import ForensicStudio from './components/ForensicStudio';
import AttackSimulator from './components/AttackSimulator';
import { api, connectTelemetrySocket } from './services/api';
import { Shield, Sparkles, X, Layers, Clock, Cpu, Radio } from 'lucide-react';

export default function App() {
  // Default to Research Landing Page & Whitepaper on first load
  const [activeTab, setActiveTab] = useState('overview');
  const [isConnected, setIsConnected] = useState(false);
  const [metrics, setMetrics] = useState(null);
  const [queries, setQueries] = useState([]);
  const [selectedQuery, setSelectedQuery] = useState(null);

  // Initial Fetch & Live WebSocket Ingestion
  useEffect(() => {
    // Initial stats fetch
    api.getStats().then(data => {
      if (data?.summary) setMetrics(data.summary);
      if (data?.recent_queries) setQueries(data.recent_queries);
    }).catch(console.error);

    // Connect WebSocket
    const cleanupWs = connectTelemetrySocket(
      (payload) => {
        if (payload.type === 'INITIAL_STATE') {
          setMetrics(payload.metrics);
          setQueries(payload.recent_queries || []);
        } else if (payload.type === 'QUERY_EVENT') {
          setQueries(prev => [payload.data, ...prev.slice(0, 500)]);
          if (payload.metrics) setMetrics(payload.metrics);
        }
      },
      (connected) => setIsConnected(connected)
    );

    return () => cleanupWs();
  }, []);

  return (
    <div className="min-h-screen bg-[#0A0C10] text-[#F2F4F8] flex flex-col font-sans selection:bg-[#FF5500] selection:text-white telemetry-grid">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isConnected={isConnected}
        metrics={metrics}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5">
        
        {/* TAB 0: RESEARCH LANDING PAGE & WHITEPAPER */}
        {activeTab === 'overview' && (
          <ResearchLandingPage onLaunchConsole={() => setActiveTab('dashboard')} />
        )}

        {/* TAB 1: SOC DASHBOARD (Unified Operational Console) */}
        {activeTab === 'dashboard' && (
          <div className="space-y-5">
            <ThreatAnalytics metrics={metrics} />
            <AttackSimulator onAttackTriggered={() => {}} />
            <LiveThreatTicker queries={queries} onSelectQuery={setSelectedQuery} />
          </div>
        )}

        {/* TAB 2: INTERACTIVE PLAYGROUND & XAI */}
        {activeTab === 'playground' && (
          <QueryPlayground onQueryComplete={() => {}} />
        )}

        {/* TAB 3: THREAT ANALYTICS & SLA BENCHMARK */}
        {activeTab === 'analytics' && (
          <ThreatAnalytics metrics={metrics} />
        )}

        {/* TAB 4: THREAT INTEL & STIX/TAXII */}
        {activeTab === 'threat-intel' && (
          <ThreatIntelManager />
        )}

        {/* TAB 5: PASSIVE FORENSICS (PCAP / ZEEK) */}
        {activeTab === 'forensics' && (
          <ForensicStudio />
        )}

        {/* TAB 6: ATTACK SIMULATOR */}
        {activeTab === 'simulator' && (
          <div className="space-y-5">
            <AttackSimulator onAttackTriggered={() => {}} />
            <LiveThreatTicker queries={queries} onSelectQuery={setSelectedQuery} />
          </div>
        )}

      </main>

      {/* Query Detail Modal / Drawer for XAI Attribution */}
      {selectedQuery && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="card-panel max-w-2xl w-full p-5 shadow-2xl space-y-4 border-[#2F3646] tactical-corner">
            <div className="flex items-center justify-between pb-3.5 border-b border-[#232730]">
              <div className="flex items-center space-x-3">
                <span className={`px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded ${
                  selectedQuery.verdict === 'BLOCK' ? 'badge-rose' : 'badge-emerald'
                }`}>
                  {selectedQuery.verdict}: {selectedQuery.action}
                </span>
                <span className="text-sm font-mono font-bold text-[#F2F4F8]">{selectedQuery.domain}</span>
              </div>
              <button
                onClick={() => setSelectedQuery(null)}
                className="p-1 rounded bg-[#161921] text-[#8C93A3] hover:text-white border border-[#232730]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
              <div className="p-2.5 bg-[#0B0D11] rounded border border-[#232730]">
                <span className="text-[#7D8494] text-[9.5px] block mb-0.5">DECISION STAGE</span>
                <span className="text-[#E2E6EE] font-semibold">{selectedQuery.tier}</span>
              </div>
              <div className="p-2.5 bg-[#0B0D11] rounded border border-[#232730]">
                <span className="text-[#7D8494] text-[9.5px] block mb-0.5">THREAT CLASSIFICATION</span>
                <span className={selectedQuery.verdict === 'BLOCK' ? 'text-[#FF3B30] font-semibold' : 'text-[#00E599] font-semibold'}>
                  {selectedQuery.threat_category}
                </span>
              </div>
              <div className="p-2.5 bg-[#0B0D11] rounded border border-[#232730]">
                <span className="text-[#7D8494] text-[9.5px] block mb-0.5">LATENCY SLA</span>
                <span className="text-[#00E599] font-semibold">{selectedQuery.latency_ms} ms</span>
              </div>
              <div className="p-2.5 bg-[#0B0D11] rounded border border-[#232730]">
                <span className="text-[#7D8494] text-[9.5px] block mb-0.5">CLIENT SOURCE IP</span>
                <span className="text-[#C0C6D2] font-semibold">{selectedQuery.client_ip}</span>
              </div>
            </div>

            {/* XAI Explanation */}
            <div className="p-3.5 bg-[#0B0D11] rounded border border-[#232730]">
              <span className="text-xs text-[#FF5500] font-mono font-bold flex items-center gap-1.5 mb-1">
                <Sparkles className="w-3.5 h-3.5" /> Explainable AI (XAI) Mathematical Attribution
              </span>
              <p className="text-xs font-mono text-[#C0C6D2] leading-relaxed p-2.5 rounded bg-[#111318] border border-[#232730]">
                {selectedQuery.xai_explanation}
              </p>
            </div>

            {/* Resolved IP List */}
            <div className="p-3.5 bg-[#0B0D11] rounded border border-[#232730]">
              <span className="text-xs text-[#C0C6D2] font-mono font-bold flex items-center gap-1.5 mb-1">
                <Clock className="w-3.5 h-3.5 text-[#7D8494]" /> Resolved DNS Wire Records (TTL: {selectedQuery.ttl}s)
              </span>
              <div className="space-y-1 font-mono">
                {selectedQuery.answers?.map((ans, i) => (
                  <div key={i} className="flex justify-between px-3 py-1.5 bg-[#111318] rounded text-xs border border-[#232730]">
                    <span className="text-[#8C93A3]">{selectedQuery.domain}.</span>
                    <span className={selectedQuery.verdict === 'BLOCK' ? 'text-[#FF3B30] font-bold' : 'text-[#00E599] font-bold'}>
                      {ans}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-1 text-right">
              <button
                onClick={() => setSelectedQuery(null)}
                className="btn-secondary text-xs font-mono font-bold"
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-[#232730] bg-[#0E1015] py-4 text-center text-xs font-mono text-[#7D8494]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>VAJRADNS — AUTONOMOUS SOVEREIGN ZERO-TRUST DEFENSE GATEWAY</span>
          <span className="text-[#5A6275]">ENGINEERED FOR SIH1524 (ISRO / DEPARTMENT OF SPACE)</span>
        </div>
      </footer>
    </div>
  );
}
