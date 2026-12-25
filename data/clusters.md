# Clusters, in prose

> 43 groups covering 111 repositories. Every pair scoring at least 0.68 semantic similarity is an edge, and Louvain modularity over the thresholded semantic edges partitions that graph into groups that are linked more densely inside than out.
>
> **These groupings are INFERRED.** They come from cosine distance between neural embeddings, not from anything measured in a tree. Density is a stronger claim than the connected components this used previously - a bridge repository no longer welds two unrelated neighbourhoods together - but a group of 7 still means 7 closely related projects, not 7 copies of one. Read a large group as a thread to pull, never as a list of duplicates to delete.

## What the numbers say

- 19 of the 43 groups cross a domain boundary. Those are the ones worth reading first: two repositories the classifier put in different parts of the estate that the embedding still pulled together.
- All 111 clustered repositories have been audited, so every keeper below was chosen against a grade rather than against a gap.
- No group is entirely unaudited, so there is no group whose keeper is a guess about a guess.

## How to use this

Each group names a keeper: the highest-graded member, breaking ties on stars and then on size. The rest are candidates for review, not for deletion - the grouping is a guess and the grade behind the keeper may be missing. The machine-readable form is /data/clusters.json. A single repository neighbourhood, including the EXTRACTED shared-dependency edges this report does not cover, is at /data/kin/<id>.json.

## Groups that cross a domain

### c001 - 7 repositories

Crosses a domain boundary: 6 Web & Interfaces, 1 AI & Data. That is the interesting case - the same shape of problem solved in two different parts of the estate.

Keeper: **cezar** (B+, 82.5). Mean grade across the 7 audited members is 71.5. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **cezar** | Web & Interfaces | TypeScript | B+ 82.5 | 1915 |
| agent-orchestrator | Web & Interfaces | TypeScript | B 79.6 | 315 |
| paseo | Web & Interfaces | TypeScript | B 77.4 | 1647 |
| manaflow | Web & Interfaces | TypeScript | C+ 69.9 | 1730 |
| mco | AI & Data | Python | C+ 66.6 | 568 |
| parallel-code | Web & Interfaces | TypeScript | C 62.5 | 254 |
| orca | Web & Interfaces | TypeScript | C 62.1 | 6335 |

### c003 - 5 repositories

Crosses a domain boundary: 3 Systems & Infra, 2 Web & Interfaces. That is the interesting case - the same shape of problem solved in two different parts of the estate.

Keeper: **yogurt** (C+, 68.9). Mean grade across the 5 audited members is 57.9. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **yogurt** | Web & Interfaces | TypeScript | C+ 68.9 | 1473 |
| hyprnote | Systems & Infra | Rust | C 60.9 | 3671 |
| stenoai | Web & Interfaces | TypeScript | C- 58.4 | 62 |
| murmure | Systems & Infra | Rust | C- 54.5 | 435 |
| meetily | Systems & Infra | Rust | D 46.6 | 509 |

### c004 - 4 repositories

Crosses a domain boundary: 3 Mobile, 1 AI & Data. That is the interesting case - the same shape of problem solved in two different parts of the estate.

Keeper: **FluidVoice** (C+, 65.9). Mean grade across the 4 audited members is 55. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **FluidVoice** | Mobile | Swift | C+ 65.9 | 186 |
| VoiceInk | Mobile | Swift | C- 57.3 | 231 |
| pindrop | Mobile | Swift | C- 54.5 | 569 |
| lipflow | AI & Data | Python | D 42.2 | 87 |

### c005 - 4 repositories

Crosses a domain boundary: 2 AI & Data, 1 Knowledge & Content, 1 Systems & Infra. That is the interesting case - the same shape of problem solved in two different parts of the estate.

Keeper: **Lead-Generation** (C, 60.9). Mean grade across the 4 audited members is 58. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **Lead-Generation** | AI & Data | Python | C 60.9 | 56 |
| google-maps-scraper | Systems & Infra | Go | C 60.3 | 90 |
| googlemaps-scraper | Knowledge & Content |  | C- 58.6 | 93 |
| Google-Maps-Scrapper | AI & Data | Python | C- 52.3 | 6 |

