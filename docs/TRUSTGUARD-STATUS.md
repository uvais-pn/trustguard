# TRUSTGUARD Architecture Status

**Version:** v0.3 foundation

## Current architecture

`USER INPUT → RULE ENGINE → ANALYSIS RESULT → LOCAL HISTORY → SCAM INTELLIGENCE → LOCAL PATTERN RECOGNITION`

Optional explanation path: `ANALYSIS CONTEXT → /api/explain → Vercel AI Gateway → OPTIONAL AI EXPLANATION`.

## Implemented modules

- Rule-based message and URL analysis with observable indicators and heuristic score.
- OCR extraction from user-provided images.
- Local History persistence and deterministic Scam Intelligence.
- Deterministic local Pattern Recognition across stored incidents.
- Analysis Transparency and provenance labels.
- URL structural analysis, including IP-address URL detection.

## Partially implemented / unavailable

- AI explanation integration is implemented as an optional secondary layer, but live execution is blocked by Vercel AI Gateway billing/credit authorization.
- Future TRUSTGUARD-owned ML has interfaces, dataset schema, and evaluation requirements only. No model is trained or used.

## Security capability matrix

| Capability | Status | Required data | Scope |
|---|---|---|---|
| Message phishing detection | Implemented | Message text | Content |
| OCR extraction | Implemented | Image | Content |
| URL structural analysis | Implemented | URL | URL structure |
| Local scam intelligence | Implemented | Local History | Content/history |
| Local pattern recognition | Implemented | Local History | Content/history |
| AI explanation | Partially implemented; live configuration blocked | Model access | Explanation |
| IP spoofing detection | Not implemented | Network/packet telemetry | Network |
| ARP spoofing detection | Not implemented | Local network telemetry | Network |
| MITM detection | Not implemented | Network telemetry | Network |
| Malware detection | Not implemented | File/runtime analysis | File/runtime |
| Domain reputation | Not implemented | External reputation/DNS data | External URL data |

An IP-address URL is a URL structural observation, not IP spoofing. TRUSTGUARD does not receive packet, ARP, DNS, connection, or TLS telemetry and must not claim network attacks.

## Trust and transparency

Every rule analysis distinguishes observed evidence, rule interpretation, optional AI explanation, and user verification. Provenance is explicit: `RULE_ENGINE`, `URL_ANALYZER`, `OCR`, `LOCAL_HISTORY`, `PATTERN_RECOGNITION`, `AI_EXPLANATION`, or `USER_VERIFICATION`.

The rule engine remains authoritative for current observable evidence and heuristic scoring. AI cannot overwrite the score. Local History and Pattern Recognition never leave the device or become AI input.

## Future ML architecture

`RAW INPUT → NORMALIZATION → FEATURE EXTRACTION → LABELED DATASET → TRAIN/VALIDATION/TEST SPLIT → BASELINE MODEL → EVALUATION → MODEL VERSION → INFERENCE ENGINE → TRUSTGUARD DECISION SUPPORT`

The first target is narrow scam-message classification with classes `BENIGN`, `PHISHING`, `CREDENTIAL_THEFT`, `FINANCIAL_SCAM`, `RECRUITMENT_SCAM`, `DELIVERY_SCAM`, `IMPERSONATION`, and `OTHER_SUSPICIOUS`. The model must support precision, recall, F1, confusion matrix, false-positive rate, false-negative analysis, calibration, and category-level performance. It is decision support beside the interpretable rule engine, not an immediate replacement.

## Future telemetry boundary

`SecurityTelemetry` is a typed boundary for possible source/destination IP, protocol, port, DNS, ARP, packet, connection, and TLS metadata. Packet capture and invasive device permissions are not implemented.

## Dataset and labels

**Dataset foundation:** COMPLETE (`trustguard-dataset-v0.1`). **Dataset ingestion foundation:** IMPLEMENTED. **Dataset source registry/readiness gate:** IMPLEMENTED. **Dataset discovery/evidence review:** COMPLETE — candidates documented, none approved or imported. **ML baseline:** BLOCKED — no approved governed dataset and offline Python ML libraries are still not provisioned. **Model:** NOT TRAINED. **Production ML:** NOT ENABLED. Training data requires independent labels.

