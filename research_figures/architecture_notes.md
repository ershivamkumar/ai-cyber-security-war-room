# Architecture Verification Notes: AI Cyber Security War Room

This document accompanies the publication figures for the B.Tech CSE research paper:
> **“Design and Evaluation of an AI-Assisted Cybersecurity Incident Analysis Framework Integrating Machine Learning and Human-in-the-Loop Verification”**

The system architecture diagram (**Figure 1**) represents the verified codebase of the **AI Cyber Security War Room** repository. All components, interfaces, database schemas, machine learning inference pathways, RAG mechanisms, and verification workflows have been validated directly against the source code.

---

## 1. Directory Structure of Generated Artifacts

All figures and notes are located in the `research_figures/` directory:

| Filename | Format | Description | Resolution / Spec |
|---|---|---|---|
| `system_architecture.svg` | SVG (Vector) | Scalable vector graphic diagram. Flat 2D IEEE publication style, restrained academic palette, zero decorative icons. | Editable XML vector (`viewBox="0 0 1600 980"`) |
| `system_architecture.png` | PNG (Raster) | High-resolution rasterization. | 3200 × 1960 px (~447 DPI at full two-column width) |
| `system_architecture.pdf` | PDF (Vector) | Standalone vector PDF publication figure ready for inclusion in IEEE Word or LaTeX templates. | PDF-1.4 standard vector format |
| `system_architecture.mmd` | Mermaid source | Standard Mermaid diagram source code reflecting components and connections. | Validated Mermaid graph syntax |
| `architecture_notes.md` | Markdown | Comprehensive verification report, layer explanations, code file citations, and design justifications. | Current document |

---

## 2. Layer-by-Layer Architectural Breakdown & Code Verification

### Layer A: User Interaction Layer
* **Role**: Provides the web interfaces for Security Operations Center (SOC) analysts and end users.
* **Technology**: Next.js 16.3 (App Router), React 19, TypeScript 5, Tailwind CSS 4, Recharts, React Flow.
* **Verified Code Files**:
  - `src/app/page.tsx`: War Room Dashboard featuring KPI telemetry counters, active incident queues, and 24-hour threat activity charts.
  - `src/app/incidents/page.tsx` & `src/components/IncidentTable.tsx`: Triage table supporting filtering by severity and lifecycle status.
  - `src/app/incidents/[id]/page.tsx`: 11-section Incident Console integrating chronological timeline, raw telemetry inspector, XGBoost confidence scores, Isolation Forest outlier indicators, MITRE technique cards, pgvector evidence excerpts, AI investigation triggers, HITL user verification dispatch modal, and two-step response containment dialogs.
  - `src/app/verify/[challengeId]/page.tsx`: Out-of-band Human-in-the-Loop (HITL) user verification portal with PIN authentication (`1234`), plain-English non-technical activity description, and explicit action buttons (`[YES, IT WAS ME]` vs. `[NO, I DID NOT DO THIS]`).
  - `src/app/ai-analyst/page.tsx`: Dedicated AI investigation workspace.
  - `src/app/analytics/page.tsx`: Aggregated SOC telemetry visualizer (threat types, severity distributions, and anomaly counts over time).
  - `src/app/attack-graph/page.tsx`: Interactive React Flow node-link topology mapping attacker IPs, target hosts, users, incidents, and MITRE techniques.
  - `src/app/threat-intelligence/page.tsx`: Enterprise ATT&CK matrix browser.
  - `src/app/reports/page.tsx`: Structured incident export and compliance reporting view.

---

