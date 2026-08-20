import React, { useState } from 'react';
import { Terminal, ShieldAlert, ShieldCheck, Zap, Sparkles, Clock, CheckCircle2, XCircle, ArrowRight, Layers, FileCode, Check, Eye, Compass, Cpu, Radio } from 'lucide-react';
import { api } from '../services/api';

export default function QueryPlayground({ onQueryComplete }) {
  const [domain, setDomain] = useState('telemetry.ursc.gov.in');
  const [queryType, setQueryType] = useState('A');
  const [clientIp, setClientIp] = useState('192.168.10.45');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [showWirePacket, setShowWirePacket] = useState(false);

  const presets = [
    { label: 'Sovereign Whitelist', domain: 'telemetry.ursc.gov.in', type: 'A', desc: 'Tier 1 Instant Resolution' },
    { label: 'Conficker DGA Botnet', domain: 'q7z8p49m21lk.biz', type: 'A', desc: 'Tier 3 AI DGA Block' },
    { label: 'Locky Ransomware DGA', domain: 'ab89fc12d09e3a.ru', type: 'A', desc: 'Tier 3 AI DGA Block' },
    { label: 'DNS Tunneling Exfil', domain: 'c2VjcmV0X3Bhc3N3b3JkX2V4Zmls.tunnel.darknet.cc', type: 'TXT', desc: 'Tier 4 Shannon Anomaly' },
    { label: 'STIX Threat Match', domain: 'c2-cobaltstrike-listener.xyz', type: 'A', desc: 'Tier 2 Bloom Filter Sinkhole' },
    { label: 'Clean Enterprise', domain: 'drdo.gov.in', type: 'A', desc: 'Clean Upstream Forward' }
  ];

  const handleResolve = async (customDomain = domain, customType = queryType) => {
    if (!customDomain) return;
    setLoading(true);
    try {
      const data = await api.resolveQuery(customDomain, customType, clientIp);
      setResult(data);
      if (onQueryComplete) onQueryComplete(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getWireHeader = () => {
    if (!result) return null;
    const isBlocked = result.verdict === 'BLOCK';
    return {
      txId: '0x' + Math.floor(Math.random() * 65535).toString(16).toUpperCase().padStart(4, '0'),
      flags: {
        qr: 1, // Response
        opcode: 0, // Standard Query
        aa: isBlocked ? 1 : 0, // Authoritative Answer for Sinkhole
        tc: 0, // Truncation
        rd: 1, // Recursion Desired
        ra: 1, // Recursion Available
        rcode: isBlocked ? 3 : 0 // 3 = NXDOMAIN / Refused, 0 = NOERROR
      },
      qdcount: 1,
      ancount: result.answers?.length || 1,
      nscount: 0,
      arcount: 0
    };
  };

  const wireHeader = getWireHeader();

  return (
    <div className="space-y-5 font-sans">
      {/* Top Card: Tactical Query Console */}
      <div className="card-panel p-5 sm:p-6 border-[#232730] tactical-corner">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-[#232730]">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded bg-[#1A1E26] border border-[#2F3646] flex items-center justify-center text-[#FF5500]">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[#F2F4F8] flex items-center gap-2">
                INTERACTIVE DNS INSPECTOR & EXPLAINABLE AI (XAI)
              </h2>
              <p className="text-[11px] font-mono text-[#8C93A3] mt-0.5">
                4-Tier Zero-Trust Early-Exit Pipeline // Wire Decapsulation & Mathematical Attribution
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono text-[10px] text-[#A0A6B5] bg-[#0E1015] px-2.5 py-1 rounded border border-[#232730]">
            <Radio className="w-3 h-3 text-[#FF5500] animate-pulse" />
            <span>NODE: ISRO-ISTRAC-V04</span>
          </div>
        </div>

        {/* Input Bar */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-5">
          <div className="md:col-span-6">
            <label className="block text-[11px] font-mono font-semibold uppercase text-[#A0A6B5] mb-1.5">
              Domain Name to Query
            </label>
            <input
              type="text"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="e.g., telemetry.ursc.gov.in or q7z8p49m21lk.biz"
              className="w-full input-clean"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-[11px] font-mono font-semibold uppercase text-[#A0A6B5] mb-1.5">
              Record Type
            </label>
            <select
              value={queryType}
              onChange={(e) => setQueryType(e.target.value)}
              className="w-full input-clean"
            >
              <option value="A">A (IPv4)</option>
              <option value="AAAA">AAAA (IPv6)</option>
              <option value="TXT">TXT (Exfil/Payload)</option>
              <option value="CNAME">CNAME</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-[11px] font-mono font-semibold uppercase text-[#A0A6B5] mb-1.5">
              Client Source IP
            </label>
            <input
              type="text"
              value={clientIp}
              onChange={(e) => setClientIp(e.target.value)}
              className="w-full input-clean"
            />
          </div>

          <div className="md:col-span-2 flex items-end">
            <button
              onClick={() => handleResolve()}
              disabled={loading}
              className="w-full btn-primary py-2.5 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Inspecting...</span>
                </>
              ) : (
                <>
                  <Zap className="w-3.5 h-3.5" />
                  <span>Inspect</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Quick Presets */}
        <div>
          <span className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#7D8494] block mb-2">
            Tactical Audit Presets:
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
            {presets.map((p, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setDomain(p.domain);
                  setQueryType(p.type);
                  handleResolve(p.domain, p.type);
                }}
                className="p-2.5 text-left bg-[#15181F] hover:bg-[#1C2029] border border-[#232730] hover:border-[#FF5500]/50 rounded transition-all group"
              >
                <div className="text-xs font-mono font-semibold text-[#E2E6EE] group-hover:text-[#FF5500] truncate">{p.label}</div>
                <div className="text-[9.5px] font-mono text-[#7D8494] truncate mt-0.5">{p.desc}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Decision Engine Breakdown & XAI Explanations */}
      {result && (
        <div className="card-panel p-5 sm:p-6 space-y-5 border-[#232730]">
          {/* Top Result Banner */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#232730]">
            <div className="flex items-center space-x-3.5">
              <div className={`p-2.5 rounded ${
                result.verdict === 'BLOCK' ? 'badge-rose' : 'badge-emerald'
              }`}>
                {result.verdict === 'BLOCK' ? <ShieldAlert className="w-6 h-6" /> : <ShieldCheck className="w-6 h-6" />}
              </div>
              <div>
                <div className="flex items-center space-x-2.5">
                  <h3 className="text-base font-mono font-bold text-[#F2F4F8]">{result.domain}</h3>
                  <span className={`px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded ${
                    result.verdict === 'BLOCK' ? 'badge-rose' : 'badge-emerald'
                  }`}>
                    {result.verdict}: {result.action}
                  </span>
                </div>
                <p className="text-xs font-mono text-[#8C93A3] mt-0.5">
                  Classification: <span className={result.verdict === 'BLOCK' ? 'text-[#FF3B30] font-bold' : 'text-[#00E599] font-bold'}>{result.threat_category}</span> • Stage: <span className="text-[#E2E6EE]">{result.tier}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-5 font-mono text-right text-xs">
              <div>
                <div className="text-[10px] text-[#7D8494] uppercase">Latency SLA</div>
                <div className={`text-base font-bold ${result.latency_ms < 25 ? 'text-[#00E599]' : 'text-[#F2F4F8]'}`}>
                  {result.latency_ms} ms
                </div>
              </div>
              <div className="border-l border-[#232730] pl-5">
                <div className="text-[10px] text-[#7D8494] uppercase">Threat Index</div>
                <div className={`text-base font-bold ${result.threat_score > 50 ? 'text-[#FF3B30]' : 'text-[#00E599]'}`}>
                  {result.threat_score}%
                </div>
              </div>
            </div>
          </div>

          {/* 4-Tier Pipeline Stepper Visualization */}
          <div className="pb-4 border-b border-[#232730]">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#A0A6B5] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#FF5500]" />
                4-Tier Early-Exit Progression
              </h4>

              <button
                onClick={() => setShowWirePacket(!showWirePacket)}
                className="btn-secondary text-[10.5px] py-1 px-2.5 font-mono"
              >
                <Eye className="w-3.5 h-3.5 text-[#FF5500]" />
                <span>{showWirePacket ? "Hide Wire Header" : "View RFC 1035 Wire Packet"}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
              
              {/* Tier 1 */}
              <div className={`p-3 rounded border transition-all ${
                result.tier.includes('Tier 1') ? 'bg-[#FF5500]/10 border-[#FF5500]/40 text-[#F2F4F8]' : 'bg-[#15181F] border-[#232730] text-[#7D8494]'
              }`}>
                <div className="flex items-center justify-between mb-1 font-mono font-semibold text-xs">
                  <span>Tier 1: Whitelist/Cache</span>
                  {result.tier.includes('Tier 1') ? <CheckCircle2 className="w-3.5 h-3.5 text-[#00E599]" /> : <span className="text-[9px] text-[#7D8494]">PASSED</span>}
                </div>
                <p className="text-[10px] font-mono text-[#8C93A3]">O(1) in-memory LRU cache</p>
              </div>

              {/* Tier 2 */}
              <div className={`p-3 rounded border transition-all ${
                result.tier.includes('Tier 2') ? 'bg-[#FF3B30]/10 border-[#FF3B30]/40 text-[#F2F4F8]' : 'bg-[#15181F] border-[#232730] text-[#7D8494]'
              }`}>
                <div className="flex items-center justify-between mb-1 font-mono font-semibold text-xs">
                  <span>Tier 2: STIX/TAXII</span>
                  {result.tier.includes('Tier 2') ? <XCircle className="w-3.5 h-3.5 text-[#FF3B30]" /> : <span className="text-[9px] text-[#7D8494]">CLEAN</span>}
                </div>
                <p className="text-[10px] font-mono text-[#8C93A3]">10M-bit Bloom filter</p>
              </div>

              {/* Tier 3 */}
              <div className={`p-3 rounded border transition-all ${
                result.tier.includes('Tier 3') ? 'bg-[#FF3B30]/10 border-[#FF3B30]/40 text-[#F2F4F8]' : 'bg-[#15181F] border-[#232730] text-[#7D8494]'
              }`}>
                <div className="flex items-center justify-between mb-1 font-mono font-semibold text-xs">
                  <span>Tier 3: AI DGA Model</span>
                  {result.tier.includes('Tier 3') ? <XCircle className="w-3.5 h-3.5 text-[#FF3B30]" /> : <span className="text-[9px] text-[#7D8494]">BENIGN</span>}
                </div>
                <p className="text-[10px] font-mono text-[#8C93A3]">15-feature LightGBM (1.08ms)</p>
              </div>

              {/* Tier 4 */}
              <div className={`p-3 rounded border transition-all ${
                result.tier.includes('Tier 4') ? 'bg-[#FF3B30]/10 border-[#FF3B30]/40 text-[#F2F4F8]' : 'bg-[#15181F] border-[#232730] text-[#7D8494]'
              }`}>
                <div className="flex items-center justify-between mb-1 font-mono font-semibold text-xs">
                  <span>Tier 4: Tunneling Shield</span>
                  {result.tier.includes('Tier 4') ? <XCircle className="w-3.5 h-3.5 text-[#FF3B30]" /> : <span className="text-[9px] text-[#7D8494]">CLEAN</span>}
                </div>
                <p className="text-[10px] font-mono text-[#8C93A3]">Shannon entropy H(X) &ge; 3.4</p>
              </div>

            </div>
          </div>

          {/* RFC 1035 RAW WIRE PACKET INSPECTOR (When toggled) */}
          {showWirePacket && wireHeader && (
            <div className="p-4 rounded bg-[#0A0C10] border border-[#2F3646] space-y-2.5 font-mono text-xs">
              <div className="flex items-center justify-between text-[#FF5500] font-bold text-xs">
                <span>RFC 1035 WIRE PACKET DECAPSULATION</span>
                <span>TXID: {wireHeader.txId}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10.5px] text-[#C0C6D2]">
                <div className="p-2 rounded bg-[#14171E] border border-[#232730]">
                  <span className="text-[#7D8494] block text-[9.5px]">QR (Response):</span> {wireHeader.flags.qr} (Response)
                </div>
                <div className="p-2 rounded bg-[#14171E] border border-[#232730]">
                  <span className="text-[#7D8494] block text-[9.5px]">Opcode:</span> {wireHeader.flags.opcode} (Standard)
                </div>
                <div className="p-2 rounded bg-[#14171E] border border-[#232730]">
                  <span className="text-[#7D8494] block text-[9.5px]">AA (Authoritative):</span> {wireHeader.flags.aa}
                </div>
                <div className="p-2 rounded bg-[#14171E] border border-[#232730]">
                  <span className="text-[#7D8494] block text-[9.5px]">RCODE:</span> {wireHeader.flags.rcode} ({wireHeader.flags.rcode === 0 ? 'NOERROR' : 'NXDOMAIN / SINKHOLED'})
                </div>
              </div>
              <div className="text-[10.5px] text-[#8C93A3] pt-1">
                Wire Protocol: <span className="text-[#E2E6EE]">UDP Port 53 // Packet Length: 64 bytes // Native DNS Datagram Format</span>
              </div>
            </div>
          )}

          {/* Explainable AI (XAI) Attribution & Resolved Answers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Left: XAI Reasoning */}
            <div className="p-4 rounded bg-[#15181F] border border-[#232730]">
              <h4 className="font-mono font-bold text-[#F2F4F8] uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#FF5500]" />
                Explainable AI (XAI) Mathematical Attribution
              </h4>
              <p className="text-[#C0C6D2] leading-relaxed p-3 rounded bg-[#0B0D11] border border-[#232730] font-mono text-xs">
                {result.xai_explanation}
              </p>
            </div>

            {/* Right: Resolved DNS Wire Records */}
            <div className="p-4 rounded bg-[#15181F] border border-[#232730]">
              <h4 className="font-mono font-bold text-[#F2F4F8] uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#7D8494]" />
                Returned DNS Answer Records (TTL: {result.ttl}s)
              </h4>
              <div className="space-y-1.5 font-mono">
                {result.answers?.map((ans, i) => (
                  <div key={i} className="flex items-center justify-between px-3 py-2 rounded bg-[#0B0D11] text-xs border border-[#232730]">
                    <span className="text-[#8C93A3]">{result.domain}.</span>
                    <span className="text-[#7D8494]">{result.query_type}</span>
                    <span className={result.verdict === 'BLOCK' ? 'text-[#FF3B30] font-bold' : 'text-[#00E599] font-bold'}>
                      {ans}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