### c006 - 4 repositories

Crosses a domain boundary: 2 Agent Skills & Plugins, 2 Web & Interfaces. That is the interesting case - the same shape of problem solved in two different parts of the estate.

Keeper: **open-second-brain** (A-, 85.5). Mean grade across the 4 audited members is 79.1. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **open-second-brain** | Web & Interfaces | TypeScript | A- 85.5 | 2597 |
| MegaMemory | Web & Interfaces | TypeScript | B 78.3 | 44 |
| agentmemory | Agent Skills & Plugins | TypeScript | B 77.1 | 208 |
| obsidian-mind | Agent Skills & Plugins | TypeScript | B 75.4 | 187 |

### c008 - 3 repositories

Crosses a domain boundary: 2 Web & Interfaces, 1 Agent Skills & Plugins. That is the interesting case - the same shape of problem solved in two different parts of the estate.

Keeper: **n8n** (B-, 70). Mean grade across the 3 audited members is 62.7. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **n8n** | Web & Interfaces | TypeScript | B- 70 | 17556 |
| n8n-as-code | Agent Skills & Plugins | TypeScript | C- 59.5 | 357 |
| VibeWorkflowPlatform | Web & Interfaces | TypeScript | C- 58.7 | 2203 |

### c011 - 3 repositories

Crosses a domain boundary: 2 AI & Data, 1 Agent Skills & Plugins. That is the interesting case - the same shape of problem solved in two different parts of the estate.

Keeper: **MemMachine** (C+, 66.4). Mean grade across the 3 audited members is 64.4. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **MemMachine** | AI & Data | Python | C+ 66.4 | 706 |
| mcp-memory-service | Agent Skills & Plugins | Python | C 64.6 | 1147 |
| MARM-Systems | AI & Data | Python | C 62.2 | 124 |

### c012 - 3 repositories

Crosses a domain boundary: 1 AI & Data, 1 Systems & Infra, 1 Web & Interfaces. That is the interesting case - the same shape of problem solved in two different parts of the estate.

Keeper: **winpodx** (C, 62). Mean grade across the 3 audited members is 57.6. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **winpodx** | AI & Data | Python | C 62 | 502 |
| winboat | Web & Interfaces | TypeScript | C- 57.6 | 121 |
| winapps | Systems & Infra | Shell | C- 53.1 | 245 |

### c013 - 3 repositories

Crosses a domain boundary: 2 Systems & Infra, 1 AI & Data. That is the interesting case - the same shape of problem solved in two different parts of the estate.

Keeper: **free-my-tv** (C, 61.1). Mean grade across the 3 audited members is 57.6. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **free-my-tv** | Systems & Infra | Java | C 61.1 | 106 |
| cleanyourtv | AI & Data | Python | C- 57.3 | 327 |
| unbloat-android-tv | Systems & Infra | Java | C- 54.4 | 44 |

### c017 - 2 repositories

Crosses a domain boundary: 1 Systems & Infra, 1 Web & Interfaces. That is the interesting case - the same shape of problem solved in two different parts of the estate.

Keeper: **oh-my-openagent** (C+, 67.9). Mean grade across the 2 audited members is 60.5. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **oh-my-openagent** | Web & Interfaces | TypeScript | C+ 67.9 | 6746 |
| opencode | Systems & Infra | Rust | C- 53.1 | 2755 |

### c018 - 2 repositories

Crosses a domain boundary: 1 AI & Data, 1 Web & Interfaces. That is the interesting case - the same shape of problem solved in two different parts of the estate.

Keeper: **AgenticTrading** (C-, 56.2). Mean grade across the 2 audited members is 54.3. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **AgenticTrading** | AI & Data | Python | C- 56.2 | 539 |
| TradingAgents | Web & Interfaces | TypeScript | C- 52.4 | 73 |

### c019 - 2 repositories

Crosses a domain boundary: 1 Systems & Infra, 1 Web & Interfaces. That is the interesting case - the same shape of problem solved in two different parts of the estate.

Keeper: **altersend** (C+, 69.9). Mean grade across the 2 audited members is 64.1. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **altersend** | Web & Interfaces | TypeScript | C+ 69.9 | 1029 |
| alt-sendme | Systems & Infra | Rust | C- 58.2 | 116 |

