# ⚡ VajraDNS — Master Team Playbook, Technical Study Guide & Presentation Manual

> **Project ID:** `28_CS_4A_16`  
> **Problem Statement:** Smart India Hackathon — **SIH1524** (*Domain Name Server Filtering Service using Threat Intelligence Feeds and AI/ML Techniques*)  
> **Target Domain:** Space Technology (**ISRO / Department of Space**) & National Critical Cyber Infrastructure  
> **Institution:** Pranveer Singh Institute of Technology (PSIT), Kanpur (Dr. A.P.J. Abdul Kalam Technical University)  
> **Supervisor:** Mr. Mohit Dubey (Assistant Professor)  
> **Team Lead:** Raj Tiwari (`2401640100793`)  
> **Team Members:** Jagriti Mishra (`2401640100542`), Prakhar Pandey (`2401640100726`), Abhishek Shukla (`2401640100035`), Abhishek Saini (`2401640100034`), Suyash Kumar Tiwari (`2401640101053`)

---

## 📌 How to Use This Document
This file is the **single source of truth** for the entire team. Everything needed to understand what we built, study for viva/jury questioning, build the presentation deck, run the live demo, and answer technical deep-dives is documented right here—aligned 100% with the actual source code in `f:\VajraDNS` and the submitted synopsis (`synopsis/Major_Project_Synopsis_VajraDNS.pdf`).

---

## 1. The Big Picture: Problem Statement, Motivation & Why DNS Matters for Space Tech

### 1.1 How DNS Works (RFC 1034 & RFC 1035)
Every network connection—opening a website, fetching satellite telemetry, or malware contacting an attacker's Command & Control (C2) server—begins with a **DNS lookup** converting a human-readable domain (`isro.gov.in`) into an IP address (`115.112.238.106`).

```text
[Client Stub Resolver] ──(UDP/53: isro.gov.in?)──► [Recursive Resolver]
                                                            │
                        ┌───────────────────────────────────┴───────────────────────────────────┐
                        ▼                                   ▼                                   ▼
                 [1. Root (.)]                     [2. TLD (.gov.in)]              [3. Authoritative NS]
             "Ask .in nameservers"              "Ask isro.gov.in NS"              "IP is 115.112.238.106"
```

### 1.2 Why Space & Defense Networks (ISRO Ground Stations) Are Vulnerable
In high-security facilities (ISAC, MCF Hassan, ISTRAC telemetry ground stations, DRDO enclaves), strict perimeter firewalls block unknown outbound HTTP/HTTPS/SSH connections. **However, outbound DNS (Port 53) must remain open** so operational nodes can resolve internal/external services. Adversaries exploit this blind spot in three ways:

1. **Domain Generation Algorithms (DGA Botnets):**
   - Instead of hardcoding one attacker IP/domain (which firewalls easily block), modern malware (`Conficker`, `Locky`, `GameOver Zeus`, `Banjori`, `Necurs`) embeds a mathematical generator seeded by the current date (`YYYY-MM-DD`).
   - Every day, infected machines query thousands of pseudo-random domains (e.g., `q7z8p49m21lk.biz`, `ab89fc12d09e3a.ru`). The attacker only needs to register **one** of them for 10 minutes to regain full remote control. Static blacklists fail completely because tomorrow's domains do not exist today.
2. **Covert DNS Tunneling & Air-Gap Data Exfiltration:**
   - Malware inside a restricted network slices confidential files (credentials, mission coordinates, telemetry logs), encodes them into **Base64** or **Hexadecimal**, and prepends them as subdomains of an attacker-controlled domain:
     - `c2VjcmV0X3BzbHZfdHJhamVjdG9yeQ==.tunnel.darknet.cc` (Base64 for `secret_pslv_trajectory`)
   - Because the enterprise resolver recursively forwards the lookup to `tunnel.darknet.cc`'s authoritative nameserver, **the query itself steals the data out of the firewall without opening a TCP session**.
3. **Foreign Cloud Resolver Dependency:**
   - Relying on public foreign DNS providers (`8.8.8.8` Google, `1.1.1.1` Cloudflare) exposes sovereign DNS query logs outside national jurisdiction, fails inside air-gapped enclaves, and incurs external WAN latencies (40–80 ms+).

