import React, { useState, useEffect } from 'react';
import { Database, Plus, ShieldCheck, RefreshCw, Download, Check, ShieldAlert, Globe, Radio } from 'lucide-react';
import { api } from '../services/api';

export default function ThreatIntelManager() {
  const [intelData, setIntelData] = useState(null);
  const [newDomain, setNewDomain] = useState('');
  const [threatType, setThreatType] = useState('C2 / Botnet Server');
  const [whitelistDomain, setWhitelistDomain] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchIntel = async () => {
    try {
      const data = await api.getThreatIntel();
      setIntelData(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchIntel();
  }, []);

  const handleAddBlacklist = async (e) => {
    e.preventDefault();
    if (!newDomain) return;
    setLoading(true);
    try {
      const res = await api.addBlacklist(newDomain, threatType);
      setMessage(res.message);
      setNewDomain('');
      fetchIntel();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddWhitelist = async (e) => {
    e.preventDefault();
    if (!whitelistDomain) return;
    setLoading(true);
    try {
      const res = await api.addWhitelist(whitelistDomain);
      setMessage(res.message);
      setWhitelistDomain('');
      fetchIntel();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const exportSTIX21 = () => {
    const stixBundle = {
      type: "bundle",
      id: `bundle--${Date.now()}`,
      spec_version: "2.1",
      objects: (intelData?.recent_blacklisted || []).map((item, idx) => ({
        type: "indicator",
        spec_version: "2.1",
        id: `indicator--${idx}-${Date.now()}`,
        created: new Date().toISOString(),
        modified: new Date().toISOString(),
        name: item.threat_type,
        pattern: `[domain-name:value = '${item.domain}']`,
        pattern_type: "stix",
        valid_from: new Date().toISOString(),
        confidence: item.confidence || 95
      }))
    };

    const blob = new Blob([JSON.stringify(stixBundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vajradns_threat_intel_stix21_${Date.now()}.json`;
    a.click();
  };

  return (
    <div className="space-y-5 font-sans">
      {/* Header Banner */}
      <div className="card-panel p-5 border-[#232730] tactical-corner flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded bg-[#1A1E26] border border-[#2F3646] flex items-center justify-center text-[#FF5500]">
            <Database className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[#F2F4F8]">
              THREAT INTELLIGENCE &amp; STIX/TAXII 2.1 HUB
            </h2>
            <p className="text-[11px] font-mono text-[#7D8494] mt-0.5">
              Continuous multi-source feed ingestion with sub-0.05ms Bloom Filter membership verification
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={exportSTIX21}
            className="btn-secondary text-xs font-mono font-bold py-1.5"
          >
            <Download className="w-3.5 h-3.5 text-[#FF5500]" />
            <span>EXPORT STIX 2.1 JSON</span>
          </button>
          <button
            onClick={fetchIntel}
            className="p-1.5 bg-[#1A1E27] hover:bg-[#252B37] text-[#C0C6D2] rounded border border-[#2B313E] transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {message && (
        <div className="p-3 bg-[#0B0D11] border border-[#00E599]/40 text-[#00E599] rounded text-xs font-mono flex items-center justify-between">
          <span className="flex items-center gap-2"><Check className="w-3.5 h-3.5" /> {message}</span>
          <button onClick={() => setMessage('')} className="text-[#8C93A3] hover:text-white">&times;</button>
        </div>
      )}

      {/* Active Threat Feeds Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {(intelData?.active_threat_feeds || [
          { name: "AlienVault OTX", protocol: "TAXII 2.1", indicators: 4500, status: "ACTIVE" },
          { name: "Abuse.ch ThreatFox", protocol: "REST/STIX", indicators: 8200, status: "ACTIVE" },
          { name: "CERT-In National Feed", protocol: "TAXII 2.1", indicators: 3100, status: "SYNCED" },
          { name: "Vajra Threat Exchange", protocol: "STIX 2.1", indicators: 240, status: "ONLINE" }
        ]).map((feed, idx) => (
          <div key={idx} className="card-panel p-4 border-[#232730]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono font-bold text-[#F2F4F8]">{feed.name}</span>
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9.5px] font-mono font-bold badge-emerald">
                <span className="w-1 h-1 rounded-full bg-[#00E599] animate-pulse" />
                {feed.status}
              </span>
            </div>
            <div className="text-[11px] text-[#7D8494] font-mono">Protocol: <span className="text-[#C0C6D2]">{feed.protocol}</span></div>
            <div className="text-[11px] text-[#7D8494] font-mono mt-0.5">Indicators: <span className="text-[#FF5500] font-bold">{feed.indicators}</span></div>
          </div>
        ))}
      </div>

      {/* Dual Column: Add Blacklist vs Add Whitelist */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        
        {/* Add Blacklist */}
        <div className="card-panel p-5 border-[#232730]">
          <h3 className="text-xs font-mono font-bold text-[#F2F4F8] uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-[#FF3B30]" />
            ADD THREAT INDICATOR TO ACTIVE BLACKLIST
          </h3>

          <form onSubmit={handleAddBlacklist} className="space-y-3 text-xs font-mono">
            <div>
              <label className="block text-[11px] font-mono font-semibold text-[#8C93A3] mb-1">Malicious Domain Name</label>
              <input
                type="text"
                placeholder="e.g., evil-phishing-target.xyz"
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                className="w-full input-clean"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono font-semibold text-[#8C93A3] mb-1">Threat Classification</label>
              <select
                value={threatType}
                onChange={(e) => setThreatType(e.target.value)}
                className="w-full input-clean font-sans"
              >
                <option value="C2 / Botnet Server">C2 / Botnet Server</option>
                <option value="Phishing & Impersonation">Phishing & Impersonation</option>
                <option value="Ransomware Payment Gate">Ransomware Payment Gate</option>
                <option value="Data Exfiltration Endpoint">Data Exfiltration Endpoint</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading || !newDomain}
              className="w-full btn-primary py-2 font-mono font-bold text-xs disabled:opacity-50"
            >
              ADD TO BLOOM FILTER &amp; SINKHOLE
            </button>
          </form>
        </div>

        {/* Add Whitelist */}
        <div className="card-panel p-5 border-[#232730]">
          <h3 className="text-xs font-mono font-bold text-[#F2F4F8] uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#00E599]" />
            ADD DOMAIN TO PERMANENT SOVEREIGN WHITELIST
          </h3>

          <form onSubmit={handleAddWhitelist} className="space-y-3 text-xs font-mono">
            <div>
              <label className="block text-[11px] font-mono font-semibold text-[#8C93A3] mb-1">Trusted Sovereign Domain</label>
              <input
                type="text"
                placeholder="e.g., space-telemetry.isro.gov.in"
                value={whitelistDomain}
                onChange={(e) => setWhitelistDomain(e.target.value)}
                className="w-full input-clean"
              />
            </div>

            <p className="text-[11px] text-[#7D8494] leading-relaxed font-sans">
              Whitelisted domains bypass AI inspection and are resolved directly via Tier 1 with sub-0.1ms latency.
            </p>

            <button
              type="submit"
              disabled={loading || !whitelistDomain}
              className="w-full btn-secondary py-2 font-mono font-bold text-xs disabled:opacity-50"
            >
              ADD TO SOVEREIGN WHITELIST
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