The v0.4 TF-IDF + Logistic Regression experiment was not run. The environment has Python 3.13.11, but `pandas`, `numpy`, and `scikit-learn` are unavailable. No governed independent dataset exists in the repository, so training is blocked by policy: ML training blocked: insufficient governed training data. No private History/localStorage content was used and no metrics were fabricated. The minimal future environment change is an isolated offline Python environment with pinned `numpy`, `pandas`, and `scikit-learn`; installation must occur only alongside an approved independently labeled dataset.

The preparation contract uses sanitized text only: `sample_id`, `dataset_version`, `preprocessing_version`, `input_type`, `sanitized_text`, one primary label, `label_source`, annotation confidence, annotator count, disagreement, source type, creation time, and deterministic split. It removes raw messages, full analysis results, history IDs, scores, sender identity, and tracking parameters. Passwords, OTP values, API keys, access/session tokens, cookies, and private credentials are never stored.

The governed ingestion contract validates source metadata, provenance, license/usage permission, approval states (`DISCOVERED`, `PROVENANCE_PENDING`, `LICENSE_PENDING`, `REVIEW_REQUIRED`, `APPROVED_FOR_DEVELOPMENT`, `APPROVED_FOR_EVALUATION`, `REJECTED`), and a source registry requiring identity, original label definitions, intended use, redistribution permission, transformation notes, and mapping review status. Transparent original-label mappings, deterministic sanitization, duplicate/conflict reporting, class coverage, and fixed 80/10/10 split assignment are readiness gates. `RULE_HEURISTIC` is rejected as imported ground truth. A candidate is not ready unless approved, provenance/license/mapping checks pass, there are no critical duplicate/conflict issues, and at least 10 usable samples exist. The pipeline accepts only explicitly supplied rows; it never reads History, localStorage, production records, browser data, or credentials. Raw/downloaded datasets and experiment artifacts are gitignored.

### v0.4.3 discovery evidence (accessed 2026-09-18)

- **UCI SMS Spam Collection** — official UCI source: https://archive.ics.uci.edu/dataset/228/sms+spam+collection. UCI documents 5,574 labeled SMS instances (`ham`/`spam`), contributing corpora, text fields, and public availability; the UCI listing identifies CC BY 4.0. Candidate status: `REVIEW_REQUIRED`. Privacy and label review remain required; `spam` cannot be silently mapped to a TRUSTGUARD scam class.
- **SMS Phishing Dataset** — official Mendeley Data source: https://data.mendeley.com/datasets/f45bkkt8n8/1. Source search evidence reports 5,971 messages: 4,844 ham, 489 spam, 638 smishing, with URL/email/phone attributes, and reports CC BY 4.0; license and label definitions must be verified on the source page before approval. Candidate status: `REVIEW_REQUIRED`.
- **SpamAssassin Public Corpus** — official Apache source: https://spamassassin.apache.org/old/publiccorpus/. The source describes ham/spam email corpora and public-corpus usage, but message-level rights, exact usable count, and privacy treatment require review. Candidate status: `REVIEW_REQUIRED`.
- **Enron Email Dataset** — official CMU/CALO source: https://www.cs.cmu.edu/~enron/. The source describes about 0.5M real emails, redactions, and privacy concerns, with no scam labels and no standard license identified. Candidate status: `REVIEW_REQUIRED` and unsuitable for the first baseline without new governed annotation/legal review.

These are evidence records, not approvals. No source was downloaded, no raw samples were stored, no private data was used, and no candidate was promoted to `APPROVED_FOR_DEVELOPMENT` or `APPROVED_FOR_EVALUATION`.

### v0.4.4 source due-diligence review (accessed 2026-09-18)