### Layer B: Application and API Layer
* **Role**: Handles REST API routing, request validation, state machine transitions, incident correlation, and transparent risk scoring.
* **Technology**: FastAPI (Python 3.11), Pydantic v2, SQLAlchemy 2.0, Uvicorn ASGI server.
* **Verified Code Files**:
  - `backend/app/main.py`: Application lifespan configuration, database table initialization (`init_db()`), automatic MITRE catalog seeding, and playbook auto-ingestion.
  - `backend/app/routes/events.py`: Handles `/api/events` telemetry ingestion, feature normalization, dual-engine ML triggering, and automated incident correlation.
  - `backend/app/routes/incidents.py`: Manages `/api/incidents` retrieval, `/investigate` dispatch to `AIAnalystService`, and analyst disposition `/decision`.
  - `backend/app/routes/verification.py`: Handles `/api/incidents/{id}/verification` challenge dispatch and public verification endpoints `/api/verify/{challenge_id}` and `/respond`.
  - `backend/app/routes/responses.py`: Endpoints for response action proposals (`POST /api/incidents/{id}/responses`), execution (`POST /api/responses/{id}/execute`), and rejection.
  - `backend/app/routes/analytics.py` & `backend/app/routes/dashboard.py`: Statistical aggregation for dashboards and graph topology generation.
  - `backend/app/services/state_machine.py`: Strictly validates 11 incident lifecycle states (`NEW`, `INVESTIGATING`, `AWAITING_USER_VERIFICATION`, `USER_CONFIRMED`, `USER_DENIED`, `VERIFICATION_EXPIRED`, `CONTAINMENT_PENDING`, `CONTAINED`, `FALSE_POSITIVE`, `CONFIRMED_INCIDENT`, `RESOLVED`).
  - `backend/app/services/risk_engine.py`: Computes transparent, deterministic risk scores:
    $$\text{Event Risk} = \min\left(100.0, (0.30 \cdot C_{\text{ML}} + 0.25 \cdot S_{\text{anom}} + 0.25 \cdot S_{\text{sev}} + 0.20 \cdot A_{\text{asset}}) \times 100\right)$$
    $$\text{Incident Risk} = \min\left(100.0, 0.60 \cdot \text{MaxRisk} + 0.40 \cdot \text{AvgRisk} + \text{StageBoost} + \text{MitreBoost}\right)$$
  - `backend/app/services/correlation_engine.py`: Deterministic sliding temporal window (30-minute window) correlating events across Source IP, User Account, and Hostname pivots. Dynamically upgrades incident titles based on multi-stage progression.
  - `backend/app/services/mitre_service.py`: Deterministically maps attack signatures to MITRE Enterprise techniques (`T1110`, `T1046`, `T1078`, `T1068`, `T1005`, `T1041`).

---

### Layer C: Detection and Analysis Layer
* **Role**: Ingests raw telemetry, performs feature engineering, and executes dual-engine detection (supervised classification and unsupervised anomaly detection).
* **Technology**: XGBoost (`XGBClassifier`), Scikit-Learn (`IsolationForest`), Pandas, NumPy.
* **Verified Code Files**:
  - `backend/app/ml/preprocessor.py`: Implements `CICIDSPreprocessor`. Sanitizes whitespace in column headers, removes duplicate flows, imputes infinite/NaN values, and extracts 20 canonical network flow features matching the CICFlowMeter / CICIDS2017 benchmark.
  - `backend/app/ml/inference.py`: Implements `ModelInferenceEngine`.
    * **Supervised XGBoost Classifier**: Evaluates input feature vectors against 6 discrete classes: `BENIGN`, `PortScan`, `DDoS`, `DoS`, `Brute Force`, and `Bot`. Produces a predicted class and softmax confidence $C_{\text{ML}} \in [0.0, 1.0]$.
    * **Unsupervised Isolation Forest Detector**: Trained exclusively on benign baseline traffic (`Label == 'BENIGN'`). Produces an outlier score calibrated to $[0.0, 1.0]$. Values exceeding the calibrated threshold ($0.55$) are marked as anomalous (`is_anomalous = True`).
  - **Critical Architectural Relationship**:
    The code confirms that **XGBoost and Isolation Forest execute in parallel and independently** on the same normalized 20-dimensional feature vector. Their results are stored separately in the `detections` and `anomalies` database tables and synthesized upstream by the `RiskEngine`. They are *not* pipelined sequentially.

---