### 1.3 What VajraDNS Solves
**VajraDNS** is a **100% pure-software, zero-hardware, sovereign Zero-Trust DNS Gateway & Forensic Analyzer** that inspects every DNS query inline in **under 20 ms** (well inside SIH1524's `<100 ms` SLA) through a **4-Tier Early-Exit Decision Pipeline**.

---

## 2. End-to-End Architecture & Packet Journey

### 2.1 High-Level 4-Tier Early-Exit Architecture

```mermaid
flowchart TD
    A["Incoming Client DNS Traffic<br/>Do53 (UDP 53/5353) | DoH (HTTPS /dns-query) | DoT (TLS 853)<br/>Offline PCAP / Zeek dns.log"] --> B

    subgraph ENGINE["4-Tier Zero-Trust Early-Exit Decision Engine (decision_engine.py)"]
        B["Tier 1: Sovereign Whitelist & LRU Cache<br/>cache.py + SOVEREIGN_AUTHORITATIVE_MAP<br/>(.gov.in, .nic.in, .mil.in, .res.in)"]
        B -->|"HIT (< 0.1 ms)"| ALLOW1["ALLOW: Return Cached / Authoritative IP"]
        B -->|"MISS"| C["Tier 2: STIX 2.1 Threat Intel & Bloom Filter<br/>MD5+SHA256 Bit Array + Exact Dict Guard"]
        C -->|"MATCH (~0.02 ms)"| BLOCK2["BLOCK & SINKHOLE (0.0.0.0)"]
        C -->|"NOT IN BLACKLIST"| D["Tier 3: 16-Feature AI DGA Classifier<br/>DomainFeatureExtractor + LightGBM + XAI"]
        D -->|"DGA prob >= 0.55 (~1.08 ms)"| BLOCK3["BLOCK & SINKHOLE (0.0.0.0) + XAI Reasons"]
        D -->|"BENIGN (prob < 0.55)"| E["Tier 4: Statistical DNS Tunneling Shield<br/>Entropy + Base64/Hex + TXT + 30s Burst"]
        E -->|"tunneling_score >= 45.0 (~0.45 ms)"| BLOCK4["BLOCK & SINKHOLE (0.0.0.0) + Anomaly Reasons"]
        E -->|"CLEAN"| F["Upstream Resolution & Cache Store<br/>dnspython Resolver (350ms timeout)"]
    end

    ALLOW1 --> G["WebSocket Broadcast (/ws/telemetry) & SOC Console"]
    BLOCK2 --> G
    BLOCK3 --> G
    BLOCK4 --> G
    F --> G
```

### 2.2 Real-Time Sequence Flow (Query to SOC Dashboard)

```mermaid
sequenceDiagram
    autonumber
    participant Client as Client / Simulator / Wire
    participant Proxy as dns_engine.py / server.py
    participant T1 as Tier 1 (Cache & Whitelist)
    participant T2 as Tier 2 (Bloom + STIX Dict)
    participant T3 as Tier 3 (Feature Ext + LightGBM)
    participant T4 as Tier 4 (Tunneling Shield)
    participant UI as React SOC Console (WebSocket)

    Client->>Proxy: DNS Query (domain, rtype, client_ip)
    Proxy->>T1: is_whitelisted() & cache.get()
    alt Whitelisted or Cached
        T1-->>Proxy: ALLOW (<0.1ms)
    else Cache Miss
        T1->>T2: bloom_filter.contains(domain)
        alt Bloom Hit + blacklist_exact Hit
            T2-->>Proxy: BLOCK -> Sinkhole 0.0.0.0 (~0.02ms)
        else Clean of Known IOCs
            T2->>T3: extract_features() -> predict_proba()
            alt prob >= 0.55
                T3-->>Proxy: BLOCK -> Sinkhole 0.0.0.0 + XAI (~1.08ms)
            else Not DGA
                T3->>T4: analyze_query() (Entropy, Base64/Hex, Burst)
                alt score >= 45.0
                    T4-->>Proxy: BLOCK -> Sinkhole 0.0.0.0 (~0.45ms)
                else Clean Query
                    T4->>Proxy: resolve_upstream() + cache.put()
                end
            end
        end
    end
    Proxy-->>Client: Wire DNS Response / JSON Verdict
    Proxy->>UI: Broadcast QUERY_EVENT via /ws/telemetry
```

---

## 3. Complete Technical Breakdown of Every Implemented Module

Every team member must understand **what actually runs in our codebase** (exact classes, parameters, math, and UI components).

### 3.1 Multi-Protocol DNS Resolver & API Hub (`backend/core/dns_engine.py`, `backend/server.py`)
* **Async UDP DNS Server (`AsyncUDPDNSServer`):**
  - Uses Python `asyncio.DatagramProtocol` bound to `0.0.0.0:5353` (or `53` when elevated privileges allow).
  - Parses raw DNS wire packets using `dns.message.from_wire(data)`.
  - Calls `DecisionEngine.get_instance().process_query(domain, rtype, client_ip, protocol="Do53_UDP")`.
  - Builds a wire-format DNS reply (`dns.message.make_response()`), sets the Authoritative (`AA`) flag, attaches `A`, `AAAA`, or `TXT` RRsets (`0.0.0.0` with `TTL=60` if blocked), and sends it back asynchronously.
  - Note: Any failure in wire decoding triggers a graceful `SERVFAIL` response instead of crashing the event loop.
* **DNS-over-HTTPS (`DoHHandler` & FastAPI Endpoints):**
  - `GET /dns-query?name=...&type=...`: Returns Google/Cloudflare-compatible DoH JSON (`Status=0` for `NOERROR`, `Status=3` for blocked, plus `VajraTelemetry`).
  - `POST /dns-query`: Accepts RFC 8484 binary `application/dns-message` payloads and returns binary wire answers (`resolve_doh_wire()`).
* **FastAPI Control Plane & WebSockets (`server.py`):**
  - Exposes `/api/query` (Playground), `/api/stats` (Dashboard summary + last 50 queries), `/api/threat-intel` + `/blacklist` + `/whitelist` + `/stix-import`, `/api/forensics/upload-pcap` + `/upload-zeek`, `/api/simulate`, and `/ws/telemetry`.
  - Keeps up to `MAX_HISTORY = 1000` queries in `query_history` and aggregates `hourly_stats` (total, blocked, clean, DGA families, tunneling count, top 5 source IPs).

---

### 3.2 Tier 1: Sovereign Whitelist & In-Memory LRU Cache (`backend/core/cache.py`, `backend/pipeline/decision_engine.py`)
* **Why Tier 1 Exists:** Roughly 80%+ of enterprise/ground-station DNS queries are repeat lookups to trusted domains. Resolving them in `<0.1 ms` keeps average latency tiny and saves CPU from running ML unnecessarily.
* **`VajraDNSCache`:**
  - Singleton dictionary cache (`max_size = 50,000` entries), wrapping `DNSCacheEntry` objects (`domain`, `rtype`, `answers`, `ttl`, `created_at`, `expires_at`).
  - Checks `is_expired` on every `get()`, evicts expired or oldest records, and tracks live `hits`, `misses`, and `hit_rate_pct`.
* **Sovereign Authoritative Protection (`SOVEREIGN_AUTHORITATIVE_MAP` + `is_whitelisted()`):**
  - Pre-seeded in memory (`ttl = 86400s`) with **25 critical Indian government, defense, academic, and enterprise domains** (`isro.gov.in`, `drdo.gov.in`, `nic.in`, `india.gov.in`, `digitalindia.gov.in`, `meity.gov.in`, `mha.gov.in`, `mod.gov.in`, `pmindia.gov.in`, `uidai.gov.in`, `irctc.co.in`, `incometax.gov.in`, `rbi.org.in`, `sbi.co.in`, `aiims.edu`, `iitd.ac.in`, `iitb.ac.in`, `iisc.ac.in`, `google.com`, `github.com`, `cloudflare.com`, `microsoft.com`, `apple.com`, `amazon.in`, `wikipedia.org`).
  - `ThreatIntelligenceManager.is_whitelisted()` inspects **domain hierarchy** (e.g., `telemetry.ursc.gov.in` walks up to `ursc.gov.in` and `gov.in`) and automatically trusts Indian sovereign TLDs: `.gov.in`, `.nic.in`, `.mil.in`, `.res.in`.

---

### 3.3 Tier 2: Probabilistic Bloom Filter & STIX 2.1 Threat Intel (`backend/core/cache.py`, `backend/threat_intel/threat_feed.py`)
* **Mathematical Design of `BloomFilter`:**
  - Given expected indicators $n$ and target false-positive rate $p$, optimal bit-array size $m$ and hash count $k$ are calculated dynamically:
    $$m = -\frac{n \ln(p)}{(\ln 2)^2}, \qquad k = \frac{m}{n} \ln(2)$$
  - Configured in `ThreatIntelligenceManager` with `expected_elements = 100,000` and `false_positive_rate = 0.001` (scales cleanly up to 1,000,000+ indicators in ~1.2 MB RAM).
  - **Double Hashing (`_hashes`):** Uses `MD5` ($h_1$) and `SHA-256` ($h_2$) to synthesize $k$ independent bit positions via $(h_1 + i \cdot h_2) \bmod m$.
  - **Time Complexity:** $O(k)$ constant time (`~0.02 ms`). Guarantees **zero false negatives** (if `contains()` returns `False`, the domain is 100% absent from the blacklist).
* **Zero False-Positive Guard:**
  - Because Bloom filters can theoretically have a tiny false-positive probability, `check_threat_intel()` performs a **two-step lookup**:
    1. Query `self.bloom_filter.contains(domain)` → fast reject (`0.02 ms`).
    2. If `True`, verify against `self.blacklist_exact` (including parent domains) in $O(1)$ before blocking → **effective false positive rate = `0.00%`**.
* **STIX 2.1 Indicator Ingestion (`ingest_stix_bundle`):**
  - Parses standard STIX 2.1 JSON bundles, scans `objects` where `type == "indicator"`, extracts domains matching `[domain-name:value = '...']`, and inserts them live into both the Bloom filter and `blacklist_exact`.
  - Pre-seeded with 15 known C2/phishing/ransomware domains (e.g., `c2-cobaltstrike-listener.xyz`, `ransomware-payment-gateway.top`, `isro-recruitment-fake.xyz`, `stealer-logs-upload.ru`).

---

### 3.4 Tier 3: Feature Engineering, LightGBM DGA Classifier & XAI (`backend/ai_engine/`)
* **`DomainFeatureExtractor` (`feature_extractor.py`):**
  - Strips protocols/ports/trailing dots (`clean_domain`) and isolates the Second-Level Domain (`extract_sld`, e.g., `isro.gov.in` → `isro`, `q7z8p49m21lk.biz` → `q7z8p49m21lk`).
  - Computes **16 numerical features** in `< 0.02 ms` per domain across 4 analytical categories:
    1. **Lexical & Structural (4):** `domain_length`, `sld_length`, `label_count`, `max_label_length`, plus `special_char_ratio` (5 total structural/char-class ratios).
    2. **Information-Theoretic (3):**
       - `sld_entropy` & `domain_entropy` via Shannon Entropy:
         $$H(X) = -\sum_{i} P(x_i)\log_2 P(x_i)$$
         *(Benign human domains typically score $2.2\text{–}2.8$; random DGA strings score $3.5\text{–}3.9+$)*
       - `gini_impurity`: $1 - \sum_{c} \left(\frac{\text{count}(c)}{\text{len}(\text{SLD})}\right)^2$
    3. **Phonetic & Linguistic (4):**
       - `vowel_ratio` = $\frac{\text{vowels}}{\text{consonants} + 10^{-5}}$
       - `consonant_ratio` = $\frac{\text{consonants}}{\text{len}(\text{SLD})}$
       - `max_consecutive_consonants` (e.g., `bckstrmnpq` triggers high values)
       - `bigram_score`: Average English bigram log-probability over `COMMON_ENGLISH_BIGRAMS` (`th`, `he`, `in`, `er`, `an`, etc.). Real words score high; random DGAs score near `0.05`.
    4. **Payload & Reputation (4):**
       - `digit_ratio`, `max_consecutive_digits`, `hex_ratio` (detects Locky-style hex seeds), and `tld_risk` (`0.01–0.05` for `.gov.in`/`.mil`/`.nic.in`; `0.60–0.95` for `.tk`, `.xyz`, `.top`, `.biz`, `.ru`, `.cc`).
* **Model Training & Inference (`train_dga_model.py`):**
  - **Dataset:** 12,000 domains (**6,000 benign** from 88 sovereign/enterprise seeds + synthetic word/hyphen/prefix patterns; **6,000 DGA** across 10 families: `conficker`, `locky`, `cryptolocker`, `gameover_zeus`, `banjori`, `necurs`, `ramnit`, `matsnu`, `pykspa`, `suppobox`).
  - **Classifier:** `lightgbm.LGBMClassifier(n_estimators=150, max_depth=10, learning_rate=0.05, num_leaves=31, subsample=0.8, colsample_bytree=0.8, random_state=42)` with scikit-learn `RandomForestClassifier` fallback, serialized to `dga_classifier.pkl`.
  - **Decision Threshold:** `is_dga = (prob >= 0.55)`.
  - **Explainable AI (XAI) & Family Attribution (`DGAInferenceEngine.predict`):**
    - Explains *why* a domain was flagged:
      - `sld_entropy > 3.6` → *"High character entropy"*
      - `max_consecutive_consonants >= 4` → *"Unpronounceable consonant cluster"*
      - `vowel_ratio < 0.15 or > 0.8` → *"Abnormal vowel-to-consonant ratio"*
      - `bigram_score < 0.3` → *"Low linguistic naturalness"*
      - `tld_risk >= 0.7` → *"High-risk malicious TLD"*
      - `digit_ratio > 0.35` → *"High numeric density"*
    - Classifies probable family: `hex_ratio > 0.8` → *Locky/Ransomware*; `max_consecutive_consonants >= 6` → *Banjori*; `domain_length > 20` → *GameOver Zeus*; `digit_ratio > 0.2` → *Conficker*; else *Necurs / Generic DGA*.

---

### 3.5 Tier 4: Statistical DNS Tunneling Shield (`backend/pipeline/tunneling_detector.py`)
Catches exfiltration tools (`iodine`, `dnscat2`, `DNSExfiltrator`) even if the root domain itself is not DGA. Evaluates the subdomain payload (`labels[:-2]`) with **5 additive risk rules** (blocks if **`tunneling_score >= 45.0`**, capped at 100):

| Rule | Exact Condition in `tunneling_detector.py` | Points Added |
| :---: | :--- | :---: |
| **1. Entropy & Length** | `longest_label_len >= 28` and `entropy >= 3.6` *(OR `>= 16` & `>= 3.4`)* | `+45.0` *(or `+30.0`)* |
| **2. Encoded Payload** | Hex regex (`^[0-9a-fA-F]+$`, len `>= 12`) *OR* Base64 regex (len `>= 16`) | `+30.0` *(Hex)* / `+25.0` *(B64)* |
| **3. Record Type Abuse** | `rtype` in `("TXT", "NULL")` AND `longest_label_len >= 14` | `+25.0` |
| **4. Oversized FQDN** | Total domain string length `>= 45` bytes | `+20.0` |
| **5. Burst Window** | Client IP sends `>= 6` queries within `30.0` seconds (`history_window_sec`) | `+25.0` |

---

### 3.6 Passive Forensic Studio (`backend/forensics/pcap_analyzer.py`, `backend/forensics/samples/`)
* **Binary PCAP Ingestion (`analyze_pcap`):** Reads raw `.pcap` via `dpkt.pcap.Reader` (with `Scapy rdpcap` fallback for `.pcapng`), filters UDP port `53`, extracts every `DNS` query + source IP + timestamp, and replays each packet through `DecisionEngine`.
* **Zeek TSV Ingestion (`analyze_zeek_tsv`):** Dynamically reads `#fields` headers (mapping `id.orig_h`, `query`, `qtype_name`) from Zeek `dns.log` files and replays every log row through the 4-Tier Engine.
* **Host Compromise Scoring:** Groups alerts by internal client IP (`infection_ratio_pct = blocked / total * 100`), flags hosts with `infection_ratio_pct > 40%` as **`CRITICAL`** (else `HIGH`), and surfaces 1-click host quarantine controls in `ForensicStudio.jsx`.
* **Ready-to-Demo Sample Traces (in `backend/forensics/samples/`):**
  - `192.168.10.45`: Clean workstation (`isro.gov.in`, `telemetry.ursc.gov.in`, `drdo.gov.in`).
  - `192.168.10.88`: DGA-infected machine (`q7z8p49m21lk.biz`, `ab89fc12d09e3a.ru`, `malicious-c2-node.xyz`).
  - `192.168.10.99`: Covert Base64 TXT tunneling host (`c2VjcmV0X3BzbHZfdHJhamVjdG9yeQ==.tunnel.darknet.cc`).

---

### 3.7 Verified Performance Benchmarks (`docs/BENCHMARK_REPORT.md`)

| Metric | SIH1524 Requirement | VajraDNS Achieved |
| :--- | :--- | :--- |
| **Test Accuracy (LightGBM, 12k split)** | `> 90.0%` | **`99.17%`** |
| **Precision / Recall / F1 / ROC-AUC** | High / Low FP | **`99.83%`** / **`98.50%`** / **`99.16%`** / **`0.9995`** |
| **Feature Extraction Speed** | `< 1 ms` | **`0.0198 ms`** per domain |
| **Single AI Inference Latency** | `< 10 ms` | **`1.085 ms`** |
| **Bloom Filter Lookup** | `< 1 ms` | **`0.02 ms`** |
| **P50 / P90 / P99 End-to-End Latency** | `< 100 ms` | **`6.4 ms`** / **`16.2 ms`** / **`22.8 ms`** (Max `34.1 ms`) |

---

## 4. Honest Completion Status: What Is Done (~75–80%) vs. What Needs To Be Done (~20–25%)

Knowing both halves honestly prevents any trick question during evaluation:

### ✅ Achieved (~75–80% Complete — Full Working End-to-End MVP)
* Live non-blocking UDP DNS server (`5353`/`53`) + DoH JSON & RFC 8484 wire endpoints (`/dns-query`).
* Working 4-Tier Early-Exit Engine (`DecisionEngine`) with sovereign `.gov.in`/`.nic.in` protection, TTL LRU cache, double-hashed Bloom filter + exact-dict zero-FP guard, 16-feature LightGBM DGA classifier + XAI + family labeling, and 5-rule DNS tunneling detector.
* Working Passive Forensic Studio for `.pcap` and Zeek `dns.log` files + sample ISRO traces.
* Complete 7-view React SOC Console (`App.jsx`) over live WebSockets (`/ws/telemetry`), interactive XAI + RFC 1035 wire inspector (`QueryPlayground.jsx`), STIX 2.1 import/export (`ThreatIntelManager.jsx`), and live Attack Simulator (`AttackSimulator.jsx`) + `docker-compose.yml`.

### 🛠️ Remaining Work (~20–25% — Phase 2 Production Hardening)
1. **ONNX Runtime Compilation:** `onnxruntime` is in `requirements.txt`, and docs target ONNX, **but** `train_dga_model.py` currently saves/loads `dga_classifier.pkl` via `pickle`. Exporting `LGBMClassifier` to `dga_classifier.onnx` and running via `onnxruntime.InferenceSession` removes Python pickle overhead.
2. **Real-World Corpus Retraining:** Currently trains on 12,000 synthetic benign/DGA strings (`generate_synthetic_benign_domains` + `generate_dga_domains`). Retraining on **Tranco Top 1M** benign domains + real **DGArchive / Netlab 360** botnet feeds (including dictionary-based DGAs) will harden real-world generalization.
3. **Live TAXII 2.1 Sync & DoT (Port 853) Socket:** `feed_sources` in `threat_feed.py` currently holds static indicator counts (`4500`, `8200`, `3100`) instead of an automated background TAXII polling scheduler, and **DNS-over-TLS (`853`)** needs an active `asyncio` TLS socket listener.
4. **Persistent Storage & CERT-In/DPDP Compliance:** `query_history` (`MAX_HISTORY = 1000`) and `hourly_stats` live in RAM and reset on restart. Adding SQLite/TimescaleDB persistence with **SHA-256 IP pseudonymization** (DPDP Act 2023) and **180-day immutable log rotation** (CERT-In 2022 Directions) is needed for production.
5. **True Air-Gapped Upstream & Automated Test Suite:** `resolve_upstream()` falls back to `1.1.1.1`/`8.8.8.8`; production air-gap mode should point cleanly to a local authoritative/Unbound resolver, support configurable `NXDOMAIN` vs `0.0.0.0` sinkholing in `dns_engine.py`, and include `pytest` + load-testing scripts.

---

## 5. Complete 6-Member Team Role Matrix, Study Content & Viva Bank

*(Aligned with Section 5.4 of `synopsis/Major_Project_Synopsis_VajraDNS.pdf`. Total Presentation Time: **10–12 minutes** before Q&A.)*

### Member 1: Raj Tiwari (`2401640100793`) — Team Lead | Problem Statement, Architecture & AI Core
* **Slides Owned:** Slide 1 (Title), Slide 2 (SIH1524 Threat Landscape), Slide 3 (4-Tier Architecture), Slide 6 (LightGBM AI Core), Slide 11 (Status & Phase-2 Roadmap), Slide 12 (Closing & Q&A Anchor) — **~2.5 min**.
* **Code & Docs Owned:** `backend/pipeline/decision_engine.py`, `backend/ai_engine/train_dga_model.py`, `docs/BLUEPRINT.md`, `synopsis/Major_Project_Synopsis_VajraDNS.pdf`.
* **What to Study & Master:**
  - Why firewalls leave UDP/TCP 53 open and how DGA + tunneling exploit that gap.
  - How `DecisionEngine.process_query()` short-circuits at Tier 1 → Tier 2 → Tier 3 → Tier 4.
  - Hyperparameters of `LGBMClassifier` (`150` trees, `max_depth=10`, `num_leaves=31`, `lr=0.05`, threshold `0.55`).
  - Both the ~80% implemented MVP and the 5 honest Phase-2 hardening gaps.
* **Key Viva Q&As:**
  1. *Why LightGBM over LSTM or Transformers?* → LSTMs need 35–65 ms on CPU and trigger DNS timeouts; LightGBM on 16 engineered features runs in `~1.085 ms` at `99.17%` accuracy with zero GPU required.
  2. *How does VajraDNS work in an air-gapped ISRO station?* → Zero cloud API calls: LRU cache, Bloom filter, `SOVEREIGN_AUTHORITATIVE_MAP`, and ML weights all run locally inside the container (<28 MB daemon footprint target).
  3. *What if a DGA query gets a `0.52` probability (just under `0.55`)?* → If it contains long high-entropy labels, Base64/Hex, or bursty `TXT` behavior, Tier 4 (`DNSTunnelingDetector`) acts as a second safety net before forwarding upstream.

---

### Member 2: Jagriti Mishra (`2401640100542`) — Wire Protocols, Literature Survey & System Design
* **Slides Owned:** Slide 4 (Literature Survey & Research Gaps), Slide 8 (DFD, UML & Multi-Protocol Ingestion) — **~1.5 min**.
* **Code & Docs Owned:** `backend/core/dns_engine.py`, `docs/ARCHITECTURE_AND_THEORY.md` (Sections 1 & 3), `docs/API_REFERENCE.md`.
* **What to Study & Master:**
  - Full DNS resolution flow (Stub → Recursive → Root `.` → TLD → Authoritative → `A`/`AAAA`/`TXT`).
  - Protocol differences: **Do53** (RFC 1035, UDP/TCP 53, plaintext), **DoH** (RFC 8484, HTTPS 443 `/dns-query`, encrypted), **DoT** (RFC 7858, TLS 853, encrypted).
  - Exact wire handling in `dns_engine.py`: `dns.message.from_wire()`, `dns.message.make_response()`, setting `AA` flag, building RRsets with `0.0.0.0` sinkhole IP.
  - All 6 literature survey benchmarks from Synopsis Section 3.1: Pleiades (2012, NXDOMAIN clustering, slow multi-day batch), EXPOSURE (2011, J48 offline), Woodbridge LSTM (2016, 35–65ms latency), Farnham (2013, static entropy false positives on CDNs), Al-Musawi (2018, offline RF/SVM), Tranco (2019, benign baseline).
* **Key Viva Q&As:**
  1. *What is the difference between DoH GET/JSON and POST/Wire in your code?* → `resolve_doh_json()` returns human/API JSON (`Status`, `Answer`, `VajraTelemetry`), while `resolve_doh_wire()` parses and returns raw binary `application/dns-message` packets per RFC 8484.
  2. *Why set `0.0.0.0` instead of dropping the packet silently?* → Dropping silently causes the client OS to retry and hang until timeout (2–5s). Returning an immediate sinkhole (`0.0.0.0`, `TTL=60`) breaks the malware connection in milliseconds and logs the alert cleanly.
  3. *What are the 4 research gaps you solved?* → (1) Excessive DL latency, (2) No early-exit filtering, (3) Cloud dependency failing in air-gaps, (4) No automated containment/forensic integration.

---

### Member 3: Prakhar Pandey (`2401640100726`) — Tier 1 Cache, Tier 2 Bloom Filter & STIX/TAXII Threat Intel
* **Slides Owned:** Slide 5 (Tier 1 Sovereign Whitelist/LRU Cache & Tier 2 Bloom Filter + STIX 2.1 Hub) — **~1.5 min**.
* **Code & Docs Owned:** `backend/core/cache.py`, `backend/threat_intel/threat_feed.py`, `frontend/src/components/ThreatIntelManager.jsx`.
* **What to Study & Master:**
  - `VajraDNSCache`: `max_size=50,000`, `DNSCacheEntry` TTL countdown (`remaining_ttl`), hit-rate telemetry (`<0.1 ms` resolution).
  - `SOVEREIGN_AUTHORITATIVE_MAP` (25 pre-seeded entries) and `is_whitelisted()` hierarchical suffix checks (`.gov.in`, `.nic.in`, `.mil.in`, `.res.in`).
  - Bloom filter formulas: $m = -\frac{n\ln p}{(\ln 2)^2}$ bits, $k = \frac{m}{n}\ln 2$ hashes, double hashing using `MD5 + SHA-256` (`(h1 + i * h2) % size`), $O(k)$ lookup in `~0.02 ms`.
  - STIX 2.1 JSON structure (`"type": "bundle"`, `"type": "indicator"`, `pattern: "[domain-name:value = '...']"`).
* **Key Viva Q&As:**
  1. *Why use a Bloom filter instead of just a Python `set` or SQL database?* → A SQL query adds 1–5 ms disk/IPC overhead, and storing millions of domain strings in a hash map wastes RAM. A 10M-bit Bloom filter holds 1M indicators in ~1.2 MB and rejects clean domains in `~0.02 ms`.
  2. *How do you eliminate Bloom filter false positives?* → Tier 1 whitelist runs first, and any Bloom `True` result is verified against `blacklist_exact` (and parent domains) in $O(1)$ before blocking → `0.00%` false positives.
  3. *What does `100% true-negative guarantee` mean?* → If the Bloom filter returns `False`, the domain was **definitely never added** to the blacklist, so Tier 2 can skip dictionary scanning safely.

---

### Member 4: Abhishek Shukla (`2401640100035`) — SOC Console, WebSockets & Live Demo Operator
* **Slides Owned:** Slide 10 (Live Demo Lead: SOC Dashboard, Query Playground XAI & Attack Simulator) — **~2.0 min**.
* **Code & Docs Owned:** `frontend/src/App.jsx`, `frontend/src/services/api.js`, `frontend/src/components/Navbar.jsx`, `LiveThreatTicker.jsx`, `QueryPlayground.jsx`, `AttackSimulator.jsx`, `backend/simulate_attacks.py`.
* **What to Study & Master:**
  - Full React state flow in `App.jsx`: initial `api.getStats()` fetch + persistent WebSocket (`connectTelemetrySocket` → `/ws/telemetry`) handling `INITIAL_STATE` and `QUERY_EVENT`.
  - The 6 presets in `QueryPlayground.jsx` and how the **RFC 1035 Wire Header Inspector** displays `QR`, `Opcode`, `AA`, `RD`, `RA`, `RCODE` (`0=NOERROR`, `3=NXDOMAIN`).
  - How `/api/simulate` triggers `simulate_attacks.run_simulated_batch()` (`clean`, `dga`, `tunneling`, `all`) and broadcasts every query live to `LiveThreatTicker`.
* **Key Viva Q&As:**
  1. *Why WebSockets instead of REST polling?* → DNS events happen in sub-millisecond bursts; `ConnectionManager.broadcast()` pushes events instantaneously over `/ws/telemetry` with zero polling waste.
  2. *What does the XAI modal show an analyst?* → Exact decision tier, threat category, latency in ms, `xai_explanation` string, and resolved wire records (`0.0.0.0` sinkhole vs real IP).
  3. *What happens if the backend temporarily disconnects?* → `api.js` handles WebSocket reconnects and `Navbar.jsx` displays live connection status indicator (`isConnected`).

---

### Member 5: Abhishek Saini (`2401640100034`) — Tier 4 DNS Tunneling Shield & Passive Forensic Studio
* **Slides Owned:** Slide 7 (Tier 4 Tunneling Shield) + Live Demo Part 2 (Forensic Studio PCAP/Zeek Analysis) — **~1.5 min**.
* **Code & Docs Owned:** `backend/pipeline/tunneling_detector.py`, `backend/forensics/pcap_analyzer.py`, `backend/forensics/samples/`, `frontend/src/components/ForensicStudio.jsx`.
* **What to Study & Master:**
  - How tools like `iodine`, `dnscat2`, and `DNSExfiltrator` encode stolen files in Base64/Hex subdomains (`c2VjcmV0X3BzbHZfdHJhamVjdG9yeQ==.tunnel.darknet.cc`) over `TXT` or `A` records.
  - All **5 rules & weights** in `DNSTunnelingDetector.analyze_query()` (Entropy+Length `+45/+30`, Hex `+30`/Base64 `+25`, `TXT`/`NULL` `+25`, FQDN `>=45` `+20`, 30s burst `>=6` `+25`, block threshold `>=45.0`).
  - Dual-parser PCAP architecture: fast `dpkt.pcap.Reader` primary path + `Scapy rdpcap` fallback for `.pcapng`, plus dynamic `#fields` parsing for Zeek `dns.log`.
  - Compromise severity formula: `infection_ratio_pct = (blocked / total) * 100` (`>40%` → `CRITICAL`, else `HIGH`).
* **Key Viva Q&As:**
  1. *Why check `TXT` and `NULL` records specifically?* → Attackers abuse `TXT` records because they can carry larger arbitrary text payloads back and forth inside C2 tunneling channels compared to 4-byte `A` records.
  2. *Can an analyst analyze network incidents offline without running VajraDNS inline?* → Yes—Passive Forensic Studio ingests offline `.pcap`/`.pcapng` packet captures and Zeek `dns.log` TSV files, runs every historical query through the 4-tier engine, and ranks compromised internal host IPs.
  3. *What if a CDN legitimately has a long subdomain?* → A CDN subdomain without Base64/Hex characteristics, without `TXT` bursts, and under the 45-point composite threshold won't hit `>=45.0` unless multiple tunneling signals fire together.

---

### Member 6: Suyash Kumar Tiwari (`2401640101053`) — Feature Engineering, XAI Math, Benchmarks & Docker Deployment
* **Slides Owned:** Slide 6 Part 2 (16 Features & Shannon Entropy Math), Slide 9 (Benchmarks, SLA Percentiles & Docker Deployment) — **~1.5 min**.
* **Code & Docs Owned:** `backend/ai_engine/feature_extractor.py`, `docs/BENCHMARK_REPORT.md`, `docs/DEPLOYMENT_GUIDE.md`, `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile`.
* **What to Study & Master:**
  - All 4 categories & 16 exact features in `DomainFeatureExtractor.to_feature_vector()`.
  - **Shannon Entropy** formula $H(X) = -\sum P(x_i)\log_2 P(x_i)$ and **Gini Impurity** $1 - \sum P(c)^2$.
  - Top feature importance weights (`BENCHMARK_REPORT.md`): Bigram divergence (`32.4%`), Shannon entropy (`21.8%`), max consecutive consonants (`14.2%`), vowel-to-consonant ratio (`11.5%`), TLD risk (`8.6%`).
  - XAI rules & DGA family thresholds in `DGAInferenceEngine.predict()`.
  - Full Docker Compose setup (`vajradns-backend` mapping `53:5353/udp` & `8000:8000`; `vajradns-frontend` on `5173:5173`) and regulatory alignment (CERT-In 2022, NCIIPC, DPDP Act 2023).
* **Key Viva Q&As:**
  1. *How does `extract_sld()` handle `isro.gov.in` vs `google.com`?* → It checks multi-part TLDs (`gov`, `ac`, `co`, `org`, `net`, `edu`, `com`) at `parts[-2]`; for `isro.gov.in` it extracts `parts[-3]` = `isro` (not `gov`), preventing `.gov.in` from skewing the linguistic features.
  2. *How fast is your feature extractor and why?* → Pure $O(L)$ single-pass arithmetic and dictionary lookups with zero regex compilation overhead inside the inner loop (`0.0198 ms` per domain).
  3. *What are your verified SLA percentiles?* → P50 = `6.4 ms`, P90 = `16.2 ms`, P99 = `22.8 ms`—more than 6x faster than SIH1524's `<100 ms` limit at P90.

---

## 6. Where & How to Make the Presentation

### 6.1 Choosing the Right Presentation Tool
1. **Microsoft PowerPoint / Google Slides (Best Overall for College Viva):**
   - Gives pixel-perfect control for inserting our already-generated high-res diagrams ([vajradns_architecture.png](file:///f:/VajraDNS/synopsis/assets/vajradns_architecture.png) and [vajradns_visual_models.png](file:///f:/VajraDNS/synopsis/assets/vajradns_visual_models.png)), benchmark tables, live UI screenshots, and an embedded backup demo `.mp4`.
   - Check whether PSIT requires a specific white/light department cover template; if allowed, a **dark aerospace cyber theme** matching the VajraDNS UI (`#0A0C10` background, `#F2F4F8` text, `#FF5500` orange highlights, `#00E599` green allow, `#FF3B30` red block) looks striking and cohesive.
2. **Gamma (`gamma.app`) — Fastest Initial Layout:**
   - Paste the 12-slide outline below → generate card layouts in 2 minutes → **Export to `.pptx`** → open in PowerPoint to swap in your real diagrams and UI screenshots.
3. **Canva (`canva.com`) — Best for Polished Visual Icons:**
   - Use a "Cybersecurity Pitch Deck" template, keep text large, export as `.pptx` + `.pdf` backup.

### 6.2 Visual & Design Rules
* **4×5 Rule:** Maximum 4–5 short bullets per slide, ≤ 10 words per bullet. Never paste paragraphs from the synopsis onto slides.
* **Font Sizes:** Titles `28–36 pt Bold`; Body `18–20 pt`; Table headers `14–16 pt`.
* **Consistent Numbers:** Always quote the exact numbers from [BENCHMARK_REPORT.md](file:///f:/VajraDNS/docs/BENCHMARK_REPORT.md): `99.17%` accuracy, `99.83%` precision, `1.085 ms` AI inference, `0.0198 ms` feature extraction, `P50 = 6.4 ms`, `P90 = 16.2 ms`.
* **Take 3 Real Screenshots Before Presentation:** Run the app locally (`http://localhost:5173`) and capture:
  1. `QueryPlayground` blocking `q7z8p49m21lk.biz` (showing XAI reasons + RFC 1035 wire inspector).
  2. `ThreatAnalytics` + `LiveThreatTicker` after running **Synchronized Cyber Warfare** simulation.
  3. `ForensicStudio` showing compromised hosts (`192.168.10.88`, `192.168.10.99`) from `isro_ground_station_telemetry_incident.pcap`.

---

### 6.3 Slide-by-Slide Content Blueprint (12 Slides • ~11 Minutes)

| Slide | Title | Speaker | Exact Visual & Key Bullet Points |
| :---: | :--- | :--- | :--- |
| **1** | **Title Slide** | Raj Tiwari | Title: **VajraDNS** (`28_CS_4A_16`), SIH1524 (ISRO / Space Tech), 6 Members + Roll Nos., Supervisor `Mr. Mohit Dubey`, PSIT Kanpur |
| **2** | **Problem Statement & Threat Landscape** | Raj Tiwari | Visual: Firewall allowing Port 53 → 2 Threat Arrows: (1) DGA Botnets (`q7z8p49m21lk.biz`), (2) DNS Tunneling (`Base64.darknet.cc`) + Foreign DNS privacy/latency issue |
| **3** | **Proposed Solution: 4-Tier Pipeline** | Raj Tiwari | Embed `synopsis/assets/vajradns_architecture.png`; highlight `Pure Software`, `<20 ms` wire speed, `0.0.0.0` sinkholing |
| **4** | **Literature Survey & Protocols** | Jagriti Mishra | 4-row table (Pleiades, EXPOSURE, LSTM `35–65 ms`, Farnham vs VajraDNS `1.08 ms`); Do53 vs DoH vs DoT summary |
| **5** | **Tier 1 & 2: Cache, Bloom Filter & STIX 2.1** | Prakhar Pandey | Sovereign `.gov.in` whitelist protection (`<0.1 ms`) + Double-hashed Bloom Filter (`~0.02 ms`) + $O(1)$ exact guard (`0.00%` FP) |
| **6** | **Tier 3: 16-Feature AI & XAI Engine** | Suyash & Raj | 4 feature groups + $H(X)=-\sum P(x)\log_2 P(x)$ + LightGBM (`99.17% Acc`) + human-readable XAI reasons |
| **7** | **Tier 4: Tunneling Shield & Forensics** | Abhishek Saini | 5 tunneling rules (threshold `45/100`) + Passive PCAP/Zeek workflow & host severity scoring |
| **8** | **System Design (DFD & UML) & Stack** | Jagriti Mishra | Embed `synopsis/assets/vajradns_visual_models.png` + Tech stack pills (`FastAPI`, `dnspython`, `LightGBM`, `dpkt/Scapy`, `React`, `Docker`) |
| **9** | **Benchmarks & SLA Validation** | Suyash Tiwari | Chart: SIH `<100 ms` SLA vs VajraDNS (`P50: 6.4 ms`, `P90: 16.2 ms`, `P99: 22.8 ms`, `99.83% Precision`) + `docker-compose.yml` |
| **10** | **LIVE DEMO (Switch to Browser)** | Abhishek Shukla & Abhishek Saini | Fallback screenshots on slide + 4 live actions (see Section 7 Live Demo Runbook below) |
| **11** | **Implementation Status & Roadmap** | Raj Tiwari | Left col: **~80% MVP Complete** (UDP+DoH, 4-Tier engine, PCAP/Zeek, React SOC) · Right col: **~20% Phase 2** (`.onnx` export, Tranco/DGArchive, live TAXII/DoT 853, SQLite/CERT-In) |
| **12** | **Impact, Conclusion & Q&A** | All / Raj Tiwari | Sovereign readiness for ISRO, DRDO, CERT-In, DPDP 2023 + Open Floor for Panel Questions |

---

## 7. Live Demo Choreography & Pre-Flight Checklist

### 7.1 Pre-Flight Startup Commands (Run 10 Min Before Presenting)
**Terminal 1 — Backend (`f:\VajraDNS\backend`):**
```powershell
cd f:\VajraDNS\backend
python server.py
```
*(Verify output shows `Starting VajraDNS Enterprise Security Appliance...` and UDP listener active on `0.0.0.0:5353`, API on `http://127.0.0.1:8000`.)*

**Terminal 2 — Frontend (`f:\VajraDNS\frontend`):**
```powershell
cd f:\VajraDNS\frontend
npm run dev
```
*(Open `http://localhost:5173` in Chrome/Edge and verify the `Navbar` shows live green WebSocket connection.)*

Also keep File Explorer open to `f:\VajraDNS\backend\forensics\samples\` so drag-and-drop takes 2 seconds.

### 7.2 Exact 3-Minute Live Demo Sequence
```mermaid
flowchart LR
    S1["1. Overview Tab<br/>Click Launch Console"] --> S2["2. Query Playground<br/>Test isro.gov.in (ALLOW)<br/>Test q7z8p49m21lk.biz (BLOCK + XAI)<br/>Open Wire Header Inspector"]
    S2 --> S3["3. Attack Simulator<br/>Click Synchronized Cyber Warfare<br/>Watch Live Threat Ticker & Charts"]
    S3 --> S4["4. Forensic Studio<br/>Upload isro_..._incident.pcap<br/>Show 192.168.10.88 & .99 CRITICAL"]
```

1. **Step 1 (Abhishek Shukla — 45s):** In **Query Playground**, resolve `telemetry.ursc.gov.in` → show green `ALLOW` (`Tier 1`, `<0.1ms`). Then click **Conficker DGA Botnet** (`q7z8p49m21lk.biz`) → show red `BLOCK / SINKHOLED` (`0.0.0.0`), read the **XAI explanation**, and toggle **Wire Packet Inspector** (`RCODE=3`).
2. **Step 2 (Abhishek Shukla — 45s):** Switch to **Dashboard / Simulator**, click **Run Full Simulation**, and watch WebSocket events populate the **Live Threat Ticker** and **Threat Analytics** charts in real time.
3. **Step 3 (Abhishek Saini — 60s):** Switch to **Forensic Studio**, upload `isro_ground_station_telemetry_incident.pcap` (or `zeek_dns_incident.log`) from `backend/forensics/samples/`, point out clean workstation `192.168.10.45` vs infected hosts `192.168.10.88` (DGA) and `192.168.10.99` (Tunneling), and show the **1-Click Host Quarantine** action.
4. **Emergency Fallback:** If the laptop freezes or port fails, stay calm, play the pre-recorded 3-minute backup demo `.mp4` right from Slide 10, and walk through the exact same 3 steps.

---

## 8. Final Pre-Presentation Checklist
- [ ] Every member knows their exact 1.5–2.5 min speaking slot and handoff cue (`"Next, Jagriti will explain..."`).
- [ ] All 6 members have read their own Section 5 study kit + viva Q&As at least twice.
- [ ] `Major_Project_Synopsis_VajraDNS.pdf` is printed/ready alongside the `.pptx` & `.pdf` presentation deck on a USB drive + cloud backup.
- [ ] Backup `.mp4` screen recording and 3 UI screenshots are embedded inside the presentation folder.
- [ ] Backend (`8000` / `5353`) and Frontend (`5173`) tested together on the actual presentation laptop at least 2 hours before viva.