| Criterion | UCI SMS Spam | Mendeley SMS Phishing | SpamAssassin Public Corpus | Enron Email |
|---|---|---|---|---|
| Official provenance | **STRONG**: UCI page and Almeida et al. 2011 paper; assembled from several documented corpora | **PARTIAL**: official Mendeley record identified, but source page label/license details require direct verification before approval | **STRONG**: Apache public-corpus index/readme | **STRONG**: CMU/CALO page, with provenance from FERC investigation described |
| License clarity | CC BY 4.0 listed by UCI; attribution required; commercial use/modification/redistribution are permitted by that license text, subject to review of component-source rights | **REVIEW_REQUIRED**: CC BY 4.0 was reported in discovery evidence but must be verified on the authoritative record | **REVIEW_REQUIRED**: Apache page provides corpus access, but message copyright remains with original senders; no blanket redistribution/commercial conclusion | **UNKNOWN / REVIEW_REQUIRED**: no formal standard license identified on CMU page |
| Commercial-use clarity | **YES at UCI license level; REVIEW_REQUIRED for component-source compatibility** | **UNKNOWN** until authoritative license is verified | **UNKNOWN**; public download is not proof of commercial permission | **UNKNOWN** |
| Privacy considerations | **REQUIRES_SANITIZATION**: public SMS text can contain phone numbers, URLs, names, and identifiers | **PRIVACY_REVIEW_REQUIRED**: documented URL/email/phone fields indicate direct PII risk | **PRIVACY_REVIEW_REQUIRED**: full email headers and message text; sender/recipient/signature data may exist | **UNSUITABLE/UNCLEAR for this baseline**: real organizational email, headers, signatures, redaction history, and explicit privacy caution |
| Original labels | `ham`, `spam` | `ham`, `spam`, `smishing` as reported in discovery evidence | `easy_ham`, `hard_ham`, `spam` corpora | No scam labels documented |
| TRUSTGUARD mapping | `ham` → BENIGN: **UNCERTAIN**; `spam` → OTHER_SUSPICIOUS: **APPROXIMATE**; not automatically scam | `smishing` → PHISHING: **APPROXIMATE** pending definition; `ham`/`spam`: **UNCERTAIN/APPROXIMATE** | ham → BENIGN and spam → OTHER_SUSPICIOUS: **APPROXIMATE** only; email spam is not a scam taxonomy | No defensible direct mapping; **INCOMPATIBLE** without new annotation |
| Text-target suitability | Useful for SMS binary baseline; not representative of all TRUSTGUARD scam categories | Potentially useful for smishing-focused text baseline if labels/rights/privacy verify | Useful for legacy email spam filtering; weak SMS/domain match | General email NLP only; unsuitable for current labeled scam target |
| Domain match | SMS match is relatively strong; modern scam and category coverage remain limited | SMS/phishing match may be useful; likely narrow smishing domain | Email vs TRUSTGUARD mobile-message domain shift is material | Email, organizational, and historical-domain shift is material |
| Class coverage | Mainly ham/spam; missing most TRUSTGUARD categories | Mainly ham/spam/smishing; missing financial, recruitment, delivery, and impersonation definitions | Ham/spam only; missing TRUSTGUARD categories | No target labels; no coverage |
| Size / distribution | 5,574 total; UCI documents component counts and labels, but deduplicated governed counts are not yet tested | 5,971 reported in discovery evidence: 4,844 ham, 489 spam, 638 smishing; must verify source metadata | 6,047 messages reported by corpus metadata; exact governed counts not yet tested | About 0.5M messages; no target-label distribution |
| Leakage risk | NOT YET TESTED; multiple component corpora and templates require duplicate audit | NOT YET TESTED; URL/email/phone variants may create near-duplicates | NOT YET TESTED; repeated templates and quoted email structure are possible | NOT YET TESTED; threads/quoted replies and repeated organizational material are likely risks |
| Approval state | `REVIEW_REQUIRED` | `REVIEW_REQUIRED` | `REVIEW_REQUIRED` | `REVIEW_REQUIRED` |

#### Candidate-by-candidate recommendation format

**UCI SMS Spam Collection — STATUS: REVIEW_REQUIRED.** Verified: official UCI record, 5,574 SMS instances, documented component sources, `ham`/`spam` text labels, and UCI-listed CC BY 4.0. Missing: component-source rights reconciliation, privacy/sanitization review, exact duplicate/conflict audit, and a defensible target-label mapping. Technically compatible with a narrow SMS spam baseline, but not representative of all TRUSTGUARD categories. Project-owner review is required.