### Layer D: AI-Assisted Investigation Layer
* **Role**: Augments incident telemetry with authoritative threat intelligence and playbooks using dense vector retrieval before prompting a local language model.
* **Technology**: SentenceTransformers (`all-MiniLM-L6-v2`), PostgreSQL `pgvector`, Ollama (`llama3:latest`).
* **Verified Code Files**:
  - `backend/app/services/embedding_service.py`: Implements `EmbeddingService`. Normalizes text queries and generates 384-dimensional dense embeddings with unit L2-normalization for cosine distance compatibility.
  - `backend/app/services/rag_service.py`: Implements `RAGService`. Queries the `knowledge_embeddings` table using the pgvector cosine distance operator (`<=>`). Computes semantic similarity ($1.0 - \text{distance}$), deduplicates chunks by `document_id`, and returns the top-$k$ relevant excerpts from:
    1. `data/knowledge/mitre_attack_corpus.json` (Official ATT&CK Enterprise techniques)
    2. `data/knowledge/soc_playbooks.json` (SOC remediation playbooks)
    3. `data/knowledge/investigation_guides.json` (Triage and false positive differentiation rules)
  - `backend/app/services/llm_service.py`: Implements `LLMService`. Connects to local Ollama daemon (`http://localhost:11434`, model `llama3`), enforces structured JSON format (`format="json"`), and parses structured outputs.
  - `backend/app/services/ai_analyst.py`: Implements `AIAnalystService`.
    * Compiles incident context, chronological timeline, ML detections, anomaly scores, and retrieved pgvector playbooks into an information-dense prompt.
    * **Strict Fallback Guarantee**: If Ollama is offline or fails, the service returns status `LLM_UNAVAILABLE` and falls back to deterministic rule-based analysis (`RULE_BASED`). The application **never** mislabels rule-based outputs as LLM generations, ensuring academic and operational truthfulness.
    * Output Schema: Enforces structured JSON output comprising `incident_summary`, `observed_evidence`, `likely_attack_pattern`, `mitre_techniques`, `root_cause_hypothesis`, `confidence`, `investigation_steps`, `prioritized_recommendations`, `evidence_references`, and `analyst_warning`.

---

### Layer E: Data Storage Layer
* **Role**: Provides relational data persistence and vector similarity indexing.
* **Technology**: PostgreSQL 16 with `pgvector` extension running in Docker (`docker-compose.yml`).
* **Verified Code Files**:
  - `backend/app/models/security_event.py`: `security_events` table (raw flow telemetry and 20 flow features in JSON).
  - `backend/app/models/detection.py`: `detections` table (FK to `security_events`, `predicted_class`, `confidence`).
  - `backend/app/models/anomaly.py`: `anomalies` table (FK to `security_events`, `anomaly_score`, `is_anomalous`).
  - `backend/app/models/incident.py`: `incidents` table (lifecycle state, composite risk score) and `incident_events` (many-to-many relationship).
  - `backend/app/models/mitre.py`: `mitre_techniques` table and `incident_mitre_mappings` association table.
  - `backend/app/models/knowledge.py`: `knowledge_embeddings` table containing `document_id`, `chunk_index`, `content`, and `embedding Vector(384)`.
  - `backend/app/models/verification.py`: `verification_requests` and `verification_responses` tables.
  - `backend/app/models/response_action.py`: `response_actions` table tracking proposed and executed containment actions.
  - `backend/app/models/audit_log.py`: `audit_logs` table maintaining an append-only forensic audit trail.

---