### c023 - 2 repositories

Crosses a domain boundary: 1 AI & Data, 1 Mobile. That is the interesting case - the same shape of problem solved in two different parts of the estate.

Keeper: **mlx-audio** (B-, 71). Mean grade across the 2 audited members is 70.6. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **mlx-audio** | AI & Data | Python | B- 71 | 574 |
| mlx-audio-swift | Mobile | Swift | B- 70.2 | 97 |

### c026 - 2 repositories

Crosses a domain boundary: 1 Mobile, 1 Systems & Infra. That is the interesting case - the same shape of problem solved in two different parts of the estate.

Keeper: **android-sms-gateway** (C, 60.2). Mean grade across the 2 audited members is 54.5. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **android-sms-gateway** | Mobile | Kotlin | C 60.2 | 335 |
| httpsms | Systems & Infra | Go | D 48.9 | 430 |

### c030 - 2 repositories

Crosses a domain boundary: 1 AI & Data, 1 Web & Interfaces. That is the interesting case - the same shape of problem solved in two different parts of the estate.

Keeper: **gpu-hot** (C, 62.9). Mean grade across the 2 audited members is 53.1. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **gpu-hot** | Web & Interfaces | JavaScript | C 62.9 | 68 |
| nvitop | AI & Data | Python | D 43.4 | 116 |

### c032 - 2 repositories

Crosses a domain boundary: 1 AI & Data, 1 Web & Interfaces. That is the interesting case - the same shape of problem solved in two different parts of the estate.

Keeper: **ai-job-search** (B+, 84.2). Mean grade across the 2 audited members is 71.2. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **ai-job-search** | AI & Data | Python | B+ 84.2 | 212 |
| career-ops | Web & Interfaces | JavaScript | C- 58.2 | 99 |

### c038 - 2 repositories

Crosses a domain boundary: 1 AI & Data, 1 Systems & Infra. That is the interesting case - the same shape of problem solved in two different parts of the estate.

Keeper: **flashvad** (B+, 80.7). Mean grade across the 2 audited members is 71.3. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **flashvad** | AI & Data | Python | B+ 80.7 | 166 |
| ten-vad | Systems & Infra | C | C 62 | 147 |

### c041 - 2 repositories

Crosses a domain boundary: 1 Mobile, 1 Systems & Infra. That is the interesting case - the same shape of problem solved in two different parts of the estate.

Keeper: **AIUsage** (C+, 66.4). Mean grade across the 2 audited members is 66. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **AIUsage** | Mobile | Swift | C+ 66.4 | 459 |
| quotio | Systems & Infra | Rust | C+ 65.6 | 277 |

### c042 - 2 repositories

Crosses a domain boundary: 1 Systems & Infra, 1 Web & Interfaces. That is the interesting case - the same shape of problem solved in two different parts of the estate.

Keeper: **free-for-dev** (C+, 68.1). Mean grade across the 2 audited members is 65.2. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **free-for-dev** | Web & Interfaces | HTML | C+ 68.1 | 10 |
| free-for-devs | Systems & Infra |  | C 62.3 | 3 |

## Groups inside a single domain

### c002 - 6 repositories

All 6 in Agent Skills & Plugins.

Keeper: **openskills** (B+, 82.5). Mean grade across the 6 audited members is 68.9. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **openskills** | Agent Skills & Plugins | TypeScript | B+ 82.5 | 94 |
| skills | Agent Skills & Plugins | TypeScript | B 79.7 | 67 |
| mercury-agent-skills | Agent Skills & Plugins | JavaScript | B 75.3 | 151 |
| brooklyn-skills | Agent Skills & Plugins | JavaScript | B- 71.1 | 24 |
| Remotion-skills | Agent Skills & Plugins | TypeScript | C- 52.9 | 267 |
| agent-skills | Agent Skills & Plugins | JavaScript | C- 52 | 56 |

### c007 - 3 repositories

All 3 in Web & Interfaces.

