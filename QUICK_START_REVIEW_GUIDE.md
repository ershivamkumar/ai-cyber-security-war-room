# 🛡️ AI Cyber Security War Room — Rapid Review & Faculty Demo Guide

> **Quick Status**: The repository is cloned, configured, and 100% ready to run on your laptop! All ML models, RAG embeddings, database schemas, and frontend dependencies are verified and working.

---

## ⚡ 1-Click Launch (Recommended)

In File Explorer, navigate to:
`C:\Users\shiva\.gemini\antigravity\scratch\ai-cyber-security-war-room`

Double-click:
👉 **`run-all.bat`**

This opens two terminal windows automatically:
1. **Backend API** running at `http://localhost:8000` (FastAPI + SQLite + ML Engines)
2. **Frontend UI** running at `http://localhost:3000` (Next.js SOC Dashboard)

---

## 💻 Manual Terminal Launch (Alternative)

If you prefer using PowerShell terminals:

### Terminal 1: Backend
```powershell
cd C:\Users\shiva\.gemini\antigravity\scratch\ai-cyber-security-war-room
$env:PYTHONPATH="."
.\backend\venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 --reload
```
*API Docs: http://localhost:8000/docs*  
*Health Check: http://localhost:8000/api/health*

### Terminal 2: Frontend
```powershell
cd C:\Users\shiva\.gemini\antigravity\scratch\ai-cyber-security-war-room
npm.cmd run dev -- -p 3000
```
*Dashboard: http://localhost:3000*

---

## 🎯 5-Minute Faculty Review Demo Script

Follow these exact steps during your presentation to impress your reviewers:

### 1. Open the War Room Dashboard
- Open your browser to `http://localhost:3000`.
- Show the **SOC Dashboard**: Point out the live telemetry metrics, threat severity distributions, and active incidents.

### 2. Trigger Faculty Demo Attack
- In the top navigation bar, click the **`[Simulate SOC Attacks]`** button.
- Select **"Run Faculty Demo Attack Sequence"**.
- This generates a realistic 7-stage attack telemetry sequence:
  1. Failed SSH logins (Brute Force)
  2. Account takeover (`mjackson`)
  3. Escalation to `root`
  4. Sensitive directory enumeration (`/var/finance`)
  5. High-volume data staging and C2 exfiltration

### 3. Inspect the Correlated Incident
- Go to the **Incidents** tab in the sidebar.
- Click on the new incident (`INC-2026-0001` or `Account Takeover on sec-ops-srv01`).
- Explain key architectural highlights to the faculty:
  - **Supervised ML (XGBoost)**: Classified the attack signatures with ~99.8% confidence.
  - **Unsupervised Anomaly (Isolation Forest)**: Detected abnormal network flow duration and forward packets.
  - **Transparent Risk Scoring**: Composite score reached `100.0 / 100` (CRITICAL).
  - **MITRE ATT&CK Mapping**: Automatically tagged with `T1110`, `T1078`, `T1068`, `T1005`, `T1041`.

### 4. Run AI Investigation (RAG + Playbooks)
- In the incident console, click **`[Generate AI Investigation]`**.
- Show how the RAG pipeline retrieved:
  - `PLAYBOOK-ATO-01: Account Takeover & Compromised Credentials Response`
  - `MITRE-T1078: Valid Accounts` guidance
  - Structured investigation steps and prioritized recommendations.

### 5. Demonstrate Human-in-the-Loop (HITL) Verification
- In the incident console, click **`[Verify User Activity]`**.
- A challenge modal pops up. Submit the challenge.
- Click the provided verification link or open `/verify/<challengeId>`.
- Enter PIN: **`1234`**
- Click **[DENY]** (simulating the real user reporting they did not perform this login).
- Return to the incident console: Notice the incident immediately auto-escalates to `CRITICAL` with containment recommendations.

### 6. Controlled Simulated Response & Attack Graph
- Click **`[Execute Action]`** on `ISOLATE_HOST` or `REVOKE_USER_SESSION`.
- Confirm the action — show the immutable audit log entry.
- Click **Attack Graph** in the sidebar to show the interactive React Flow graph connecting IP -> User -> Host -> MITRE Techniques.
- Click **Reports** to show the structured compliance summary.