**Mendeley SMS Phishing Dataset — STATUS: REVIEW_REQUIRED.** Verified from discovery evidence: official Mendeley record, reported 5,971 messages and `ham`/`spam`/`smishing` distribution. Missing: direct authoritative verification of license, label definitions, collection method, privacy treatment, and leakage. Technically compatible only for a narrow smishing/phishing experiment if those gates pass. Project-owner review is required.

**SpamAssassin Public Corpus — STATUS: REVIEW_REQUIRED.** Verified: official Apache corpus index, ham/spam archive families, and corpus metadata reporting 6,047 messages. Missing: a rights review for original message text, privacy/sanitization review, exact governed counts, and target-label mapping. Technically useful for historical email spam research but materially domain-shifted from TRUSTGUARD SMS. Project-owner review is required.

**Enron Email Dataset — STATUS: REVIEW_REQUIRED.** Verified: official CMU/CALO source, about 0.5M real messages from about 150 users, FERC investigation origin, redaction/deletion history, normalized addresses, and explicit privacy caution. Missing: license, scam labels, and a governed annotation plan. It is not technically compatible with the first labeled scam-message baseline without substantial new review and annotation. Project-owner review is required.

No numerical score or winner is assigned. A public source is not automatically approved, privacy-safe, commercially usable, or representative of TRUSTGUARD traffic. Leakage remains `NOT YET TESTED` for all candidates because no raw data was imported.

### PROJECT OWNER DECISION REQUIRED

For each candidate, choose **APPROVE**, **REJECT**, or **REQUEST MORE REVIEW**. Approval must identify the source, permitted intended use, license evidence, privacy treatment, original-to-TRUSTGUARD label mapping, and whether approval is for development or evaluation. The system must not select a dataset or promote any candidate automatically.

### Truthfulness & Demo Integrity Audit — v0.4.5 (2026-09-18)

Inspected the frontend checker, API routes, risk engine, local History, Scam Intelligence, Pattern Recognition, OCR, URL analysis, incident reports, recovery/verification guidance, dataset/ML status, security capability matrix, and repository claims.

- **Unsupported claims removed/clarified:** 1 demo-label ambiguity corrected. The three built-in examples are now explicitly labeled `DEMO EXAMPLE`; they are not written to History until the user analyzes them, and local intelligence is calculated only from stored analyzed incidents.
- **Supported capabilities:** deterministic content/risk analysis, structured evidence, heuristic score (not probability), attack-chain signals, local History, local Scam Intelligence, local Pattern Recognition, user-provided screenshot OCR, URL structural analysis, recovery and verification guidance, incident reports, and optional AI explanation when the response contract succeeds.
- **AI presentation:** successful contract-validated responses show `AI ANALYSIS AVAILABLE`; failures show `AI UNAVAILABLE — RULE-BASED ANALYSIS SHOWN`. AI remains secondary decision support; rules and evidence remain authoritative.
- **Explicit boundaries:** no global or real-time threat intelligence, live threat counts, IP spoofing/packet analysis, malware runtime detection, domain reputation, sender verification, campaign linkage, trained production classifier, accuracy percentage, approved dataset, or training from private History.
- **Demo/data integrity:** no fabricated incidents, campaign clusters, global statistics, users, detections, testimonials, or analytics were added. Demo examples are synthetic interface demonstrations and are not real events or threat intelligence. No raw dataset, raw sample, private content, or external threat feed was introduced.
- **Network boundary:** an IP address used in a URL may be reported as a URL-structure observation only; it is not IP spoofing or source-IP validation.
- **ML status:** dataset candidates remain `REVIEW_REQUIRED`; no dataset is approved/imported and no model is trained. Training remains blocked.
- **Production behavior:** no risk scoring, backend contract, storage model, or external provider was changed. The only code change is explicit labeling of existing synthetic examples.

**Audit result:** PASS for the inspected implementation, with demo examples explicitly labeled and unsupported capability boundaries documented. Exact next gate remains: **PROJECT OWNER DATASET DECISION → SOURCE-SPECIFIC APPROVAL → IMPORT**.