Keeper: **BeautySmart** (C, 64.7). Mean grade across the 3 audited members is 52. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **BeautySmart** | Web & Interfaces | PHP | C 64.7 | 6221 |
| Multi-Beauty-Salon-Web-Application-In-ReactJS-Firebase | Web & Interfaces | JavaScript | D 47.8 | 23896 |
| Salon-Management-System | Web & Interfaces | PHP | D 43.6 | 170 |

### c009 - 3 repositories

All 3 in AI & Data.

Keeper: **FinRL** (C, 64.9). Mean grade across the 3 audited members is 52.5. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **FinRL** | AI & Data | Jupyter Notebook | C 64.9 | 195 |
| tensortrade | AI & Data | Python | C- 53 | 153 |
| TradeMaster | AI & Data | Python | F 39.6 | 776 |

### c010 - 3 repositories

All 3 in Web & Interfaces.

Keeper: **OpenHands** (B-, 71.5). Mean grade across the 3 audited members is 58.9. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **OpenHands** | Web & Interfaces | TypeScript | B- 71.5 | 2658 |
| Personal_AI_Infrastructure | Web & Interfaces | TypeScript | C 63.9 | 1548 |
| learn-anything.xyz | Web & Interfaces | TypeScript | D 41.3 | 209 |

### c014 - 2 repositories

All 2 in AI & Data.

Keeper: **YOLOv8_Segmentation_DeepSORT_TRACKING_SpeedEstimation** (C-, 50.2). Mean grade across the 2 audited members is 48.8. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **YOLOv8_Segmentation_DeepSORT_TRACKING_SpeedEstimation** | AI & Data | Jupyter Notebook | C- 50.2 | 2 |
| ObjectCountingYOLOv8DeepSORT | AI & Data | Jupyter Notebook | D 47.4 | 2 |

### c015 - 2 repositories

All 2 in Web & Interfaces.

Keeper: **maplibre-gl-lidar** (B-, 73.1). Mean grade across the 2 audited members is 71.2. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **maplibre-gl-lidar** | Web & Interfaces | TypeScript | B- 73.1 | 69 |
| maplibre-gl-usgs-lidar | Web & Interfaces | TypeScript | C+ 69.2 | 44 |

### c016 - 2 repositories

All 2 in Web & Interfaces.

Keeper: **Manta** (B+, 81.5). Mean grade across the 2 audited members is 71.5. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **Manta** | Web & Interfaces | JSX | B+ 81.5 | 374 |
| invoice-builder | Web & Interfaces | TypeScript | C 61.6 | 509 |

### c020 - 2 repositories

All 2 in AI & Data.

Keeper: **livecc** (D, 44.7). Mean grade across the 2 audited members is 42. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **livecc** | AI & Data | Python | D 44.7 | 95 |
| VideoAgent | AI & Data | Python | F 39.4 | 853 |

### c021 - 2 repositories

All 2 in AI & Data.

Keeper: **graph_maker** (C, 61.4). Mean grade across the 2 audited members is 59.4. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **graph_maker** | AI & Data | Jupyter Notebook | C 61.4 | 16 |
| knowledge_graph | AI & Data | Jupyter Notebook | C- 57.4 | 42 |

### c022 - 2 repositories

All 2 in AI & Data.

Keeper: **awesome-llm-apps** (C-, 54.4). Mean grade across the 2 audited members is 50.5. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **awesome-llm-apps** | AI & Data | Python | C- 54.4 | 1073 |
| awesome-ai-apps | AI & Data | Python | D 46.7 | 666 |

### c024 - 2 repositories

All 2 in AI & Data.

Keeper: **client-python** (B, 78.1). Mean grade across the 2 audited members is 70.7. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **client-python** | AI & Data | Python | B 78.1 | 301 |
| twelvedata-python | AI & Data | Python | C 63.3 | 40 |

### c025 - 2 repositories

All 2 in Web & Interfaces.

Keeper: **pluely** (C-, 59.3). Mean grade across the 2 audited members is 49.2. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **pluely** | Web & Interfaces | TypeScript | C- 59.3 | 224 |
| natively-cluely-ai-assistant | Web & Interfaces | TypeScript | F 39.1 | 182 |

### c027 - 2 repositories

All 2 in Web & Interfaces.

