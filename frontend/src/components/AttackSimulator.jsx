import React, { useState } from 'react';
import { Zap, Play, CheckCircle2, ShieldAlert, Cpu, ArrowRight, ShieldCheck, Activity, Radio, AlertOctagon } from 'lucide-react';
import { api } from '../services/api';

export default function AttackSimulator({ onAttackTriggered }) {
  const [running, setRunning] = useState(false);
  const [activeSimulation, setActiveSimulation] = useState(null);
  const [lastBatch, setLastBatch] = useState(null);

  const triggerAttack = async (type) => {
    setRunning(true);
    setActiveSimulation(type);
    setLastBatch(null);
    try {
      const data = await api.simulateAttack(type);
      setLastBatch(data);
      if (onAttackTriggered) onAttackTriggered(data);
    } catch (err) {
      console.error(err);
    } finally {
      setRunning(false);
      setActiveSimulation(null);
    }
  };

  const simulationCards = [
    {
      id: 'dga',
      title: 'Botnet DGA Wave Attack',
      desc: 'Simulates Conficker, Locky, and GameOver Zeus algorithmic C2 domains.',
      badge: 'TIER 3 // AI DGA',
      badgeClass: 'badge-cadmium',
      actionLabel: 'Launch DGA Attack',
      icon: Cpu,
      accentColor: 'text-[#FF5500]'
    },
    {
      id: 'tunneling',
      title: 'DNS Tunneling Exfiltration',
      desc: 'Fires high-entropy Base64/Hex data chunks over TXT records.',
      badge: 'TIER 4 // SHANNON SHIELD',
      badgeClass: 'badge-amber',
      actionLabel: 'Launch Tunneling',
      icon: ShieldAlert,
      accentColor: 'text-[#FFD000]'
    },
    {
      id: 'clean',
      title: 'Sovereign Telemetry Traffic',
      desc: 'Resolves legitimate Indian defense (ISRO, DRDO, NIC) and enterprise domains.',
      badge: 'TIER 1 // WHITELIST',
      badgeClass: 'badge-emerald',
      actionLabel: 'Send Sovereign Traffic',
      icon: ShieldCheck,
      accentColor: 'text-[#00E599]'
    },
    {
      id: 'all',
      title: 'Synchronized Cyber Warfare',
      desc: 'Blended burst of benign lookups and zero-day cyber attack vectors.',
      badge: 'FULL PIPELINE AUDIT',
      badgeClass: 'badge-steel',
      actionLabel: 'Run Full Simulation',
      icon: Activity,
      accentColor: 'text-[#F2F4F8]'
    }
  ];

  return (
    <div className="space-y-5 font-sans">
      {/* Header Banner */}
      <div className="card-panel p-5 border-[#232730] tactical-corner">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded bg-[#1A1E26] border border-[#2F3646] flex items-center justify-center text-[#FF5500]">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[#F2F4F8]">
                LIVE CYBER WARFARE & ADVERSARIAL ATTACK SIMULATOR
              </h2>
              <p className="text-[11px] font-mono text-[#7D8494] mt-0.5">
                Inject synthetic algorithmic threats and clean query streams into the active 4-Tier Zero-Trust Engine
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono text-[10px] text-[#A0A6B5] bg-[#0E1015] px-2.5 py-1 rounded border border-[#232730]">
            <Radio className="w-3 h-3 text-[#00E599] animate-pulse" />
            <span>ATTACK INJECTION PIPELINE ACTIVE</span>
          </div>
        </div>
      </div>

      {/* 4 Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {simulationCards.map((c) => {
          const Icon = c.icon;
          const isThisRunning = running && activeSimulation === c.id;
          return (
            <div key={c.id} className="card-panel-interactive p-4 flex flex-col justify-between border-[#232730]">
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <div className={`w-7 h-7 rounded bg-[#161921] border border-[#2B313E] flex items-center justify-center ${c.accentColor}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <span className={`px-1.5 py-0.5 rounded text-[9.5px] font-mono font-bold ${c.badgeClass}`}>
                    {c.badge}
                  </span>
                </div>

                <h3 className="text-xs font-mono font-bold text-[#F2F4F8] mb-1.5">{c.title}</h3>
                <p className="text-[11px] font-sans text-[#8C93A3] leading-relaxed mb-4">
                  {c.desc}
                </p>
              </div>

              <button
                onClick={() => triggerAttack(c.id)}
                disabled={running}
                className="w-full btn-secondary text-xs font-mono font-bold py-2 disabled:opacity-50"
              >
                {isThisRunning ? (
                  <>
                    <span className="w-3 h-3 border-2 border-zinc-400 border-t-transparent rounded-full animate-spin" />
                    <span>EXECUTING BATCH...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 text-[#FF5500]" />
                    <span>{c.actionLabel}</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Live Simulation Batch Log */}
      {lastBatch && (
        <div className="card-panel p-5 border-[#232730]">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#232730]">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-[#00E599]" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#F2F4F8]">
                EXECUTED BATCH SIMULATION ({lastBatch.simulated_count} REAL-TIME TELEMETRY EVENTS)
              </span>
            </div>
            <span className="text-[10px] text-[#7D8494] font-mono">Streamed to Live WebSocket Ticker</span>
          </div>

          <div className="divide-y divide-[#232730] max-h-64 overflow-y-auto font-mono text-xs">
            {lastBatch.events?.map((ev, i) => {
              const isBlock = ev.verdict === 'BLOCK';
              return (
                <div key={i} className="py-2 px-1 flex items-center justify-between hover:bg-[#15181F] rounded transition">
                  <div className="flex items-center space-x-2.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${isBlock ? 'bg-[#FF3B30]' : 'bg-[#00E599]'}`} />
                    <span className="text-[#E2E6EE] font-medium text-xs">{ev.domain}</span>
                    <span className="text-[#7D8494] text-[10.5px]">({ev.client_ip})</span>
                  </div>
                  <div className="flex items-center space-x-3 text-xs">
                    <span className={`text-[11px] ${isBlock ? 'text-[#FF3B30] font-bold' : 'text-[#00E599] font-bold'}`}>
                      {ev.threat_category}
                    </span>
                    <span className="text-[#7D8494] text-[10.5px]">{ev.latency_ms}ms</span>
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
      )}
    </div>
  );
}