### v0.4.5.1 — Product Capability Consistency Audit (2026-09-18)

- **Scope:** repository-wide review of user-facing copy, metadata, frontend surfaces, API responses, risk scoring language, URL/OCR boundaries, local intelligence, demo behavior, incident reports, recovery/verification guidance, and dataset/ML status.
- **Contradictions found and corrected:** the checker previously initialized with a synthetic job example and its derived risk result before the user chose an example or submitted content. It now starts empty/uncertain; synthetic examples remain available only through explicitly labeled `DEMO EXAMPLE` controls.
- **AI boundary:** the existing route and UI distinguish successful contract-validated AI output (`AI ANALYSIS AVAILABLE`) from every failure/configuration/timeout/malformed-response path (`AI UNAVAILABLE — RULE-BASED ANALYSIS SHOWN`).
- **Risk/URL boundary:** score copy remains heuristic and not a probability. URL findings remain structural observations; no domain reputation, WHOIS, DNS, certificate, malware, or external threat intelligence is claimed.
- **Security boundary:** no IP spoofing, packet capture, source-IP validation, ARP/MITM, intrusion detection, or malware runtime capability is represented.
- **Local intelligence boundary:** History is the only source for local Scam Intelligence and Pattern Recognition; empty and below-minimum states report insufficient local data without fabricated statistics.
- **Demo boundary:** examples are visibly labeled, are not automatically persisted, and do not contribute to local analytics until a user explicitly analyzes them.
- **Dataset/ML boundary:** candidates remain `REVIEW_REQUIRED`; no dataset is approved, imported, or downloaded; no model is trained; ML dependencies are unchanged.
- **Security/privacy:** no storage, telemetry, provider, tracking, external data transmission, user-content collection, or training-data collection was added.
- **Validation:** focused regression suites and production build were run after the minimal correction; browser smoke verification covered the home/checker surface and local empty state.
- **Production behavior:** unchanged except that the initial UI no longer presents a synthetic message as if it were already analyzed.
- **Files changed:** `components/risk-checker.tsx`, `docs/TRUSTGUARD-STATUS.md`.

**Consistency audit result:** PASS. Exact next gate remains: **PROJECT OWNER DATASET DECISION → SOURCE-SPECIFIC LICENSE/PRIVACY/LABEL-MAPPING APPROVAL → IMPORT**.

Labels are `BENIGN`, `PHISHING`, `CREDENTIAL_THEFT`, `FINANCIAL_SCAM`, `RECRUITMENT_SCAM`, `DELIVERY_SCAM`, `IMPERSONATION`, `OTHER_SUSPICIOUS`, or `UNKNOWN_UNCERTAIN`. This first target uses a single primary label plus an explicit uncertain state to keep evaluation reliable; multi-signal evidence is retained in sanitized text, not forced into mutually exclusive ground truth. Sources are `HUMAN_VERIFIED`, `PUBLIC_DATASET`, `SYNTHETIC`, `RULE_HEURISTIC`, or `UNVERIFIED`; rule output is weak supervision, never automatic ground truth.

Preprocessing is `sanitization-v0.1`; splits are deterministic 80/10/10 by sanitized duplicate key using a fixed seed, with duplicate detection before splitting. No real training data is created by this foundation. Public data requires recorded dataset name, license, source, version, and transformation before inclusion. Human review should preserve annotator disagreement and ambiguous examples.

Future baseline: TF-IDF + Logistic Regression, evaluated with precision, recall, F1, confusion matrix, false-positive/false-negative rates, calibration, and per-class metrics, especially BENIGN false positives.

## Known limitations

- Content analysis cannot establish sender identity, malware, domain reputation, IP spoofing, MITM, or campaign linkage.
- Legacy History entries may have reduced feature detail because older entries were reconstructed from masked previews.
- AI live execution remains configuration-blocked.

## Next engineering step

Select and approve an actual public or independently labeled dataset, record its source/license and label mapping, import it through the governed contract, then provision the isolated dependencies in `requirements-ml-experiment.txt` and establish the TF-IDF + Logistic Regression baseline without changing production risk scoring. Current final status: ML training blocked: no approved governed dataset supplied.