Keeper: **FileSync** (C, 63.2). Mean grade across the 2 audited members is 60.4. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **FileSync** | Web & Interfaces | JavaScript | C 63.2 | 44 |
| OpenDrop | Web & Interfaces | JavaScript | C- 57.5 | 12 |

### c028 - 2 repositories

All 2 in AI & Data.

Keeper: **public-apis** (B+, 81.3). Mean grade across the 2 audited members is 72.2. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **public-apis** | AI & Data | Python | B+ 81.3 | 22 |
| awesome-opensource-ai | AI & Data | Python | C 63.1 | 8 |

### c029 - 2 repositories

All 2 in AI & Data.

Keeper: **build123d** (B-, 71.1). Mean grade across the 2 audited members is 70.9. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **build123d** | AI & Data | Python | B- 71.1 | 649 |
| cadquery | AI & Data | Python | B- 70.7 | 209 |

### c031 - 2 repositories

All 2 in Systems & Infra.

Keeper: **rust-genai** (C+, 68.1). Mean grade across the 2 audited members is 68. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **rust-genai** | Systems & Infra | Rust | C+ 68.1 | 187 |
| aisix | Systems & Infra | Rust | C+ 67.9 | 526 |

### c033 - 2 repositories

All 2 in Agent Skills & Plugins.

Keeper: **agentskills** (B, 78.4). Mean grade across the 2 audited members is 73.7. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **agentskills** | Agent Skills & Plugins | JavaScript | B 78.4 | 187 |
| lich-skills | Agent Skills & Plugins | TypeScript | C+ 68.9 | 46 |

### c034 - 2 repositories

All 2 in Web & Interfaces.

Keeper: **atomic-mail-agentic** (B-, 70.9). Mean grade across the 2 audited members is 70.2. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **atomic-mail-agentic** | Web & Interfaces | TypeScript | B- 70.9 | 424 |
| mails | Web & Interfaces | TypeScript | C+ 69.5 | 91 |

### c035 - 2 repositories

All 2 in Systems & Infra.

Keeper: **monocode** (C+, 65.7). Mean grade across the 2 audited members is 63.5. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **monocode** | Systems & Infra | Rust | C+ 65.7 | 1090 |
| jcode | Systems & Infra | Rust | C 61.4 | 1352 |

### c036 - 2 repositories

All 2 in AI & Data.

Keeper: **tiny-voca** (C-, 59.7). Mean grade across the 2 audited members is 55. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **tiny-voca** | AI & Data | Python | C- 59.7 | 50 |
| tiny-tts | AI & Data | Python | C- 50.3 | 57 |

### c037 - 2 repositories

All 2 in AI & Data.

Keeper: **VoiceStudio** (C+, 69.3). Mean grade across the 2 audited members is 64.9. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **VoiceStudio** | AI & Data | Python | C+ 69.3 | 2062 |
| voicebox | AI & Data | Python | C 60.5 | 677 |

### c039 - 2 repositories

All 2 in Web & Interfaces.

Keeper: **qr-data-transfer** (C, 63.2). Mean grade across the 2 audited members is 62.5. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **qr-data-transfer** | Web & Interfaces | TypeScript | C 63.2 | 44 |
| decimen-optical-transfer | Web & Interfaces | TypeScript | C 61.9 | 19 |

### c040 - 2 repositories

All 2 in Agent Skills & Plugins.

Keeper: **no-ai-slop** (B-, 74.5). Mean grade across the 2 audited members is 74.4. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **no-ai-slop** | Agent Skills & Plugins | Python | B- 74.5 | 13 |
| avoid-ai-writing | Agent Skills & Plugins | JavaScript | B- 74.3 | 50 |

### c043 - 2 repositories

All 2 in AI & Data.

Keeper: **train-llm-from-scratch** (C-, 56.2). Mean grade across the 2 audited members is 49.5. Every member is audited, so the choice of keeper rests on evidence.

| repository | domain | language | grade | files |
| --- | --- | --- | --- | --- |
| **train-llm-from-scratch** | AI & Data | Python | C- 56.2 | 186 |
| minimind | AI & Data | Python | D 42.8 | 49 |

---

Generated from data/clusters.json built 2026-12-25. Regenerate with `node src/stages/build-relations.js`.
