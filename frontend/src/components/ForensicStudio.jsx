import React, { useState } from 'react';
import { FileSearch, Upload, ShieldAlert, CheckCircle2, Clock, ArrowRight, Server, AlertTriangle, ShieldCheck, Download, Lock, Radio } from 'lucide-react';
import { api } from '../services/api';

export default function ForensicStudio() {
  const [activeFileTab, setActiveFileTab] = useState('PCAP');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [quarantinedIps, setQuarantinedIps] = useState(new Set());

  const handleFileUpload = async (file) => {
    if (!file) return;
    setLoading(true);
    setReport(null);
    try {
      let res;
      if (activeFileTab === 'PCAP') {
        res = await api.uploadPcap(file);
      } else {
        res = await api.uploadZeek(file);
      }
      setReport(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const runDemoAnalysis = async () => {
    setLoading(true);
    const sampleZeek = `#separator \\x09
#set_separator	,
#empty_spec	(empty)
#unset_spec	-
#path	dns
#fields	ts	uid	id.orig_h	id.orig_p	id.resp_h	id.resp_p	proto	trans_id	rtt	query	qclass_name	qtype_name	rcode_name	answers	TTLs
1787070001.12	Cabc123	192.168.10.45	54321	192.168.10.1	53	udp	101	0.012	isro.gov.in	C_INTERNET	A	NOERROR	115.112.238.106	300
1787070002.34	Cabc124	192.168.10.45	54322	192.168.10.1	53	udp	102	0.015	telemetry.ursc.gov.in	C_INTERNET	A	NOERROR	115.112.238.106	300
1787070003.56	Cabc125	192.168.10.88	54323	192.168.10.1	53	udp	103	0.011	q7z8p49m21lk.biz	C_INTERNET	A	NXDOMAIN	0.0.0.0	60
1787070004.78	Cabc126	192.168.10.88	54324	192.168.10.1	53	udp	104	0.022	ab89fc12d09e3a.ru	C_INTERNET	A	NXDOMAIN	0.0.0.0	60
1787070005.90	Cabc127	192.168.10.99	54325	192.168.10.1	53	udp	105	0.010	c2VjcmV0X3BzbHZfdHJhamVjdG9yeQ==.tunnel.darknet.cc	C_INTERNET	TXT	NOERROR	0.0.0.0	60
1787070006.12	Cabc128	10.0.4.22	54326	192.168.10.1	53	udp	106	0.018	c2-cobaltstrike-listener.xyz	C_INTERNET	A	NOERROR	0.0.0.0	60
1787070007.24	Cabc129	10.0.4.22	54327	192.168.10.1	53	udp	107	0.019	dga-locky-9938f.net	C_INTERNET	A	NOERROR	0.0.0.0	60
`;
    try {
      const blob = new Blob([sampleZeek], { type: 'text/plain' });
      const file = new File([blob], "APT29_ISRO_GroundStation_Trace.log");
      const res = await api.uploadZeek(file);
      setReport(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleQuarantine = (ip) => {
    setQuarantinedIps(prev => {
      const next = new Set(prev);
      if (next.has(ip)) {
        next.delete(ip);
      } else {
        next.add(ip);
      }
      return next;
    });
  };

  return (
    <div className="space-y-5 font-sans">
      {/* Header Banner */}
      <div className="card-panel p-5 border-[#232730] tactical-corner">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded bg-[#1A1E26] border border-[#2F3646] flex items-center justify-center text-[#FF5500]">
              <FileSearch className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[#F2F4F8]">
                PASSIVE INCIDENT FORENSICS & OFFLINE PCAP / ZEEK PARSER
              </h2>
              <p className="text-[11px] font-mono text-[#7D8494] mt-0.5">
                Requirement #5: Binary wire packet inspection, C2 beacon correlation & automated infected host quarantine
              </p>
            </div>
          </div>

          <div className="flex items-center p-1 bg-[#0B0D11] rounded border border-[#232730] text-xs font-mono font-bold">
            <button
              onClick={() => setActiveFileTab('PCAP')}
              className={`px-3 py-1 rounded transition-all ${
                activeFileTab === 'PCAP' ? 'bg-[#FF5500] text-white shadow-sm' : 'text-[#8C93A3] hover:text-white'
              }`}
            >
              PCAP Wire Stream
            </button>
            <button
              onClick={() => setActiveFileTab('ZEEK')}
              className={`px-3 py-1 rounded transition-all ${
                activeFileTab === 'ZEEK' ? 'bg-[#FF5500] text-white shadow-sm' : 'text-[#8C93A3] hover:text-white'
              }`}
            >
              Zeek Log TSV
            </button>
          </div>
        </div>

        {/* Dual Upload Section: Drag & Drop + Instant Incident Sandbox */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mt-5">
          {/* Dropzone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={`lg:col-span-8 border border-dashed rounded p-6 text-center transition-all ${
              dragOver ? 'border-[#FF5500] bg-[#FF5500]/10' : 'border-[#2F3646] bg-[#0E1116] hover:border-[#4B5366]'
            }`}
          >
            <div className="max-w-md mx-auto flex flex-col items-center">
              <div className="w-10 h-10 rounded bg-[#161921] flex items-center justify-center text-[#A0A6B5] mb-2.5 border border-[#2B313E] shadow-sm">
                <Upload className="w-4 h-4 text-[#FF5500]" />
              </div>
              <h3 className="text-xs font-mono font-bold text-[#F2F4F8] uppercase">
                Drag and drop your {activeFileTab === 'PCAP' ? '.pcap / .pcapng' : 'Zeek dns.log'} capture file
              </h3>
              <p className="text-[11px] font-sans text-[#7D8494] mt-0.5 mb-4">
                Automated wire decapsulation, Shannon entropy payload profiling, and compromised endpoint correlation.
              </p>

              <label className="btn-primary cursor-pointer text-xs">
                <span>Select File from Machine</span>
                <input
                  type="file"
                  accept={activeFileTab === 'PCAP' ? '.pcap,.pcapng,.cap' : '.tsv,.log,.txt'}
                  onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Quick Incident Sandbox Card */}
          <div className="lg:col-span-4 card-panel p-4 flex flex-col justify-between border-[#232730]">
            <div>
              <div className="flex items-center space-x-1.5 text-[#FF3B30] text-[10px] font-mono font-bold uppercase tracking-wider mb-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>PRE-PACKAGED INCIDENT TRACE</span>
              </div>
              <h4 className="text-xs font-mono font-bold text-[#F2F4F8] mb-1">ISRO Telemetry Ground Incident</h4>
              <p className="text-[11px] font-sans text-[#8C93A3] leading-relaxed">
                Contains simulated DNS tunneling payloads, Conficker DGA beacons, and sovereign ISRO queries.
              </p>
            </div>

            <button
              onClick={runDemoAnalysis}
              disabled={loading}
              className="mt-3 w-full btn-secondary text-xs font-mono font-bold py-2"
            >
              <FileSearch className="w-3.5 h-3.5 text-[#00E599]" />
              <span>LOAD SAMPLE INCIDENT TRACE</span>
            </button>
          </div>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="card-panel p-8 text-center font-mono text-xs text-[#8C93A3] border-[#232730]">
          <div className="inline-block w-5 h-5 border-2 border-[#FF5500] border-t-transparent rounded-full animate-spin mb-2" />
          <div className="text-xs font-mono font-bold text-[#F2F4F8] uppercase">PARSING WIRE PACKETS THROUGH 4-TIER PIPELINE...</div>
          <div className="text-[11px] text-[#7D8494] mt-0.5">Extracting DNS datagrams and correlating C2 beacon frequencies</div>
        </div>
      )}

      {/* Forensic Report Output */}
      {report && report.status === 'SUCCESS' && (
        <div className="card-panel p-5 space-y-5 border-[#232730]">
          {/* Top Summary Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#232730]">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded badge-emerald">
                  ANALYSIS COMPLETE
                </span>
                <span className="text-xs font-mono font-bold text-[#F2F4F8]">{report.filename}</span>
              </div>
              <p className="text-[11px] font-mono text-[#7D8494] mt-0.5">
                Completed batch evaluation in <span className="text-[#00E599] font-bold">{report.analysis_duration_sec}s</span>
              </p>
            </div>

            <div className="flex items-center space-x-5 text-right font-mono text-xs">
              <div>
                <span className="text-[10px] text-[#7D8494] uppercase block">Total Sessions</span>
                <span className="text-base font-bold text-[#F2F4F8]">{report.total_dns_records_parsed || report.total_dns_packets_parsed}</span>
              </div>
              <div className="border-l border-[#232730] pl-5">
                <span className="text-[10px] text-[#7D8494] uppercase block">Malicious Detected</span>
                <span className="text-base font-bold text-[#FF3B30]">{report.malicious_queries_detected} ({report.threat_percentage}%)</span>
              </div>
            </div>
          </div>

          {/* Compromised Host Quarantine Cards */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#F2F4F8] flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-[#FF3B30]" />
                IDENTIFIED COMPROMISED ENDPOINTS ({report.compromised_hosts?.length || 0})
              </h3>
              <span className="text-[10px] text-[#7D8494] font-mono">AUTOMATED ZERO-TRUST QUARANTINE</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs">
              {report.compromised_hosts?.map((host, idx) => {
                const isQuarantined = quarantinedIps.has(host.ip);
                return (
                  <div key={idx} className={`p-3.5 rounded border transition-all ${
                    isQuarantined ? 'bg-[#FF3B30]/10 border-[#FF3B30]/40' : 'bg-[#15181F] border-[#232730]'
                  } flex items-center justify-between`}>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#F2F4F8]">{host.ip}</span>
                        <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase rounded badge-rose">
                          {host.severity}
                        </span>
                        {isQuarantined && (
                          <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase rounded bg-[#FF3B30] text-white flex items-center gap-1">
                            <Lock className="w-2.5 h-2.5" /> QUARANTINED
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#8C93A3] mt-1 font-sans">
                        Infection Ratio: <span className="text-[#FF3B30] font-mono font-bold">{host.infection_ratio_pct}%</span> ({host.blocked_queries} / {host.total_queries} queries malicious)
                      </div>
                      <div className="text-[10px] text-[#7D8494] mt-0.5">
                        Threat Types: <span className="text-[#E2E6EE]">{host.threat_types?.join(', ')}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => toggleQuarantine(host.ip)}
                      className={`px-2.5 py-1 text-xs font-mono font-bold rounded transition border ${
                        isQuarantined
                          ? 'bg-[#1C2029] hover:bg-[#252B37] text-[#C7CBD4] border-[#2B313E]'
                          : 'bg-[#FF3B30]/20 hover:bg-[#FF3B30]/30 text-[#FF3B30] border-[#FF3B30]/40'
                      }`}
                    >
                      {isQuarantined ? 'RELEASE' : 'QUARANTINE'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sample Parsed Event Log */}
          <div>
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#F2F4F8] mb-2.5">
              EXTRACTED INCIDENT DNS SESSIONS
            </h3>
            <div className="divide-y divide-[#232730] bg-[#0B0D11] rounded border border-[#232730] max-h-56 overflow-y-auto font-mono text-xs">
              {report.sample_events?.map((ev, i) => {
                const isBlock = ev.verdict === 'BLOCK';
                return (
                  <div key={i} className="p-2.5 px-3 flex items-center justify-between hover:bg-[#15181F] transition">
                    <div className="flex items-center space-x-2.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${isBlock ? 'bg-[#FF3B30]' : 'bg-[#00E599]'}`} />
                      <span className="text-[#E2E6EE] font-medium text-xs">{ev.domain}</span>
                      <span className="text-[#7D8494] text-[10.5px]">({ev.client_ip})</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className={`text-[11px] ${isBlock ? 'text-[#FF3B30] font-bold' : 'text-[#00E599] font-bold'}`}>
                        {ev.threat_category}
                      </span>
                      <span className={`px-1.5 py-0.5 text-[9px] font-bold rounded uppercase ${
                        isBlock ? 'badge-rose' : 'badge-emerald'
                      }`}>
                        {ev.verdict}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