### Layer F: Human Verification and Response Layer
* **Role**: Bridges automated detection with human verification, user attestation, and analyst-controlled response execution.
* **Technology**: Python state machines, REST APIs, Next.js modal dialogs, simulated response subsystem drivers.
* **Verified Code Files**:
  - `backend/app/routes/verification.py` & `src/app/verify/[challengeId]/page.tsx`:
    * Generates a 16-character cryptographic UUID challenge token expiring in 15 minutes.
    * Dispatches challenge URL (`/verify/{challenge_id}`).
    * Incident transitions to `AWAITING_USER_VERIFICATION`.
    * Target user enters PIN and responds:
      - **`CONFIRMED` (`[YES, IT WAS ME]`):** Incident status transitions to `USER_CONFIRMED`. Incident remains open; analyst decides whether to `[MARK AS LEGITIMATE]` (resolving incident) or `[CONTINUE INVESTIGATION]`.
      - **`DENIED` (`[NO, I DID NOT DO THIS]`):** Incident status transitions to `USER_DENIED`. Severity immediately escalates to `CRITICAL` and composite risk score is pinned to `100.0`. Urgent containment actions are staged automatically.
      - **Expiration:** If 15 minutes elapse without response, status transitions to `VERIFICATION_EXPIRED`.
  - `backend/app/services/response_engine.py`:
    * Governed by two mandatory principles:
      1. **Analyst In The Loop**: No response action executes autonomously without explicit analyst confirmation.
      2. **Simulation Mode Active**: To ensure academic safety, all 5 response action types (`BLOCK_SOURCE_IP`, `ISOLATE_HOST`, `REVOKE_USER_SESSION`, `FORENSIC_SNAPSHOT`, `DISABLE_ACCOUNT`) run through simulated subsystem drivers that generate realistic execution logs without affecting real network infrastructure or local host routing.
  - `backend/app/models/audit_log.py`:
    * Automatically records every automated state change, user verification response, analyst approval, and containment execution in the immutable `audit_logs` table.

---

## 3. Explicit Clarifications, Disambiguations, and Omissions

1. **Simulated Response Actions vs. Live Enforcement**:
   - The codebase does *not* bind to live operating system firewalls (e.g., `iptables`, `pfctl`, or Windows Defender Firewall) nor live Active Directory domains. All response actions are strictly executed in **Simulation Mode** via `ResponseEngine`, which writes simulated driver execution strings into the database. In the architecture diagram, this is clearly identified as **Simulated Subsystem Drivers** and highlighted with safety disclaimers.

2. **Model Pipeline Execution Independence**:
   - XGBoost and Isolation Forest do *not* form a sequential pipeline. In `backend/app/routes/events.py`, both models receive the same preprocessed feature vector independently. The diagram reflects this parallel arrangement rather than a cascading sequence.

3. **Advisory Nature of LLM Recommendations**:
   - LLM investigations and RAG playbooks are strictly categorized as **AI Recommendations (Advisory)**. The platform never treats LLM hypotheses as verified facts, nor does it allow the LLM to trigger state transitions or containment actions without human review.

4. **Database Primary Keys**:
   - The codebase utilizes auto-incrementing integer primary keys (`id = Column(Integer, primary_key=True)`) with unique string business keys (such as `incident_id` and `challenge_id`), rather than native UUID primary keys. The documentation and diagram accurately reflect this schema.

---

## 4. IEEE Publication Sizing & Layout Recommendation

* **Layout Recommendation**: **Full Page Width (Spanning Two Columns)**
* **Scientific Justification**:
  - In standard IEEE format (e.g., *IEEE Transactions on Information Forensics and Security*, *IEEE S&P*, *IEEE Access*), a single column is strictly limited to approximately **3.5 inches (88.9 mm)** in width, whereas a full two-column figure spans **7.16 inches (182 mm)**.
  - The framework comprises **6 distinct operational layers** and **26 validated components**, including parallel machine learning inference engines, pgvector cosine similarity retrieval, local Ollama LLM integration, and a multi-step human-in-the-loop verification cycle.
  - Compressing this architecture into a single 3.5-inch column would force component font sizes below 4 points, severely compromising readability and failing peer-review legibility standards.
  - By adopting a **1.67:1 landscape aspect ratio** (1600 × 980 vector coordinate system, rendered at 3200 × 1960 pixels at ~447 DPI), the figure spans both columns comfortably, maintaining minimum font sizes of 8.5–11.5 points, ensuring that all component titles, data flow arrows, and mathematical formulas remain legible when printed or viewed digitally.
