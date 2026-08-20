import React, { useState } from 'react';
import { ShieldAlert, ShieldCheck, Clock, Search, Filter, ArrowUpRight, Radio } from 'lucide-react';

export default function LiveThreatTicker({ queries = [], onSelectQuery }) {
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const displayQueries = queries.length > 0 ? queries : [
    {
      domain: "telemetry.ursc.gov.in",
      query_type: "A",
      client_ip: "192.168.10.45",
      protocol: "Do53",
      verdict: "ALLOW",
      action: "RESOLVED",
      tier: "Tier 1 (Whitelist)",
      threat_category: "Trusted / Sovereign Whitelisted",
      latency_ms: 0.03,
      answers: ["115.112.238.106"]
    },
    {
      domain: "q7z8p49m21lk.biz",
      query_type: "A",
      client_ip: "192.168.10.88",
      protocol: "DoH_RFC8484",
      verdict: "BLOCK",
      action: "SINKHOLED",
      tier: "Tier 3 (AI DGA Classifier)",
      threat_category: "DGA Botnet (Conficker)",
      latency_ms: 1.08,
      answers: ["0.0.0.0"]
    },
    {
      domain: "c2VjcmV0X3Bhc3N3b3JkX2V4Zmls.tunnel.darknet.cc",
      query_type: "TXT",
      client_ip: "192.168.10.99",
      protocol: "Do53",
      verdict: "BLOCK",
      action: "SINKHOLED",
      tier: "Tier 4 (Tunneling Shield)",
      threat_category: "Covert Data Exfiltration",
      latency_ms: 0.45,
      answers: ["0.0.0.0"]
    }
  ];

  const filteredQueries = displayQueries.filter(q => {
    if (filter === 'BLOCKED' && q.verdict !== 'BLOCK') return false;
    if (filter === 'ALLOWED' && q.verdict !== 'ALLOW') return false;
    if (search && !q.domain.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="card-panel p-5 border-[#232730] font-sans">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3.5 mb-3.5 border-b border-[#232730]">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[#F2F4F8] flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-[#FF5500]" />
              LIVE TELEMETRY THREAT STREAM
            </h2>
            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#181C24] text-[#A0A6B5] border border-[#2B313E]">
              {filteredQueries.length} EVENTS
            </span>
          </div>
          <p className="text-[11px] font-mono text-[#7D8494] mt-0.5">Real-time 4-Tier Zero-Trust query telemetry stream</p>
        </div>

        {/* Search & Segmented Filter */}
        <div className="flex items-center space-x-2.5 w-full sm:w-auto">
          <div className="relative w-full sm:w-56">
            <Search className="w-3.5 h-3.5 text-[#7D8494] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search domain..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1 bg-[#0B0D11] border border-[#282E3A] rounded text-xs font-mono text-[#F2F4F8] placeholder-[#5A6275] focus:outline-none focus:border-[#FF5500] transition"
            />
          </div>

          <div className="flex items-center p-0.5 bg-[#0B0D11] rounded border border-[#232730] text-xs font-mono font-bold">
            <button
              onClick={() => setFilter('ALL')}
              className={`px-2.5 py-1 rounded transition-all ${
                filter === 'ALL' ? 'bg-[#1C2029] text-white shadow-sm' : 'text-[#7D8494] hover:text-white'
              }`}
            >
              ALL
            </button>
            <button
              onClick={() => setFilter('BLOCKED')}
              className={`px-2.5 py-1 rounded transition-all ${
                filter === 'BLOCKED' ? 'bg-[#FF3B30]/20 text-[#FF3B30] font-bold' : 'text-[#7D8494] hover:text-[#FF3B30]'
              }`}
            >
              BLOCKED
            </button>
            <button
              onClick={() => setFilter('ALLOWED')}
              className={`px-2.5 py-1 rounded transition-all ${
                filter === 'ALLOWED' ? 'bg-[#00E599]/20 text-[#00E599] font-bold' : 'text-[#7D8494] hover:text-[#00E599]'
              }`}
            >
              ALLOWED
            </button>
          </div>
        </div>
      </div>

      {/* Query Stream List Table */}
      <div className="divide-y divide-[#232730] max-h-[480px] overflow-y-auto">
        {filteredQueries.length === 0 ? (
          <div className="py-10 text-center text-[#7D8494] text-xs font-mono">
            No DNS events matching filter. Run the attack simulator or query a domain to view live logs.
          </div>
        ) : (
          filteredQueries.map((q, idx) => {
            const isBlock = q.verdict === 'BLOCK';
            return (
              <div
                key={idx}
                onClick={() => onSelectQuery && onSelectQuery(q)}
                className="py-2.5 px-1.5 rounded flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-[#15181F] cursor-pointer transition-all group"
              >
                {/* Left: Domain, Type & Threat info */}
                <div className="flex items-center space-x-3 min-w-0 flex-1">
                  <div className={`p-1.5 rounded flex-shrink-0 ${
                    isBlock ? 'badge-rose' : 'badge-emerald'
                  }`}>
                    {isBlock ? <ShieldAlert className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-2 font-mono">
                      <span className="text-xs font-semibold text-[#F2F4F8] truncate group-hover:text-[#FF5500] transition">
                        {q.domain}
                      </span>
                      <span className="text-[9.5px] px-1 py-0.2 rounded bg-[#161921] text-[#A0A6B5] border border-[#2B313E]">
                        {q.query_type || 'A'}
                      </span>
                      <span className="text-[9.5px] px-1 py-0.2 rounded bg-[#161921] text-[#7D8494] border border-[#2B313E] hidden sm:inline">
                        {q.protocol || 'Do53'}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2 text-xs text-[#8C93A3] mt-0.5 font-sans">
                      <span className={isBlock ? 'text-[#FF3B30] font-bold text-[11px]' : 'text-[#00E599] font-bold text-[11px]'}>
                        {q.threat_category}
                      </span>
                      <span>•</span>
                      <span className="text-[#7D8494] font-mono text-[10.5px] truncate">{q.tier}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Latency, Client IP & Verdict */}
                <div className="flex items-center space-x-3.5 self-end sm:self-center flex-shrink-0 font-mono text-xs">
                  <div className="text-right">
                    <span className={`font-bold ${q.latency_ms < 25 ? 'text-[#00E599]' : 'text-[#C0C6D2]'}`}>
                      {q.latency_ms}ms
                    </span>
                    <span className="text-[10px] text-[#7D8494] block">{q.client_ip}</span>
                  </div>

                  <span className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded ${
                    isBlock ? 'badge-rose' : 'badge-emerald'
                  }`}>
                    {q.action || q.verdict}
                  </span>

                  <ArrowUpRight className="w-3.5 h-3.5 text-[#5A6275] group-hover:text-[#F2F4F8] transition" />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
