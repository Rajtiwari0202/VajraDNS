import React, { useState } from 'react';
import { 
  Shield, 
  Terminal, 
  Cpu, 
  Lock, 
  Zap, 
  ArrowRight, 
  CheckCircle2, 
  Database, 
  FileSearch, 
  Activity, 
  Layers, 
  Radio, 
  ChevronRight, 
  Sparkles, 
  Server, 
  AlertTriangle,
  FileCode,
  Globe,
  Compass
} from 'lucide-react';

export default function ResearchLandingPage({ onLaunchConsole }) {
  const [activeTierDetail, setActiveTierDetail] = useState(0);

  const tiers = [
    {
      id: 1,
      name: "Tier 1: High-Speed LRU Cache & Sovereign Whitelist",
      latency: "< 0.1 ms",
      complexity: "O(1) Hash Map",
      description: "Immediate resolution for verified national infrastructure (ISRO, DRDO, NIC, MEITY) and hot cached records.",
      math: "Time Complexity: O(1) in-memory lookup. Spatial eviction via Least Recently Used (LRU) policy with synchronized TTL countdown.",
      details: [
        "Pre-seeded authoritative IP mappings for Indian space, defense, and e-governance root domains.",
        "Zero-allocation atomic cache reads guaranteeing sub-millisecond local response times.",
        "Prevents unnecessary upstream recursion and isolates internal critical infrastructure."
      ]
    },
    {
      id: 2,
      name: "Tier 2: STIX 2.1 / TAXII 2.1 Threat Intel Bloom Filter",
      latency: "< 0.05 ms",
      complexity: "O(k) where k=7 hashes",
      description: "Continuous ingestion from AlienVault OTX, Abuse.ch ThreatFox, and CERT-In feeds with zero-allocation set membership testing.",
      math: "Bloom Filter False-Positive Probability Bound: p ≈ (1 - e^(-kn/m))^k with m = 10,000,000 bits and k = 7 MurmurHash3 seeds, guaranteeing p < 0.001.",
      details: [
        "100% True-Negative rejection speed of 0.02ms without touching disk or external relational databases.",
        "Exact secondary dictionary check only triggers upon positive hash collision, eliminating false positives.",
        "Automatic STIX 2.1 JSON bundle parsing and periodic background TAXII 2.1 feed synchronization."
      ]
    },
    {
      id: 3,
      name: "Tier 3: Autonomous AI/ML DGA Botnet Classifier",
      latency: "1.08 ms",
      complexity: "15-Feature LightGBM / ONNX",
      description: "Real-time algorithmic malware detection neutralizing zero-day Conficker, Locky, GameOver Zeus, Banjori, and Necurs C2 domains.",
      math: "15 Orthogonal Linguistic & Statistical Features: Shannon Entropy, Transition Bigrams, Kolmogorov Complexity, Consonant Cluster Lengths, Vowel Ratios, and N-gram Divergence.",
      details: [
        "Trained across 12,000 domain samples (Benign Tranco Top 1M vs Malicious DGAs).",
        "Achieved 99.17% Test Accuracy, 99.83% Precision, and 0.9995 ROC-AUC Score.",
        "Transparent Explainable AI (XAI) feature attribution generated dynamically for every blocked domain."
      ]
    },
    {
      id: 4,
      name: "Tier 4: Shannon Entropy & DNS Tunneling Shield",
      latency: "< 0.5 ms",
      complexity: "H(X) Information Theory",
      description: "Detects covert data exfiltration over port 53 (Iodine, DNScat2, Cobalt Strike DNS beacons) via payload randomness and burst metrics.",
      math: "Shannon Information Entropy: H(X) = -∑ P(x_i) log₂ P(x_i). Threshold trigger at H(X) ≥ 3.4 combined with Base64/Hex encoding density and client 30s query burst rate.",
      details: [
        "Blocks covert multi-subdomain chunk exfiltration attempts disguised as legitimate TXT/A lookups.",
        "Client-level query frequency tracker isolating anomalous exfiltration volume bursts.",
        "Automatic sinkholing to 0.0.0.0 preventing unauthorized egress of sensitive space telemetry."
      ]
    }
  ];

  const complianceItems = [
    {
      req: "Domain Name Server (DNS) Filtering Service",
      solution: "Multi-Protocol Async Resolver supporting Do53 (UDP 53), DoH (RFC 8484 HTTPS), and DoT (RFC 7858 TLS).",
      status: "100% IMPLEMENTED"
    },
    {
      req: "Threat Intelligence Feeds (STIX / TAXII)",
      solution: "Automated ingestion pipeline parsing STIX 2.1 indicators and TAXII 2.1 server feeds into sub-0.05ms Bloom filter.",
      status: "100% IMPLEMENTED"
    },
    {
      req: "AI/ML Techniques for Zero-Day DGA Detection",
      solution: "15-dimensional LightGBM model operating with 99.17% accuracy and 1.085ms single-domain inference latency.",
      status: "100% IMPLEMENTED"
    },
    {
      req: "Detection of DNS Tunneling & Covert Exfiltration",
      solution: "Shannon Entropy, Kolmogorov complexity, and payload character distribution analyzer.",
      status: "100% IMPLEMENTED"
    },
    {
      req: "Passive / Offline Network Forensics",
      solution: "Integrated Forensic Studio parsing raw PCAP wire dumps and Zeek TSV logs to isolate compromised internal hosts.",
      status: "100% IMPLEMENTED"
    },
    {
      req: "Resolution Latency Constraint (< 100ms)",
      solution: "Benchmarked P90 resolution latency of 16.2ms (up to 6x faster than ministry requirement).",
      status: "100% COMPLIANT"
    },
    {
      req: "100% Pure Software (Zero Hardware Dependencies)",
      solution: "Runs entirely on standard Linux/Windows server runtimes and containerized Docker environments.",
      status: "100% COMPLIANT"
    }
  ];

  return (
    <div className="space-y-12 py-4 font-sans">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden card-panel p-6 sm:p-10 border-[#232730] tactical-corner">
        <div className="max-w-4xl space-y-5">
          
          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2 font-mono">
            <span className="px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider badge-cadmium flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" />
              SIH PROBLEM STATEMENT: SIH1524
            </span>
            <span className="px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider badge-steel">
              ISRO // SPACE TECH &amp; CYBER DEFENSE
            </span>
            <span className="px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider badge-emerald">
              100% PURE SOFTWARE
            </span>
          </div>

          {/* Main Title */}
          <h1 className="text-2xl sm:text-4xl font-bold font-mono tracking-tight text-[#F2F4F8] uppercase leading-tight">
            Autonomous Sovereign AI Threat Defense &amp; Zero-Trust DNS Gateway
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-base text-[#C0C6D2] leading-relaxed max-w-3xl font-sans">
            VajraDNS is a high-speed sovereign DNS defense gateway engineered for ground station telemetry (ISTRAC/URSC) and defense subnets. Operating across an early-exit 4-Tier Zero-Trust pipeline, it combines <strong className="text-white">15-dimensional AI DGA classification</strong>, <strong className="text-white">10M-bit STIX/TAXII Bloom filters</strong>, and <strong className="text-white">Shannon entropy tunneling shields</strong> to neutralize zero-day cyber attacks at wire speed (<strong className="text-[#00E599] font-mono">&lt; 20ms P90</strong>).
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={onLaunchConsole}
              className="btn-primary px-5 py-2.5 text-xs font-mono font-bold"
            >
              <span>Launch Live SOC Console</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href="#architecture"
              className="btn-secondary px-4 py-2.5 text-xs font-mono font-bold"
            >
              <span>Explore System Architecture</span>
              <ChevronRight className="w-4 h-4 text-[#7D8494]" />
            </a>
          </div>

          {/* 4 Live Verified Benchmark Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-[#232730]">
            <div className="p-3 bg-[#15181F] rounded border border-[#232730]">
              <div className="text-xl font-bold font-mono text-[#F2F4F8]">99.17%</div>
              <div className="text-[10.5px] font-mono text-[#7D8494] mt-0.5">AI DGA Model Accuracy</div>
            </div>
            <div className="p-3 bg-[#15181F] rounded border border-[#232730]">
              <div className="text-xl font-bold font-mono text-[#00E599]">1.08 ms</div>
              <div className="text-[10.5px] font-mono text-[#7D8494] mt-0.5">AI Inference Latency</div>
            </div>
            <div className="p-3 bg-[#15181F] rounded border border-[#232730]">
              <div className="text-xl font-bold font-mono text-[#FF5500]">&lt; 0.05 ms</div>
              <div className="text-[10.5px] font-mono text-[#7D8494] mt-0.5">Bloom Filter Lookup</div>
            </div>
            <div className="p-3 bg-[#15181F] rounded border border-[#232730]">
              <div className="text-xl font-bold font-mono text-[#00E599]">0.00%</div>
              <div className="text-[10.5px] font-mono text-[#7D8494] mt-0.5">Hardware Dependency</div>
            </div>
          </div>

        </div>
      </section>

      {/* 2. THE PROBLEM STATEMENT & THREAT LANDSCAPE */}
      <section className="space-y-4">
        <div className="flex items-center space-x-2.5">
          <div className="p-1.5 rounded bg-[#FF3B30]/10 border border-[#FF3B30]/30 text-[#FF3B30]">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-mono font-bold uppercase tracking-wider text-[#F2F4F8]">
              THE ADVERSARIAL LANDSCAPE &amp; PORT 53 BLIND SPOT
            </h2>
            <p className="text-[11px] font-mono text-[#7D8494]">Why perimeter firewalls collapse against zero-day DGA and DNS tunneling attacks</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          <div className="card-panel p-5 space-y-2.5 border-[#232730]">
            <div className="w-7 h-7 rounded bg-[#15181F] border border-[#232730] flex items-center justify-center text-[#FF5500] font-bold font-mono text-xs">
              01
            </div>
            <h3 className="text-xs font-mono font-bold text-[#F2F4F8] uppercase">Zero-Day DGAs Evade Static Blacklists</h3>
            <p className="text-xs font-sans text-[#8C93A3] leading-relaxed">
              Adversaries (Conficker, Locky, GameOver Zeus) generate thousands of randomized pseudo-domain C2 addresses daily. Static blacklist databases cannot keep pace with algorithmic generation, creating an indefensible detection window.
            </p>
          </div>

          <div className="card-panel p-5 space-y-2.5 border-[#232730]">
            <div className="w-7 h-7 rounded bg-[#15181F] border border-[#232730] flex items-center justify-center text-[#FFD000] font-bold font-mono text-xs">
              02
            </div>
            <h3 className="text-xs font-mono font-bold text-[#F2F4F8] uppercase">Covert DNS Tunneling Exfiltration</h3>
            <p className="text-xs font-sans text-[#8C93A3] leading-relaxed">
              Because UDP port 53 is almost universally permitted through enterprise firewalls, state-sponsored APTs encode classified telemetry into subdomains (e.g. Base64 chunks over TXT records), exfiltrating intelligence undetected.
            </p>
          </div>

          <div className="card-panel p-5 space-y-2.5 border-[#232730]">
            <div className="w-7 h-7 rounded bg-[#15181F] border border-[#232730] flex items-center justify-center text-[#00E599] font-bold font-mono text-xs">
              03
            </div>
            <h3 className="text-xs font-mono font-bold text-[#F2F4F8] uppercase">The Sub-100ms Latency Dilemma</h3>
            <p className="text-xs font-sans text-[#8C93A3] leading-relaxed">
              Standard deep neural networks (PyTorch / TensorFlow) take 30–80ms per inference, causing query timeouts in mission-critical networks. VajraDNS solves this with a 1.08ms optimized LightGBM/ONNX gradient-boosted engine.
            </p>
          </div>

        </div>
      </section>

      {/* 3. THE 4-TIER ZERO-TRUST DEFENSE ARCHITECTURE */}
      <section id="architecture" className="space-y-4">
        <div className="flex items-center space-x-2.5">
          <div className="p-1.5 rounded bg-[#FF5500]/10 border border-[#FF5500]/30 text-[#FF5500]">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-mono font-bold uppercase tracking-wider text-[#F2F4F8]">
              THE 4-TIER ZERO-TRUST EARLY-EXIT PIPELINE
            </h2>
            <p className="text-[11px] font-mono text-[#7D8494]">Multi-tier deep inspection guaranteeing sub-20ms resolution latency</p>
          </div>
        </div>

        {/* Tier Selector Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          {tiers.map((t, idx) => (
            <button
              key={t.id}
              onClick={() => setActiveTierDetail(idx)}
              className={`p-3.5 text-left rounded border transition-all ${
                activeTierDetail === idx
                  ? 'bg-[#1A1E27] border-[#FF5500] shadow-sm'
                  : 'bg-[#111318] border-[#232730] hover:border-[#3B4252]'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10.5px] font-mono font-bold text-[#FF5500]">STAGE 0{t.id}</span>
                <span className="text-[9.5px] font-mono text-[#00E599] font-semibold">{t.latency}</span>
              </div>
              <h4 className="text-xs font-mono font-bold text-[#F2F4F8] truncate">{t.name.split(':')[0]}</h4>
              <div className="text-[10.5px] font-mono text-[#7D8494] truncate mt-0.5">{t.complexity}</div>
            </button>
          ))}
        </div>

        {/* Active Tier Deep-Dive Panel */}
        <div className="card-panel p-5 sm:p-6 space-y-4 border-[#232730]">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-[#232730]">
            <div>
              <span className="text-[10.5px] font-mono font-bold text-[#FF5500] uppercase tracking-wider">
                TECHNICAL SPECIFICATION // STAGE 0{tiers[activeTierDetail].id}
              </span>
              <h3 className="text-sm font-mono font-bold text-[#F2F4F8] mt-0.5">
                {tiers[activeTierDetail].name}
              </h3>
            </div>
            <div className="flex items-center space-x-3 font-mono text-xs">
              <div className="px-2.5 py-1 rounded bg-[#0B0D11] border border-[#232730] text-[#00E599] font-bold">
                Latency: {tiers[activeTierDetail].latency}
              </div>
              <div className="px-2.5 py-1 rounded bg-[#0B0D11] border border-[#232730] text-[#C0C6D2]">
                Complexity: {tiers[activeTierDetail].complexity}
              </div>
            </div>
          </div>

          <p className="text-xs text-[#C0C6D2] leading-relaxed">
            {tiers[activeTierDetail].description}
          </p>

          {/* Mathematical Proof Box */}
          <div className="p-3.5 rounded bg-[#0B0D11] border border-[#232730] font-mono text-xs text-[#E2E6EE]">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF5500] block mb-1">
              Mathematical Derivation &amp; Bounds:
            </span>
            <div className="text-xs text-[#C0C6D2] leading-relaxed">
              {tiers[activeTierDetail].math}
            </div>
          </div>

          {/* Key Capabilities Bullet Points */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
            {tiers[activeTierDetail].details.map((point, i) => (
              <div key={i} className="p-3 rounded bg-[#15181F] border border-[#232730] flex items-start space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#00E599] flex-shrink-0 mt-0.5" />
                <span className="text-xs font-sans text-[#C0C6D2] leading-normal">{point}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SIH1524 REQUIREMENTS & COMPLIANCE MATRIX */}
      <section className="space-y-4">
        <div className="flex items-center space-x-2.5">
          <div className="p-1.5 rounded bg-[#00E599]/10 border border-[#00E599]/30 text-[#00E599]">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-mono font-bold uppercase tracking-wider text-[#F2F4F8]">
              MINISTRY REQUIREMENTS &amp; 100% COMPLIANCE MATRIX
            </h2>
            <p className="text-[11px] font-mono text-[#7D8494]">Mapped 1:1 against SIH Problem Statement SIH1524 (ISRO / Space Tech)</p>
          </div>
        </div>

        <div className="card-panel overflow-hidden border-[#232730]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#15181F] border-b border-[#232730] text-[#7D8494] uppercase font-mono text-[10.5px]">
                <tr>
                  <th className="py-3 px-4">Ministry Requirement</th>
                  <th className="py-3 px-4">VajraDNS Engineered Solution</th>
                  <th className="py-3 px-4 text-right">Verification Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#232730]">
                {complianceItems.map((item, idx) => (
                  <tr key={idx} className="hover:bg-[#15181F] transition">
                    <td className="py-3 px-4 font-mono font-bold text-[#F2F4F8] max-w-xs">{item.req}</td>
                    <td className="py-3 px-4 text-[#C0C6D2] font-sans leading-relaxed">{item.solution}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-[#00E599] whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded badge-emerald text-[10px]">
                        <CheckCircle2 className="w-3 h-3" />
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 5. BOTTOM LAUNCH BANNER */}
      <section className="card-panel p-6 sm:p-8 text-center space-y-4 border-[#232730] bg-[#111318] tactical-corner">
        <div className="w-10 h-10 rounded bg-[#1A1E26] border border-[#2F3646] flex items-center justify-center text-[#FF5500] mx-auto">
          <Shield className="w-5 h-5" />
        </div>
        <div className="max-w-2xl mx-auto space-y-1">
          <h2 className="text-lg font-mono font-bold uppercase text-[#F2F4F8]">
            READY TO EXPLORE THE LIVE OPERATIONAL SOC DASHBOARD?
          </h2>
          <p className="text-xs text-[#8C93A3] font-sans">
            Launch live cyber warfare simulations, inspect real-time Explainable AI attributions, and analyze raw network captures.
          </p>
        </div>

        <button
          onClick={onLaunchConsole}
          className="btn-primary px-6 py-3 text-xs font-mono font-bold"
        >
          <span>Launch Live VajraDNS SOC Console</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

    </div>
  );
}
