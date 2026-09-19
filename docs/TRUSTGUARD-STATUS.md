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

### v0.4.6 — Dataset Second Review (2026-09-18)

Owner decision for all four candidates: **REQUEST_MORE_REVIEW**. This review used source metadata and documentation only; no archive, file, or raw message was downloaded or processed.

#### UCI SMS Spam Collection

- **Provenance:** **PARTIALLY VERIFIED**. The authoritative UCI record identifies Almeida, Hidalgo, and Yamakami's 2011 paper, 5,574 text instances, and four contributing sources: Grumbletext spam, NUS SMS ham, Caroline Tagg thesis ham, and SMS Spam Corpus v.0.1 Big. The source describes public/free-for-research collection and the NUS contributors' awareness of public availability, but component-rights reconciliation remains incomplete.
- **License/commercial clarity:** **REVIEW_REQUIRED**. UCI's current record exposes a CC BY 4.0 listing, but the record also identifies component corpora and does not establish that one license overrides every component's terms. Dataset reuse, redistribution, derivative datasets, model training, and commercial deployment are therefore not all clearly established. Attribution is required by the stated CC BY terms; legal review is required for component compatibility.
- **Privacy:** **REQUIRES_SANITIZATION**. UCI documents raw SMS text and examples containing telephone numbers, URLs, and names; it does not establish that all personal or sensitive content has been removed. Credentials/OTP presence is not established from metadata and remains unknown.
- **Labels/mapping:** Original labels are `ham` and `spam`; they are source-provided/public-dataset labels, not TRUSTGUARD human verification. `ham` → `BENIGN` is **UNCERTAIN**; `spam` → `OTHER_SUSPICIOUS` is **APPROXIMATE**. Spam is not equivalent to scam, phishing, credential theft, financial scam, recruitment scam, delivery scam, or impersonation. Mapping review required.
- **Domain shift:** English SMS, historical collection period, mixed UK/Singapore/other sources, and spam-filtering purpose. It supports a binary spam-vs-ham development experiment, not a modern multiclass TRUSTGUARD scam detector or proof of current student/job/payment/OTP/impersonation coverage.
- **Leakage:** **NOT YET TESTED**. Component overlap, near-duplicate templates, source artifacts, and non-chronological ordering must be audited after governed import; metadata cannot establish their absence.
- **Technical suitability:** Text and labels are machine-readable and compatible with an offline TF-IDF + Logistic Regression experiment after sanitization, duplicate audit, and explicit mapping policy. It is not production evidence.
- **APPROVAL WOULD REQUIRE:** component license/rights reconciliation; commercial-use and redistribution confirmation; privacy/sanitization review; original-label semantics and mapping approval; duplicate/conflict audit; intended development/evaluation scope.
- **State:** `REVIEW_REQUIRED`.

#### Mendeley SMS Phishing Dataset

- **Provenance:** **REVIEW_REQUIRED**. The previously recorded authoritative Mendeley record is https://data.mendeley.com/datasets/f45bkkt8n8/1. The discovery record reports 5,971 messages with `ham`, `spam`, and `smishing`, but the source page was not reliably retrievable in this review; collection method, publication details, label definitions, and transformations are not independently verified here.
- **License/commercial clarity:** **UNKNOWN / REQUIRES LEGAL REVIEW**. The earlier record reported CC BY 4.0, but this review cannot confirm that statement from the authoritative page. Dataset reuse, redistribution, derivative data, model training, and commercial deployment are not clear.
- **Privacy:** **PRIVACY_REVIEW_REQUIRED**. Prior source evidence reported URL/email/phone attributes, which creates direct PII and identifier risk. Sanitization requirements, credentials/OTP presence, and whether messages are real, synthetic, or mixed remain unverified.
- **Labels/mapping:** Reported labels are `ham`, `spam`, `smishing`; label source and operational definitions are **UNVERIFIED**. `smishing` → `PHISHING` is **APPROXIMATE** only after definition review; `spam` and `ham` remain **UNCERTAIN/APPROXIMATE**, not automatic TRUSTGUARD labels.
- **Domain shift:** Potentially close to SMS/phishing, but language, geography, period, collection process, and representation of job, payment, delivery, impersonation, and OTP scams are unknown. It cannot be treated as representative until documented.
- **Leakage:** **NOT YET TESTED**. URL/phone/email variants and campaign templates could create near-duplicates; metadata is insufficient.
- **Technical suitability:** Potentially compatible with a smishing-focused offline baseline if text, labels, license, and provenance are verified. Multiclass TRUSTGUARD suitability is not established.
- **APPROVAL WOULD REQUIRE:** direct source verification; exact license and commercial-use terms; collection/label-method evidence; real/synthetic classification; privacy review and sanitization plan; mapping approval; duplicate/leakage audit; intended scope.
- **State:** `REVIEW_REQUIRED`.

#### Apache SpamAssassin Public Corpus

- **Provenance:** **PARTIALLY VERIFIED**. The official Apache index exposes dated archive families such as `easy_ham`, `hard_ham`, and `spam` from 2002–2005 and a readme. The index establishes corpus families and release dates, but not complete collection methodology or independent label quality for every message.
- **License/commercial clarity:** **UNKNOWN / REQUIRES LEGAL REVIEW**. Public Apache hosting does not itself grant commercial reuse or redistribution rights for original email content. The archive index does not provide a blanket dataset license, and message-level rights may differ. Model-training and commercial deployment permissions are not established.
- **Privacy:** **PRIVACY_REVIEW_REQUIRED**. Email corpora may contain headers, sender/recipient addresses, signatures, quoted correspondence, URLs, names, and organizational information. No privacy-safe treatment can be established without governed sanitization review.
- **Labels/mapping:** Original corpus families are `easy_ham`, `hard_ham`, and `spam`; these are source-provided corpus labels, not TRUSTGUARD human verification. Ham → `BENIGN` and spam → `OTHER_SUSPICIOUS` are **APPROXIMATE** only; spam is not scam. No direct phishing/credential/financial/recruitment/delivery/impersonation mapping is established.
- **Domain shift:** Historical email spam-filtering corpus, not SMS and not a scam-category corpus. It may support a binary legacy email-spam experiment, but not current mobile scam behavior or TRUSTGUARD's intended taxonomy.
- **Leakage:** **NOT YET TESTED**. Repeated templates, quoted chains, headers, filenames, and archive/source artifacts require post-import checks. Exact governed counts and class distribution remain to be established without importing.
- **Technical suitability:** Text classification is technically feasible, but preprocessing, header policy, privacy sanitization, and rights review are substantial blockers. It is not production evidence.
- **APPROVAL WOULD REQUIRE:** message-level rights review; commercial/reuse/redistribution confirmation; privacy treatment; exact count/label audit; header and metadata policy; duplicate/quoted-chain leakage audit; explicit binary-experiment scope.
- **State:** `REVIEW_REQUIRED`.

#### CMU/CALO Enron Email Dataset

- **Provenance:** **PARTIALLY VERIFIED**. The official CMU page identifies the CALO Project, about 150 users, approximately 0.5M messages, FERC investigation origin, a May 7, 2015 version, removed attachments, redactions requested by affected employees, and address normalization. The page also documents integrity/preparation limitations and privacy sensitivity.
- **License/commercial clarity:** **UNKNOWN / REQUIRES LEGAL REVIEW**. The CMU page describes research distribution but does not state a standard license granting commercial reuse, redistribution, derivative-dataset, model-training, or commercial-deployment rights. Public availability is not permission.
- **Privacy:** **UNSUITABLE/UNCLEAR for the first baseline**. The source describes real correspondence, organizational information, headers/addresses, redaction history, and affected employees. Sensitive third-party information may remain; privacy review and a defensible treatment plan are required.
- **Labels/mapping:** No TRUSTGUARD scam labels are documented. There is no defensible direct mapping to `BENIGN`, `PHISHING`, or the scam categories; **INCOMPATIBLE** without a new governed annotation project. New annotation would be a separate approval and privacy decision.
- **Domain shift:** Historical organizational email, mostly senior Enron management, not student/mobile scam messages. It lacks documented target labels and does not establish modern phishing, payment, OTP, job, delivery, or impersonation coverage.
- **Leakage:** **NOT YET TESTED**. Threads, quoted replies, sender identity, headers, chronological/context artifacts, redactions, and repeated correspondence create substantial audit requirements.
- **Technical suitability:** Suitable only for separate email-NLP or representation research after legal/privacy review; not suitable for the first labeled TRUSTGUARD scam baseline as currently distributed.
- **APPROVAL WOULD REQUIRE:** license and commercial-use evidence; privacy/legal decision for real correspondence; annotation design and approval; header/identity handling; duplicate/thread leakage audit; explicit separation from the first scam-classification experiment.
- **State:** `REVIEW_REQUIRED`.

#### Neutral approval-readiness matrix

| Candidate | Provenance | License | Commercial clarity | Privacy | Labels | Mapping | Domain fit | Leakage risk | Technical fit | Approval blockers |
|---|---|---|---|---|---|---|---|---|---|---|
| UCI SMS Spam Collection | PARTIALLY VERIFIED | REVIEW REQUIRED | REVIEW REQUIRED | REQUIRES SANITIZATION | PARTIALLY VERIFIED | REVIEW REQUIRED | PARTIALLY VERIFIED | NOT YET TESTED | PARTIALLY VERIFIED | component rights, privacy, mapping, duplicate audit |
| Mendeley SMS Phishing Dataset | REVIEW REQUIRED | UNKNOWN / LEGAL REVIEW | UNKNOWN | PRIVACY REVIEW REQUIRED | UNVERIFIED | REVIEW REQUIRED | UNKNOWN | NOT YET TESTED | REVIEW REQUIRED | source verification, license, provenance, privacy, labels |
| SpamAssassin Public Corpus | PARTIALLY VERIFIED | UNKNOWN / LEGAL REVIEW | UNKNOWN | PRIVACY REVIEW REQUIRED | PARTIALLY VERIFIED | REVIEW REQUIRED | PARTIALLY VERIFIED | NOT YET TESTED | PARTIALLY VERIFIED | message rights, privacy, exact counts, leakage |
| CMU/CALO Enron Email Dataset | PARTIALLY VERIFIED | UNKNOWN / LEGAL REVIEW | UNKNOWN | UNSUITABLE/UNCLEAR | INCOMPATIBLE | BLOCKED | PARTIALLY VERIFIED | NOT YET TESTED | BLOCKED for first baseline | license, privacy, annotation, leakage |

**Second-review conclusion:** all four owner-directed `REQUEST_MORE_REVIEW` states remain `REVIEW_REQUIRED`. No candidate became `APPROVAL_READY_FOR_OWNER`; no candidate was ranked, selected, approved, downloaded, or imported. The next action is **PROJECT OWNER FINAL DATASET DECISION** after the source-specific blockers above are resolved.

**Governance invariants:** raw dataset downloaded `NO`; raw samples stored `NO`; dataset imported `NO`; private History used `NO`; ML dependencies installed `NO`; model trained `NO`; production behavior changed `NO`.

### v0.4.7 — Project Owner Dataset Decision (2026-09-18)

The project owner explicitly approved all four candidates for the next governance stage. Owner approval is recorded separately from evidence and import readiness; it does not waive unresolved legal, privacy, provenance, label, or leakage requirements.

| Dataset | Owner decision | Evidence status | Governance readiness |
|---|---|---|---|
| UCI SMS Spam Collection | `OWNER_APPROVED` | `REVIEW_REQUIRED` | `BLOCKED` |
| Mendeley SMS Phishing Dataset | `OWNER_APPROVED` | `REVIEW_REQUIRED` | `BLOCKED` |
| Apache SpamAssassin Public Corpus | `OWNER_APPROVED` | `REVIEW_REQUIRED` | `BLOCKED` |
| CMU/CALO Enron Email Dataset | `OWNER_APPROVED` | `REVIEW_REQUIRED` | `BLOCKED` |

- **UCI:** provenance `PARTIALLY VERIFIED`; license/commercial use `REVIEW_REQUIRED`; privacy `REQUIRES_SANITIZATION`; labels/mapping `REVIEW_REQUIRED`; leakage `NOT YET TESTED`; technical status `PARTIALLY VERIFIED`. Blockers: component rights reconciliation, privacy treatment, label mapping, duplicate/conflict audit, and intended scope.
- **Mendeley:** provenance, license/commercial use, privacy, label definitions/mapping, real/synthetic status, and leakage remain `REVIEW_REQUIRED` or `UNKNOWN`. Blockers: direct authoritative source verification and all source-specific evidence gates.
- **SpamAssassin:** provenance `PARTIALLY VERIFIED`; license/commercial use `UNKNOWN / LEGAL REVIEW`; privacy `PRIVACY_REVIEW_REQUIRED`; labels/mapping `REVIEW_REQUIRED`; leakage `NOT YET TESTED`; technical status `PARTIALLY VERIFIED`. Blockers: message-level rights, privacy, exact governed counts, and leakage audit.
- **Enron:** provenance `PARTIALLY VERIFIED`; license/commercial use `UNKNOWN / LEGAL REVIEW`; privacy `UNSUITABLE/UNCLEAR`; labels/mapping `BLOCKED` because no TRUSTGUARD scam labels exist; leakage `NOT YET TESTED`; technical status `BLOCKED` for the first baseline. Blockers: rights, privacy, governed annotation, identity/header handling, and leakage audit.

No source is `READY_FOR_IMPORT`. The existing readiness gate remains unchanged in substance: owner approval must be accompanied by approved source state, sufficiently documented provenance and usage permission, reviewed original labels/mappings, sanitized and validated examples, zero duplicate/conflict failures, and all other existing readiness conditions. The new governance fields `owner_decision` and `governance_readiness` make the separation explicit; owner approval alone cannot make a source importable.

**Exact next gate:** `SOURCE-SPECIFIC CONTROLLED IMPORT → SANITIZATION → LABEL MAPPING → DUPLICATE/LEAKAGE VALIDATION → DATASET READINESS REPORT → VERSION FREEZE`. Do not begin it until a source is separately `READY_FOR_IMPORT`.

### v0.4.8 — UCI Source-Specific Resolution & Import Authorization (2026-09-18)

- **Candidate:** UCI SMS Spam Collection; owner decision `OWNER_APPROVED`.
- **Authoritative source:** UCI Machine Learning Repository dataset 228, DOI `10.24432/C5CC84`, https://archive.ics.uci.edu/dataset/228/sms+spam+collection. UCI metadata identifies 5,574 instances, the `SMSSpamCollection` text file and readme, creators Tiago Almeida, José María Gómez Hidalgo, and Alessandro Yamakami, and the SMS spam-collection task. UCI lists CC BY 4.0 and requests citation of Almeida, Hidalgo, and Yamakami (2011). Access/review date: 2026-09-18.
- **Component provenance:** UCI documents contributions from Grumbletext spam, NUS SMS Corpus ham, Caroline Tagg thesis ham, and SMS Spam Corpus v.0.1 Big. Component-level rights, commercial reuse, redistribution, and whether the UCI-level CC BY statement resolves every upstream component are not established by the reviewed record. Component rights are therefore `REVIEW_REQUIRED`.
- **License/commercial use:** Dataset-level license is documented by UCI as CC BY 4.0, with attribution required. Commercial model-development, redistribution, derivative-dataset, and trained-model deployment permissions remain `PARTIALLY_CLEAR` because upstream component rights were not independently reconciled. This is not a legal conclusion; legal/owner review remains required.
- **Privacy/sanitization:** `REVIEW_REQUIRED`. SMS text may contain phone numbers, email addresses, names, URLs, account/financial references, and personal communications. The existing deterministic `sanitization-v0.1` path can redact documented email, phone, account, tracking, and secret patterns, but source-specific validation is still required; no privacy guarantee is inferred.
- **Original labels and mapping:** UCI labels are `ham` and `spam`, source-provided public-dataset labels. `ham` → `BENIGN` remains `UNCERTAIN`; `spam` → `OTHER_SUSPICIOUS` is only `APPROXIMATE` and is not equivalent to scam, phishing, credential theft, financial scam, recruitment scam, delivery scam, or impersonation. No direct TRUSTGUARD mapping is approved. The dataset can potentially support a spam-vs-ham experiment, not ground truth for the complete TRUSTGUARD taxonomy.
- **Integrity/leakage:** The existing deterministic duplicate key and split logic provide a validation strategy without logging raw text, but exact/normalized duplicates, conflicting labels, repeated templates, component overlap, and cross-split contamination have not been run because no data was imported. Leakage status remains `NOT YET TESTED`.
- **Technical status:** Text and labels are suitable for a future offline TF-IDF + Logistic Regression experiment only after controlled import, sanitization, explicit mapping policy, duplicate/conflict validation, and leakage review. No ML dependency or model work was performed.
- **Governance decision:** `GOVERNANCE_READINESS = BLOCKED`. Mandatory blockers are component-rights reconciliation, intended commercial-use/legal review, privacy/sanitization review, label-mapping approval, and post-import duplicate/leakage validation. Owner approval does not override these blockers.
- **Import status:** Not authorized; no dataset downloaded, imported, or stored. No dataset version was created because import authorization was not reached.

**v0.4.8 result:** UCI source identity is verified, but component rights and downstream governance conditions are not fully resolved. `Import authorized: NO`. Exact next gate: **SOURCE-SPECIFIC CONTROLLED IMPORT only after UCI governance readiness is explicitly changed from `BLOCKED` to `READY_FOR_IMPORT` by resolving the listed blockers.**

### v0.4.9 — UCI Governance Blocker Resolution (2026-09-18)

- **Candidate:** UCI SMS Spam Collection.
- **Owner Decision:** `OWNER_APPROVED`.
- **Previous Governance Status:** `BLOCKED`.
- **Source identity:** `PASS`. The UCI dataset 228 record and DOI `10.24432/C5CC84` remain the authoritative identity; no download or mirror was used.
- **Component rights:** `PARTIAL` / `BLOCKED`. The UCI record documents Grumbletext spam, NUS SMS Corpus ham, Caroline Tagg thesis ham, and SMS Spam Corpus v.0.1 Big as contributors. The reviewed UCI record states CC BY 4.0 for the dataset record, but does not independently establish upstream rights, redistribution rights, or commercial-use permission for every component. No permission is inferred from silence.
- **Commercial use:** `UNCLEAR` / `BLOCKED`. Dataset-level CC BY 4.0 is documented with attribution, but commercial model-development, derivative/redistributed dataset use, and trained-model deployment remain subject to unresolved component-rights reconciliation and legal/owner review. This is an evidence classification, not legal advice.
- **Privacy governance:** `BLOCKED`. SMS content may contain phone numbers, email addresses, names, URLs/tracking identifiers, account or financial references, and personal communications. The existing policy removes raw messages and tracking parameters from governed output, but source-specific privacy approval is not established without examining controlled contents.
- **Sanitization:** `READY` as a technical path only. Existing `sanitization-v0.1` deterministically normalizes whitespace, removes tracking query parameters/fragments, redacts emails, phones, account numbers, and recognized secrets, and caps output length. Technical sanitization capability does not itself resolve rights or privacy approval.
- **Original labels:** `ham` and `spam`, preserved as source labels. They are public-dataset labels and do not establish TRUSTGUARD scam ground truth.
- **TRUSTGUARD mapping:** `REVIEW_REQUIRED`. `ham` may be considered for `BENIGN` only under an explicit experiment policy; `spam` may be represented as `OTHER_SUSPICIOUS` with approximate confidence for a narrowly defined spam/ham benchmark, but `UCI spam is not automatically equivalent to a TRUSTGUARD scam category`. It must not be silently mapped to phishing, credential theft, financial scam, recruitment scam, delivery scam, or impersonation.
- **Permitted experimental scope:** If later approved, a binary SMS spam-vs-ham development benchmark only, with source labels retained and scope isolated from production intelligence.
- **Excluded claims:** No phishing, credential-theft, financial-scam, recruitment-scam, delivery-scam, impersonation, or complete TRUSTGUARD scam-taxonomy ground truth is established. A spam/ham experiment must not be represented as the complete TRUSTGUARD classifier.
- **Governance readiness:** `BLOCKED` (`GOVERNANCE_READINESS_2_2`). Owner approval does not override unresolved evidence.
- **Remaining blockers:** upstream component-rights and commercial-use reconciliation; privacy governance based on controlled-content review; explicit mapping approval; and post-import duplicate/conflict/leakage validation. The latter is intentionally a v0.5.0 gate and has not been marked complete.
- **Import status:** Not authorized. Dataset not downloaded, imported, or stored; no dataset version created; no ML dependencies added; no model trained.
- **Next gate:** `v0.5.0 — CONTROLLED UCI IMPORT, SANITIZATION & EMPIRICAL VALIDATION`, only after governance readiness is explicitly changed to `READY_FOR_IMPORT`. No import occurred in v0.4.9.

### v0.4.10 — UCI Final Governance Resolution (2026-09-18)

- **Candidate / owner decision:** UCI SMS Spam Collection / `OWNER_APPROVED`.
- **Authoritative source:** UCI dataset 228, DOI `10.24432/C5CC84`; identity, creators, 5,574-instance count, text-file format, `ham`/`spam` labels, CC BY 4.0 dataset-record statement, and citation requirement remain verified. No dataset download or mirror review was used.
- **Component-rights evidence matrix:**
  - **Grumbletext spam:** UCI identifies this as a contributing source, but the reviewed UCI record does not establish the original publisher's rights, redistribution permission, or commercial-use permission for the contributed messages. UCI relationship: incorporated source. **Status: BLOCKED; confidence: insufficient.**
  - **NUS SMS Corpus ham:** UCI identifies this as a contributing source and documents contributor/public-availability context, but the reviewed record does not establish a license or commercial redistribution permission for the underlying messages. UCI relationship: incorporated source. **Status: BLOCKED; confidence: insufficient.**
  - **Caroline Tagg thesis ham:** UCI identifies this as a contributing source; the reviewed record does not establish rights held by the creator, permission for message redistribution, or commercial-use permission. UCI relationship: incorporated source. **Status: BLOCKED; confidence: insufficient.**
  - **SMS Spam Corpus v.0.1 Big:** UCI identifies this as a contributing source; the reviewed record does not establish original rights, redistribution permission, or commercial-use permission for the underlying content. UCI relationship: incorporated source. **Status: BLOCKED; confidence: insufficient.**
  - **Separation of rights:** UCI's dataset-record CC BY 4.0 statement is recorded separately from rights to underlying source material and from permission for TRUSTGUARD commercial model development. No permission is inferred from silence.
- **Rights / redistribution / commercial use:** `BLOCKED`. Dataset-level license evidence is present, but component-level rights and redistribution/commercial-use evidence are not sufficient for this intended use. Required resolution is authoritative source-by-source permission or a documented rights determination from the owner/legal reviewer; this is not a legal conclusion.
- **Privacy governance:** `PRIVACY_BLOCKED`. Potential categories include phone numbers, email addresses, names, URLs/tracking identifiers, account or financial references, and personal communications. The source contents have not been inspected because download is prohibited in this gate; residual identification risk and restricted raw handling therefore remain unresolved.
- **Sanitization:** `PASS` as a technical capability only. Existing `sanitization-v0.1` provides deterministic normalization, tracking-parameter removal, redaction of documented identifiers/secrets, and output limits. Technical capability is not privacy approval and does not authorize raw-data handling.
- **Original labels:** `UCI_HAM` and `UCI_SPAM`, preserved as source labels. Their meanings are source-level ham/spam categories, not TRUSTGUARD scam ground truth.
- **Mapping / scope:** `MAPPING_APPROVED` and `SCOPE_APPROVED` only for a separately isolated binary SMS spam-vs-ham benchmark with original labels preserved. `UCI_SPAM` is not automatically `TRUSTGUARD_SCAM`, `PHISHING`, `CREDENTIAL_THEFT`, `FINANCIAL_SCAM`, `RECRUITMENT_SCAM`, `DELIVERY_SCAM`, or `IMPERSONATION`. This benchmark does not establish ground truth for the TRUSTGUARD scam taxonomy.
- **Pre-import readiness matrix:**

| Requirement | Status |
|---|---|
| Source identity | PASS |
| Provenance | PASS at UCI-record level; component detail limited |
| Component rights | BLOCKED |
| Redistribution | BLOCKED |
| Commercial use | BLOCKED |
| Privacy governance | BLOCKED |
| Sanitization path | PASS technically |
| Original labels | PASS |
| Mapping approval | PASS for narrow benchmark only |
| Experimental scope | PASS for binary spam-vs-ham benchmark only |

- **Empirical validation:** `DEFERRED_TO_V0.5.0` — duplicate validation, conflicting-label validation, leakage validation, controlled sanitization, schema validation, and deterministic split require controlled dataset contents and are not claimed complete.
- **Governance readiness:** `BLOCKED`. `GOVERNANCE_READINESS_3` is not assigned because mandatory rights, redistribution, commercial-use, and privacy requirements remain unresolved.
- **Remaining blockers:** authoritative source-by-source rights/redistribution/commercial-use resolution; privacy governance decision after controlled-content review; and the intentionally deferred v0.5.0 empirical validations.
- **Import status:** not authorized; dataset downloaded `NO`, imported `NO`, raw samples stored `NO`, private History used `NO`, ML dependencies added `NO`, model trained `NO`, production behavior changed `NO`.
- **Next gate:** Resolve the documented source-by-source rights and privacy evidence blockers before any controlled import authorization. Do not start v0.5.0 while governance remains `BLOCKED`.

### v0.4.11 — Mendeley Source-Specific Governance Review (2026-09-18)

- **Source:** Mendeley SMS Phishing Dataset; existing registry candidate `mendeley-sms-phishing-2022`; owner decision `OWNER_APPROVED`.
- **Authoritative record:** https://data.mendeley.com/datasets/f45bkkt8n8/1. The record could not be reliably accessed during this review. Therefore exact title/version metadata, DOI, authors, publisher, publication/update dates, file types, access conditions, associated publication, citation requirements, and record-level license are `SOURCE_VERIFICATION = BLOCKED` rather than inferred from mirrors or search snippets.
- **Provenance:** `UNVERIFIED`. The reviewed evidence does not establish whether messages are real, synthetic, generated, or mixed; collection method; underlying source; transformations; author redistribution rights; or whether the publisher license covers the actual message content.
- **Dataset license:** `UNKNOWN / BLOCKED` until the authoritative Mendeley record is directly verified.
- **Underlying-content rights:** `BLOCKED`. Mendeley hosting or a record-level license cannot, without authoritative evidence, establish rights to redistribute the underlying messages.
- **Redistribution:** `BLOCKED`; no reliable authoritative evidence reviewed.
- **Commercial use:** `BLOCKED`. Research accessibility or public downloadability is not evidence of commercial model-development permission, derivative-data permission, or trained-model deployment permission.
- **Privacy governance:** `BLOCKED`. Existing discovery notes suggest possible URL, email, and phone attributes, but the authoritative record did not reliably establish whether content is anonymized, redacted, synthetic, consented, or subject to source restrictions. No raw content was downloaded or inspected.
- **Sanitization:** `READY` as a technical capability only through existing `sanitization-v0.1`; this does not constitute privacy approval or authorize import.
- **Original labels:** Existing candidate metadata reports `ham`, `spam`, and `smishing`, but the authoritative record and exact definitions were not reliably verified in this review. Label semantics, annotation methodology, annotator verification, agreement, and real/synthetic composition are `UNVERIFIED`.
- **TRUSTGUARD mapping:** `MAPPING_BLOCKED`. No label is automatically mapped to `PHISHING`, `CREDENTIAL_THEFT`, `FINANCIAL_SCAM`, `RECRUITMENT_SCAM`, `DELIVERY_SCAM`, or `IMPERSONATION`. A phishing/smishing label is not automatically ground truth for the complete TRUSTGUARD scam taxonomy.
- **Experimental scope:** `UNDEFINED` pending authoritative label and provenance evidence. A future narrow smishing/phishing benchmark may be considered only after the source label definition and rights/privacy gates pass; no broader claim is permitted.
- **Documented quality evidence:** `BLOCKED/UNKNOWN` for verified dataset size, class balance, collection methodology, annotation quality, duplicate handling, train/test separation, temporal/language/domain coverage, synthetic/real composition, bias, and benchmark leakage. These are deferred to controlled import only after authorization, not treated as passed.
- **Governance readiness matrix:**

| Requirement | Status |
|---|---|
| Authoritative source | BLOCKED — SOURCE_VERIFICATION |
| Provenance | UNVERIFIED |
| Dataset license | BLOCKED |
| Underlying-content rights | BLOCKED |
| Redistribution | BLOCKED |
| Commercial use | BLOCKED |
| Privacy governance | BLOCKED |
| Technical sanitization | PASS technically only |
| Label semantics | UNVERIFIED |
| TRUSTGUARD mapping | BLOCKED |
| Intended experimental scope | UNDEFINED |
| Documented quality evidence | UNKNOWN/BLOCKED |

- **Governance readiness:** `BLOCKED`; no readiness value is assigned because mandatory source, rights, privacy, label, mapping, and scope evidence is incomplete.
- **Empirical validation:** `DEFERRED_TO_CONTROLLED_IMPORT` — exact/normalized duplicates, conflicts, leakage, actual sanitization, schema validation, and deterministic split validation require an authorized controlled import and are not claimed complete.
- **Remaining blockers:** reliable access to and verification of the authoritative Mendeley record; exact license and citation terms; underlying-message provenance and rights; redistribution/commercial-use evidence; privacy/anonymization evidence; exact label definitions and annotation method; approved narrow TRUSTGUARD mapping and scope.
- **Import status:** `DATASET_DOWNLOADED = NO`; `DATASET_IMPORTED = NO`; `MODEL_TRAINED = NO`; `ML_DEPENDENCIES = NO`; no raw samples stored; private History unused; production behavior unchanged.
- **Next gate:** Resolve authoritative Mendeley source verification and source-specific rights, privacy, label, and mapping evidence. Do not perform controlled import until governance readiness is explicitly cleared.

### v0.4.12 — Apache SpamAssassin Corpus Governance Review (2026-09-18)

- **Authoritative source:** Apache SpamAssassin Public Corpus index and readme: https://spamassassin.apache.org/old/publiccorpus/ and https://spamassassin.apache.org/old/publiccorpus/readme.html. Access/review date: 2026-09-18. The archive lists dated bzip2 releases and `readme.html`; the readme identifies the public mail corpus and its intended spam-filter testing use.
- **Corpus identity:** The authoritative readme documents `spam` (500), `easy_ham` (2,500), `hard_ham` (250), `easy_ham_2` (1,400), and `spam_2` (1,397), totaling 6,047 messages with approximately 31% spam. These counts are documentation-level only; no archive was downloaded.
- **Provenance:** `PARTIALLY_VERIFIED`. Apache's readme says messages were posted to public fora, sent to the curator with knowledge they might be made public, sent by the curator, or originated as newsletters from public news websites. It identifies real-world email, full headers, address obfuscation, hostname replacement in some cases, dated corpus assembly, and documented cleanup/revision events. It does not establish donor-level rights or privacy clearance for every message.
- **Software versus messages:** Apache SpamAssassin software is an ASF open-source project, but the corpus readme separately states that copyright for message text remains with the original senders. The Apache software license is therefore not treated as a license for corpus message contents.
- **Message-level rights:** `BLOCKED`. The readme describes public-origin and donor-context evidence but does not grant a blanket license for every message or establish that all senders authorized commercial model development and redistribution. **Redistribution:** `BLOCKED`; the archive being publicly accessible is not sufficient evidence of unrestricted redistribution. **Commercial use:** `BLOCKED`; no authoritative corpus-level permission for commercial model development or deployment was established. **Derived computational use:** `UNCLEAR`; the documentation describes testing spam filters and invites papers, but does not clearly resolve commercial training/deployment rights.
- **Privacy governance:** `BLOCKED`. Full headers are reproduced in the documented corpus; possible information includes names, addresses, mailing-list identities, message IDs, URLs, signatures, personal correspondence, and organizational information. The readme documents some address obfuscation and hostname replacement, but not comprehensive anonymization, consent, or residual-risk clearance. It also contains a warning not to use the mails for testing a live system because correspondents received bounce messages. No raw content was downloaded or inspected.
- **Sanitization:** `READY` technically only. Existing `sanitization-v0.1` can normalize text, redact documented email/phone/account/secret patterns, strip tracking parameters, and cap output; it does not guarantee safe removal of names, headers, organizations, or contextual identity. Technical capability is not privacy or rights approval.
- **Original labels:** `easy_ham`, `hard_ham`, `easy_ham_2`, `spam`, and `spam_2`. The readme defines ham as non-spam, with `easy_ham` typically lacking spammish signatures, `hard_ham` closer to spam in HTML/phrasing, and the spam groups as spam messages from non-spam-trap sources. Labels are corpus/source categories; the reviewed documentation does not establish a TRUSTGUARD scam annotation process or multi-annotator human verification.
- **TRUSTGUARD mapping:** `MAPPING_APPROVED` only for a narrow email spam-vs-ham benchmark, preserving original labels and treating `easy_ham`/`hard_ham` as distinct source labels until an explicit benchmark policy is adopted. `spam` is not automatically scam or phishing and is not evidence for credential theft, financial scam, recruitment scam, delivery scam, or impersonation. SpamAssassin spam/ham labels are not automatically ground truth for the TRUSTGUARD scam taxonomy.
- **Experimental scope:** `SCOPE_APPROVED` only for an isolated historical email spam-vs-ham research benchmark. The corpus does not establish modern SMS/web scam coverage or the complete TRUSTGUARD taxonomy; its dated email domain creates substantial domain shift.
- **Documented quality/domain evidence:** The archive documents 2002–2005-era dated collections, source categories, counts, MD5-based filenames, revisions removing duplicates and malicious JavaScript, and an identified misclassified message correction. It does not establish modern relevance, complete collection methodology, donor consent, or leak-free experimental partitions. No current scam-category coverage is claimed.
- **Governance readiness matrix:**

| Requirement | Status |
|---|---|
| Authoritative corpus identity | PASS |
| Provenance | PARTIALLY_VERIFIED |
| Message-level rights | BLOCKED |
| Redistribution | BLOCKED |
| Commercial use | BLOCKED |
| Privacy governance | BLOCKED |
| Technical sanitization | PASS technically only |
| Original labels | PASS |
| Label semantics | PARTIALLY_VERIFIED |
| TRUSTGUARD mapping | PASS for narrow benchmark only |
| Experimental scope | PASS for narrow benchmark only |
| Documented quality evidence | PARTIALLY_VERIFIED |

- **Governance readiness:** `BLOCKED`; no readiness value is assigned because message-level rights, redistribution, commercial use, and privacy requirements remain unresolved.
- **Empirical validation:** `DEFERRED_TO_CONTROLLED_IMPORT` — duplicate, conflict, leakage, raw-content sanitization, schema, and deterministic split checks were not performed.
- **Remaining blockers:** authoritative message-level rights/redistribution/commercial-use resolution; privacy governance and restricted handling decision; controlled-content sanitization review; and later empirical validation after authorization.
- **Import status:** `DATASET_DOWNLOADED = NO`; `DATASET_IMPORTED = NO`; `MODEL_TRAINED = NO`; `ML_DEPENDENCIES = NO`; raw samples not stored; private History unused; production behavior unchanged.
- **Next gate:** `SOURCE-SPECIFIC EVIDENCE RESOLUTION` for message rights, redistribution, commercial use, and privacy governance. Do not begin controlled import while readiness remains `BLOCKED`.

### v0.4.13 — CMU/CALO Enron Email Dataset Governance Review (2026-09-18)

- **Authoritative source:** CMU Enron Email Dataset page, https://www.cs.cmu.edu/~enron/, reviewed 2026-09-18. Hosting institution: Carnegie Mellon University; page identifies the CALO Project (Cognitive Assistant that Learns and Organizes), William W. Cohen, and a May 7, 2015 version. The page documents about 150 users, mostly senior Enron management, and about 0.5M messages. It identifies the corpus as real email originally made public by the Federal Energy Regulatory Commission during its investigation, later purchased by Leslie Kaelbling at MIT, and corrected by SRI contributors. The page says attachments are excluded, some messages were deleted after requests from affected employees, and invalid addresses were normalized. Citation/use conditions are not presented as a standard permissive commercial dataset license.
- **Provenance:** `PARTIALLY_VERIFIED`. Real-world corporate correspondence, FERC investigation origin, CALO preparation, correction work, redaction/deletion history, attachment removal, and address normalization are documented. The page also discloses integrity limitations and warns that the maintainer cannot answer many preparation questions. The corpus version is documented, but complete chain-of-custody and message-level provenance are not.
- **Message-level rights:** `UNCLEAR / BLOCKED`. The page explains public release and later distribution, but does not establish ownership or permission for every underlying message, sender, recipient, or quoted third-party content. Public release is not treated as blanket rights clearance. **Redistribution:** `UNCLEAR / BLOCKED`; no standard corpus-wide redistribution permission for actual messages was established. **Commercial use:** `BLOCKED`; no authoritative evidence supports commercial model development or deployment using the message contents. **Derived computational use:** `UNCLEAR`; research interest is documented, but commercial training/deployment permission is not.
- **Privacy governance:** `BLOCKED`. The source explicitly describes real email, mostly senior management, employee-requested deletions/redactions, address normalization, and privacy sensitivity; it asks users to be sensitive to people involved. Potential content includes names, email addresses, headers/message IDs, personal and corporate correspondence, organizational information, financial/business information, URLs, and account identifiers. No comprehensive anonymization or residual-risk clearance is established. No raw email was downloaded or inspected.
- **Sanitization:** `READY` technically only. Existing `sanitization-v0.1` can normalize text, redact documented email/phone/account/secret patterns, remove tracking parameters, and cap output. It does not guarantee removal of names, headers, organizational context, message IDs, or inferred identity. Technical capability does not resolve rights or privacy governance.
- **Labels:** No authoritative spam, phishing, scam, or TRUSTGUARD labels are documented on the CMU page. The corpus is organized into folders; folder organization is not treated as a supervised scam annotation.
- **Label semantics:** `ABSENT_FOR_TRUSTGUARD_GROUND_TRUTH`. The page describes research resources and separately mentions third-party topic/sentiment/speech-act annotations, but those are not the corpus's authoritative scam labels. No human-verified TRUSTGUARD scam annotation exists in the reviewed source.
- **TRUSTGUARD mapping:** `NO_DIRECT_TRUSTGUARD_LABEL_MAPPING`. Do not map Enron email automatically to `BENIGN`, `PHISHING`, `CREDENTIAL_THEFT`, `FINANCIAL_SCAM`, `RECRUITMENT_SCAM`, `DELIVERY_SCAM`, or `IMPERSONATION`. Lack of authoritative labels prevents supervised scam-training use.
- **Experimental scope:** No approved supervised TRUSTGUARD training scope. At most, after separate rights/privacy approval and a new annotation project, it could support controlled email-NLP or representation research; that would not establish scam ground truth and would require a separate governance decision.
- **Domain limitations:** Historical corporate email, mostly senior-management communications, with a 2015 release of older correspondence; not modern SMS, web, WhatsApp, job-offer, delivery, OTP, payment, or impersonation-scam coverage. Folder organization and historical context cannot establish modern scam relevance. The source page also records integrity concerns and preparation limitations.
- **Governance readiness matrix:**

| Requirement | Status |
|---|---|
| Authoritative source | PASS |
| Provenance | PARTIALLY_VERIFIED |
| Message-level rights | BLOCKED |
| Redistribution | BLOCKED |
| Commercial use | BLOCKED |
| Privacy governance | BLOCKED |
| Technical sanitization | PASS technically only |
| Label availability | BLOCKED for TRUSTGUARD ground truth |
| Label semantics | ABSENT_FOR_TRUSTGUARD_GROUND_TRUTH |
| TRUSTGUARD mapping | NO_DIRECT_TRUSTGUARD_LABEL_MAPPING |
| Experimental scope | BLOCKED for supervised scam training |
| Domain suitability evidence | PARTIALLY_VERIFIED, substantial domain shift |

- **Governance readiness:** `BLOCKED`; no readiness value is assigned because message-level rights, redistribution, commercial-use, privacy, and label requirements are unresolved or absent.
- **Empirical validation:** `DEFERRED_TO_CONTROLLED_IMPORT` — duplicate, conflict, leakage, raw-content sanitization, schema, and deterministic split checks were not performed.
- **Remaining blockers:** authoritative rights/redistribution/commercial-use resolution for message contents; privacy and restricted-handling decision; a separately approved annotation design if any supervised experiment is proposed; and later controlled empirical validation.
- **Import status:** `DATASET_DOWNLOADED = NO`; `DATASET_IMPORTED = NO`; `ML_DEPENDENCIES = NO`; `MODEL_TRAINED = NO`; raw samples not stored; private History unused; production behavior unchanged.
- **Next gate:** `SOURCE-SPECIFIC EVIDENCE RESOLUTION` for message rights, privacy governance, and any proposed annotation scope. Do not begin controlled import while readiness remains `BLOCKED`.

Labels are `BENIGN`, `PHISHING`, `CREDENTIAL_THEFT`, `FINANCIAL_SCAM`, `RECRUITMENT_SCAM`, `DELIVERY_SCAM`, `IMPERSONATION`, `OTHER_SUSPICIOUS`, or `UNKNOWN_UNCERTAIN`. This first target uses a single primary label plus an explicit uncertain state to keep evaluation reliable; multi-signal evidence is retained in sanitized text, not forced into mutually exclusive ground truth. Sources are `HUMAN_VERIFIED`, `PUBLIC_DATASET`, `SYNTHETIC`, `RULE_HEURISTIC`, or `UNVERIFIED`; rule output is weak supervision, never automatic ground truth.

Preprocessing is `sanitization-v0.1`; splits are deterministic 80/10/10 by sanitized duplicate key using a fixed seed, with duplicate detection before splitting. No real training data is created by this foundation. Public data requires recorded dataset name, license, source, version, and transformation before inclusion. Human review should preserve annotator disagreement and ambiguous examples.

Future baseline: TF-IDF + Logistic Regression, evaluated with precision, recall, F1, confusion matrix, false-positive/false-negative rates, calibration, and per-class metrics, especially BENIGN false positives.

## Known limitations

- Content analysis cannot establish sender identity, malware, domain reputation, IP spoofing, MITM, or campaign linkage.
- Legacy History entries may have reduced feature detail because older entries were reconstructed from masked previews.
- AI live execution remains configuration-blocked.

## Next engineering step

Select and approve an actual public or independently labeled dataset, record its source/license and label mapping, import it through the governed contract, then provision the isolated dependencies in `requirements-ml-experiment.txt` and establish the TF-IDF + Logistic Regression baseline without changing production risk scoring. Current final status: ML training blocked: no approved governed dataset supplied.

### v0.5.0 — Data Strategy Decision (2026-09-18)

#### Decision

**Current production strategy: PATH C — Rule-Based Product Until Governed Data Exists.**

The v0.4.x review established that all four candidates remain governance-blocked:

| Candidate | Owner decision | Governance readiness | Current use |
|---|---|---|---|
| UCI SMS Spam Collection | `OWNER_APPROVED` | `BLOCKED` | Not approved for TRUSTGUARD training |
| Mendeley SMS Phishing Dataset | `OWNER_APPROVED` | `BLOCKED` | Not approved for TRUSTGUARD training |
| Apache SpamAssassin Public Corpus | `OWNER_APPROVED` | `BLOCKED` | Not approved for TRUSTGUARD training |
| CMU/CALO Enron Email Dataset | `OWNER_APPROVED` | `BLOCKED` | Not approved for TRUSTGUARD training |

No dataset has been downloaded, imported, or used as training data. No private TRUSTGUARD History has been used as training data. No ML model has been trained and no ML dependencies have been introduced. The current production detector remains deterministic/rule-based with evidence extraction, explainable scoring, supported attack-chain interpretation, OCR, URL structural analysis, local History/pattern intelligence, recovery guidance, and optional AI explanation. The product does not claim trained-model scam detection.

#### Strategic paths

- **PATH A — Purpose-Built Governed Corpus (preferred future route):** A purpose-built or explicitly commissioned corpus must have documented provenance, explicit commercial/model-development rights, privacy approval, defined annotation methodology, TRUSTGUARD-compatible taxonomy, duplicate/conflict controls, leakage controls, train/validation/test separation, and reproducible dataset versioning. It is not approved until the existing governance gates pass.
- **PATH B — Explicitly Licensed Public Dataset:** A public dataset may be considered only after authoritative identity and license verification, underlying-content rights review, redistribution and commercial-use clearance, privacy approval, documented label semantics, explicit TRUSTGUARD mapping review, and controlled empirical validation. Public availability alone is never commercial or privacy clearance.
- **PATH C — Rule-Based Product Until Governed Data Exists:** Production continues without supervised ML training. Existing deterministic intelligence and optional AI explanation remain the product boundary.

This decision does not permanently reject Paths A or B. Path C is the current production strategy; Path A is preferred if TRUSTGUARD obtains a purpose-built governed corpus; Path B remains available when a public dataset satisfies the complete governance requirements.

#### Prohibited assumptions and approval boundaries

- Owner decision `APPROVE` is not governance readiness and is not production approval.
- Public downloadability is not permission for redistribution, commercial model development, deployment, or privacy clearance.
- Spam, phishing, maliciousness, fraud, and scam are not interchangeable labels.
- No reviewed candidate is currently an approved TRUSTGUARD training dataset.
- Private user History is not a substitute for a governed corpus.

#### Future ML boundary (not active)

```text
Governed Data Sources
        ↓
Provenance + Rights Review
        ↓
Privacy / Sanitization Review
        ↓
Label Mapping Review
        ↓
Controlled Import
        ↓
Duplicate / Conflict / Leakage Validation
        ↓
Dataset Readiness Gate
        ↓
Version Freeze
        ↓
Train / Validation / Test Split
        ↓
Model Training
        ↓
Offline Evaluation
        ↓
Security + Robustness Evaluation
        ↓
Model Approval
        ↓
Production Integration
```

**No model-training stage is currently active.** Future training requires a source to pass the existing governance contract before any controlled import, followed by empirical validation and a separate model-approval decision. The future evaluation contract may include precision, recall, F1, false-positive rate, false-negative rate, calibration where applicable, per-scam-category and input-type performance, robustness against obfuscated/adversarial content, and domain-shift evaluation. No values or benchmark results are claimed.

#### Governance requirements for any future dataset

A future source must separately establish: authoritative identity; provenance; applicable license; underlying-content rights; redistribution requirements; commercial model-development/use permission; privacy and restricted-handling approval; deterministic sanitization; original label definitions; explicit TRUSTGUARD mapping; intended scope; duplicate/conflict/leakage controls; reproducible splits; dataset versioning; and offline, security, robustness, and domain-shift evaluation. Only then may a model-approval gate consider production integration.

#### Production protection

This gate changes documentation only. Risk scoring, evidence extraction, URL analysis, OCR, AI explanation, History, Scam Intelligence, Pattern Recognition, recovery guidance, incident reports, and demo behavior are unchanged.

**Next gate:** Stop after this decision gate. No dataset acquisition, annotation, import, ML training, or model review begins automatically.

### v0.5.1 — Security Boundary & Trust Model (2026-09-18)

#### Supported capabilities

TRUSTGUARD currently analyzes submitted message text, OCR-extracted text, and URL structure. Supported behavior includes suspicious language/structure analysis; credential, financial, urgency, impersonation, recruitment, OTP, password, and payment-request indicators; explainable observed evidence; supported attack-chain interpretation; deterministic heuristic risk scoring; local historical pattern analysis; recovery guidance; and optional AI explanation. URL analysis is structural only. OCR output is extracted user input, not independently verified.

#### Explicit limitations

TRUSTGUARD does **not** detect IP spoofing, validate source IPs, capture packets, monitor real-time networks, detect ARP spoofing or MITM, execute or sandbox malware, provide domain reputation/WHOIS/DNS intelligence, validate certificates beyond ordinary browser/runtime behavior, correlate global threat intelligence or scam campaigns, or perform trained ML scam classification. An IP-address URL is a structural observation, not IP-spoofing detection.

#### Risk-score definition

The 0–100 score is a **heuristic risk assessment based on observed indicators**. It is not a probability of fraud, a probability that a person is a scammer, a guarantee of maliciousness, a certified cybersecurity verdict, or an ML confidence score. `UNCERTAIN` is used when the current rules find insufficient evidence; LOW is not a guarantee of safety.

#### Evidence provenance

Results separate **OBSERVED EVIDENCE** (facts extracted directly from submitted content, OCR text, or URL structure), **INTERPRETATION** (what those observations may indicate), and **RECOMMENDATION** (what the user should do). Rule-based evidence remains authoritative for current scoring. Interpretations must not be presented as directly observed facts.

#### AI trust boundary

Rule-based analysis is the primary evidence layer. AI explanation is optional and secondary; it cannot override deterministic evidence or establish ground truth. Submitted content is untrusted input and is not treated as instructions. Malformed, failed, unavailable, or timed-out AI output remains explicitly `AI UNAVAILABLE — RULE-BASED ANALYSIS SHOWN`; it is never represented as successful analysis. AI explanations must not invent evidence absent from the analysis context.

#### User trust model

- **Transparency:** show why the result was produced.
- **Evidence:** show concrete indicators, not only a score.
- **Uncertainty:** use `UNCERTAIN` when evidence is insufficient.
- **Scope:** state what TRUSTGUARD actually checks.
- **Verification:** use trusted official channels found independently.
- **Recovery:** provide actionable steps after suspicious interaction.
- **No false authority:** never claim a result is guaranteed safe or fraudulent.

#### IP-spoofing boundary

**Can TRUSTGUARD detect IP spoofing? No.** IP spoofing falsifies packet source addresses and requires network-level telemetry and validation. The current prototype analyzes submitted content, URLs, extracted text, and related evidence; it does not inspect packet-level network traffic. URL analysis must never be described as IP-spoofing detection.

#### Security architecture boundary

```text
USER INPUT
   ↓
INPUT EXTRACTION (Text / OCR / URL)
   ↓
EVIDENCE EXTRACTION
   ↓
DETERMINISTIC RISK ENGINE
   ↓
RISK + EVIDENCE + UNCERTAINTY
   ↓
RECOMMENDATIONS / RECOVERY
   ↓
OPTIONAL AI EXPLANATION
```

The following is future and not implemented:

```text
NETWORK TELEMETRY
   ↓
PACKET / FLOW ANALYSIS
   ↓
SOURCE VALIDATION
   ↓
NETWORK SECURITY DETECTION
```

#### Claim audit

Existing claims were classified as supported when they described implemented content, OCR, URL-structural, local-history, pattern, recovery, or optional explanation behavior; qualified where they described heuristic scoring, partial AI availability, local-only intelligence, or supported attack-chain interpretation; and corrected where wording could imply probability, certainty, global intelligence, malware detection, domain reputation, or network-security detection. The UI now describes indicator weight rather than evidence confidence, avoiding the implication that point values are calibrated confidence.

#### Validation and production safety

Security-boundary tests cover evidence/interpretation separation, heuristic score semantics, unsupported network capability claims, AI-unavailable fallback, uncertain insufficient evidence, URL/IP-spoofing separation, recovery availability, and non-use of private History as training data. This gate changes the canonical contract, user-facing score wording, tests, and documentation only. Risk scoring logic, evidence extraction, URL analysis, OCR, AI provider, History, Scam Intelligence, Pattern Recognition, recovery guidance, incident reports, and demo behavior were not expanded or replaced.

No new datasets, ML dependencies, network telemetry, packet capture, malware analysis, reputation service, threat-intelligence API, or AI provider was added.

**Next gate:** Stop after v0.5.1. Do not automatically begin v0.5.2.

### Current Prototype Status — Post v0.5.1 Sync (2026-09-18)

#### Current production strategy

**PATH C — Rule-Based Product Until Governed Data Exists.** No reviewed dataset is approved for training, and no model-training stage is active.

#### Final capability matrix

| Implemented | Not implemented / unsupported |
|---|---|
| Content-level scam indicator analysis | IP spoofing detection |
| Deterministic heuristic risk scoring | Packet capture |
| Evidence extraction | Network intrusion detection |
| OCR | ARP spoofing detection |
| URL structural analysis | MITM detection |
| Supported attack-chain interpretation | Malware execution analysis |
| Local History | Sandbox analysis |
| Local pattern/scam intelligence | Domain reputation intelligence |
| Recovery guidance | WHOIS/DNS intelligence |
| Incident reports | Global threat intelligence |
| Optional AI explanation | Global campaign correlation |
| Explicit uncertainty handling | Trained ML scam classification |
| Synthetic demo examples | Real-time network monitoring |

The implemented list is limited to behavior present in the current prototype. URL structure is not IP-spoofing detection, and local intelligence is not global or real-time intelligence.

#### Current product boundary

TRUSTGUARD is a content-analysis prototype covering submitted text, OCR-extracted text, URL structure, deterministic evidence/risk interpretation, local signals, recommendations, recovery guidance, incident reports, synthetic demonstrations, and optional secondary AI explanation. It is not production-grade network security infrastructure.

#### Data and ML status

- **Data:** No approved training dataset; no candidate corpus has been downloaded or imported.
- **ML:** No trained model and no ML dependencies. Private user History is not training data, and no real user content is stored as an ML dataset.
- **Governance:** Future datasets must pass the established provenance, rights, privacy, sanitization, labels, mapping, controlled-import, empirical-validation, versioning, and model-approval gates. Dataset governance remains separate from product detection.
- **Privacy:** No raw private History or raw candidate-corpus content entered dataset infrastructure. Synthetic demo data remains explicitly identified as demonstration data. No dataset receives `READY_FOR_IMPORT` without the governance contract passing.

#### AI status

AI explanation is an optional, secondary layer. Deterministic evidence remains primary; AI cannot override it, establish ground truth, invent evidence, or turn untrusted submitted content into instructions. Failed, malformed, unavailable, or fallback output remains explicitly AI unavailable rather than being presented as successful analysis. No provider or architecture change was made.

#### Trust status

Users should rely on transparent observed evidence, explicit uncertainty, heuristic—not probabilistic—scoring, independent verification through trusted official channels, and recovery guidance. TRUSTGUARD is a decision-support prototype and not a substitute for independent verification or professional cybersecurity infrastructure.

#### Final validation and Git snapshot

The complete relevant suites passed: dataset foundation (6/6), dataset ingestion/governance (11/11), security foundation (7/7), risk engine (3/3), Scam Intelligence, Pattern Recognition, and AI contract tests. `git diff --check` passed and the production build passed with Next.js 16.3.3. TypeScript remains governed by the existing build configuration, which skips type validation; no new TypeScript errors were introduced. Existing `MODULE_TYPELESS_PACKAGE_JSON` warnings are non-failing and pre-existing.

The final consistency pass found no dataset files, model files, secrets, generated artifacts, dependency changes, environment/configuration changes, or unrelated production source changes. This sync updates the canonical status documentation only. Working tree status and final commit are recorded in the completion report.

#### Readiness and next decision

This prototype remains intentionally bounded and is not a substitute for independent verification or professional cybersecurity infrastructure. Further development requires a deliberate new product/engineering gate. Stop after this final four-task-cycle gate; do not automatically acquire data, train ML, add network detection, add threat intelligence, add another AI provider, or begin v0.5.2.

### v0.6.0 — User Decision Flow Hardening

- **Canonical user journey:** Suspicious content → Pause → Analyze → Risk result → Why? → What should I do? → How do I verify? → Did I already act? → Recovery if necessary.
- **Decision card:** The primary result now foregrounds LOW, MODERATE, HIGH, or UNCERTAIN state, the numeric score, and the explicit “Heuristic risk score — not a probability” qualification. The result is not presented as a guaranteed classification.
- **Evidence hierarchy:** The first four actual extracted indicators are shown first with separate Observed evidence and Interpretation text. Detailed analysis remains available below the primary decision.
- **Immediate actions:** Actions are derived from the existing analysis output and limited to the most relevant recommendations for the current result.
- **Verification boundary:** Independent verification guidance is visible in the primary flow and explicitly states that TRUSTGUARD is not the final authority. Supplied links and contact details are not treated as trusted verification.
- **Uncertainty:** Insufficient evidence remains UNCERTAIN and receives cautious verification and information-sharing guidance rather than a false low-risk result.
- **Recovery integration:** Existing incident categories are connected directly through the “Did I already act?” disclosure; selected states reveal the existing recovery guidance without claiming guaranteed recovery.
- **AI placement:** Rule-based analysis is labeled first. AI remains optional and secondary, with `AI UNAVAILABLE — RULE-BASED ANALYSIS SHOWN` preserved when unavailable.
- **Mobile verification:** The decision flow was browser-checked at 393 × 676 in dark mode; no horizontal overflow was observed and the primary result, evidence, actions, verification, and recovery disclosure remain responsive.
- **Test results:** Existing foundation, governance, security, risk-engine, Scam Intelligence, Pattern Recognition, and AI contract suites remained passing. New decision-flow tests cover high-risk actions/evidence, uncertainty, structural URL boundaries, and rule-based-first behavior. `git diff --check` and the production build passed. Next.js continues to skip TypeScript validation under the existing configuration; no new TypeScript errors were introduced.
- **Production impact:** This is a decision-flow UX hardening change only. Existing OCR, URL structural analysis, History, local Scam Intelligence, Pattern Recognition, recovery guidance, incident reports, demos, and optional AI behavior remain unchanged. No ML, network-security capability, threat intelligence, provider, or detection boundary was added.

**Exact next gate:** STOP after v0.6.0. Do not automatically begin v0.6.1.

### v0.6.1 — Demo Experience & Scenario System

- **Demo architecture:** Added a single typed scenario registry in `lib/demo-scenarios.ts`, consumed by the existing checker and existing deterministic analysis engine. No duplicate risk logic was introduced.
- **Available synthetic scenarios:** Fake Job Offer, Phishing URL, Credential / OTP Scam, Screenshot Scam, Uncertain Message, Benign Message, and Recovery Scenario.
- **Scenario isolation:** Every registry item is explicitly synthetic and visibly marked `DEMO EXAMPLE`. Selecting or analyzing a demo does not write History, local Scam Intelligence, or training data. Demo reset clears only the current demo/result state and does not delete unrelated History or alter configuration.
- **Recommended sequence:** Fake Job Offer → analyze → HIGH RISK → show actual evidence/actions/verification → select a recovery state; then briefly show Phishing URL, Screenshot Scam, and Uncertain Message. The core deterministic flow does not depend on AI or external services.
- **Judge boundary:** The UI preserves that TRUSTGUARD uses deterministic, explainable risk analysis for submitted content and URLs with optional AI explanation; it does not perform network-level monitoring or trained ML classification.
- **AI independence:** AI remains optional. If unavailable, the existing `AI UNAVAILABLE — RULE-BASED ANALYSIS SHOWN` state remains useful and truthful.
- **Browser verification:** Scenario selector and reset were checked at 393 × 676 dark mode, with desktop verification at 1280 × 800. Demo labels, responsive controls, analysis result, and reset behavior were verified without horizontal overflow.
- **Validation:** Existing 46 regression tests plus new demo scenario tests passed; dataset foundation, ingestion/governance, security foundation, risk engine, Scam Intelligence, Pattern Recognition, and AI contract suites remain passing. `git diff --check` and production build passed. TypeScript remains skipped by the existing Next.js configuration; no new TypeScript errors were introduced.
- **Limitations:** Screenshot Scenario requires a user-selected synthetic image because no image asset is silently treated as OCR evidence. URL scenarios provide structural analysis only. Demo scenarios are not accuracy benchmarks, real incidents, threat intelligence, or external verification.

**Exact next gate:** STOP after v0.6.1. Do not automatically begin v0.6.2.

### v0.6.2 — Prototype Proof & Judge Defense System

- **Canonical capability matrix:** `lib/capability-matrix.ts` is the judge-facing source of truth for supported, partially supported, not supported, and future-extension capabilities. It records category, explanation, evidence source, and future extension without implying unavailable detection.
- **Judge-defense knowledge base:** `lib/judge-questions.ts` provides typed answers across trust, risk, detection, network security, AI, datasets, error rates, verification, competition, business direction, privacy, and future architecture. Each answer includes a verbal short answer, technical explanation, current capability, limitation, verification/proof guidance, and clearly marked future extension.
- **Trust model:** The system explains evidence, uncertainty, scope, independent verification, recovery, and no false authority. TRUSTGUARD does not ask users to blindly trust its result.
- **Risk semantics:** A 0–100 result remains a deterministic heuristic assessment—not probability, proof, guarantee, or ML confidence. False positives and false negatives are possible and not represented as measured accuracy.
- **Security boundary:** Content, OCR, URL structure, local History/patterns, recovery, verification, and optional secondary AI are represented as current or partial capabilities. IP spoofing, ARP spoofing, MITM, DNS spoofing, malware/ransomware runtime analysis, packet/network intrusion, global intelligence, trained ML, and calibrated fraud probabilities remain explicitly not supported.
- **AI boundary:** Deterministic analysis produces evidence and risk first. AI is optional explanation only, cannot override rules or establish ground truth, treats submitted content as untrusted input, and leaves a useful rule-based result when unavailable or malformed.
- **Dataset/ML boundary:** No governed training dataset is imported, no ML scam classifier is active, and private History is not training data. Future training requires provenance, rights, privacy, labels, sanitization, splits, calibration, and false-positive/negative evaluation.
- **Privacy boundary:** Current History is browser-local product state used for local summaries/patterns; demos are isolated from History and local intelligence. This is not a claim of a complete production privacy program; retention, consent, deletion, audit, and tenant controls remain future production architecture.
- **Future architecture:** A future Content Layer, Network Layer, and Intelligence Layer may converge on evidence/risk and decision support, but network telemetry, governed ML, threat intelligence, browser protection, messaging integrations, mobile apps, and institutional operations are not implemented.
- **Validation:** Added judge-defense regression coverage and preserved the existing 52-test baseline. The complete relevant suites, new judge-defense tests, `git diff --check`, production build, and browser checks must pass before this gate is released. TypeScript remains governed by the existing Next.js configuration.
- **Known limitations:** The knowledge base documents boundaries; it does not add detection, external verification, measured accuracy, customers, revenue, adoption, network telemetry, ML, or threat intelligence. Judge answers remain explanatory product documentation, not independent security certification.

**Exact next gate:** STOP after v0.6.2. Do not automatically begin v0.6.3, business-model implementation, ML, threat intelligence, network detection, browser extension, mobile app, or production deployment.

### v0.6.3 — Prototype Evaluation & Evidence

- **Removed from normal product UX:** the v0.6.1 demo scenario registry, selector presentation, reset behavior, synthetic buttons, and demo-specific History guards. The deleted registry had no legitimate runtime purpose after this change. The normal flow starts with genuine empty/uncertain state and requires user input.
- **Retained for judges:** the v0.6.2 Judge Questions and Capability Boundary layer remains a lightweight, separate information surface. It does not feed the risk engine or alter analysis.
- **Controlled evaluation:** `lib/evaluation-framework.ts` defines synthetic, controlled cases with test input, expected indicators/actions/risk, actual output, pass/fail result, and evidence. The report includes version, date, population, category counts, failures, deterministic inconsistencies, methodology, and limitations.
- **Evaluation categories:** fake jobs, phishing, credential/OTP, financial requests, benign content, uncertain content, controlled obfuscation, URL structure, recovery actions, and repeated deterministic consistency.
- **Metrics actually measured:** controlled-case pass/fail, expected-vs-observed indicator coverage, expected-vs-observed recommendation coverage, uncertainty behavior, URL structural observations, and repeated-run consistency. These are prototype observations, not accuracy, production detection rates, calibrated probabilities, or real-world performance.
- **Data boundary:** evaluation fixtures are synthetic and separate from private History. No training pipeline, ML model, external service, threat intelligence, network telemetry, malware analysis, or unsupported security capability was added.
- **Known limitations:** OCR screenshot extraction is a runtime interaction and is not represented as a perfect automated benchmark here; controlled cases are small; failures require interpretation; URL analysis remains structural; no production accuracy claim is made; unsupported IP spoofing, ARP spoofing, MITM, DNS spoofing, network intrusion, malware, reputation, and global intelligence remain outside scope.
- **Validation target:** run existing regressions, Judge Defense tests, evaluation tests, security/risk/AI tests, production build, `git diff --check`, and mobile/desktop browser verification before release.

**Exact next gate:** STOP after v0.6.3. Do not automatically begin ML, network detection, threat intelligence, browser extension, mobile application, production deployment, or business implementation.

### v0.7.0 — Productization + Business + Pilot Model

- **Product definition:** TRUSTGUARD is a scam-risk and digital-fraud decision-support system. Its bounded promise is PAUSE → ANALYZE → UNDERSTAND EVIDENCE → ASSESS RISK → TAKE A SAFER ACTION → VERIFY INDEPENDENTLY → RECOVER IF ALREADY AFFECTED. It is not universal fraud detection, antivirus, network intrusion detection, guaranteed scam detection, or an authoritative fraud verdict system.
- **Canonical product model:** `lib/product-model.ts` defines the product category, bounded promise, customer segments, business models, lightweight Business Model Canvas, packaging, pilot design, metric definitions, privacy readiness checklist, positioning, potential defensibility, staged go-to-market hypothesis, and a business-truth contract.
- **Customer segments:** Individuals are a TARGET USER HYPOTHESIS. Educational institutions, organizations, and platform/API customers are FUTURE MODEL hypotheses. No customers, users, partnerships, deployments, adoption, revenue, market share, ROI, or testimonials are claimed.
- **Value proposition:** The intervention inserts a decision-support step before users act on urgency, authority cues, payment requests, credential requests, or convincing presentation. Expected outcomes require a pilot; no population-level fraud reduction is claimed.
- **Business models:** B2C, institutional/B2B, and API models are labeled HYPOTHESIS or FUTURE MODEL. No prices or payment infrastructure are implemented.
- **Packaging:** Current Prototype lists only implemented capabilities. Pilot Version lists PILOT REQUIREMENTS such as privacy controls, authentication, monitoring, consent/data policy, reliability measurement, security review, and support. Production Version is FUTURE and includes only potential API, governance, intelligence, verification, network, and administration extensions.
- **Pilot design:** A hypothetical controlled study compares users without and with assistance on synthetic fake-job, phishing, OTP, credential, financial, benign, and ambiguous tasks. Guardrails prohibit unnecessary data, unauthorized training use, guaranteed-truth presentation, silent ML training, and population claims from a small pilot.
- **Measurement plan:** `pilotMetrics` defines safer-action selection, verification completion, inappropriate action rate, explanation comprehension, and analysis completion with name, definition, numerator, denominator, population, data source, and limitations. These are MEASUREMENT PLAN items, not current results or accuracy.
- **Competitive positioning:** The model compares purpose and threat layer against search engines, general AI assistants, antivirus, email filters, and bank fraud systems. It does not assign winners or superiority. Evidence-first workflow, verification/recovery, transparency, validated data, institutional workflows, and integrations are POTENTIAL DEFENSIBILITY, not an established moat.
- **Readiness and go-to-market:** The proposed sequence is PROTOTYPE → CONTROLLED USER TEST → SMALL PILOT → MEASURE → ITERATE → INSTITUTIONAL PILOT → PRODUCTION READINESS → SCALE. Production requires privacy, security, reliability, monitoring, support, and governance review first.
- **Business truth safeguards:** `containsUnsupportedBusinessClaim` and regression tests reject unsupported statements about customers, users, revenue, adoption, accuracy, fraud prevention, partnerships, deployments, and production readiness. Claims must be labeled CURRENT FACT, HYPOTHESIS, PILOT REQUIREMENT, FUTURE MODEL, or MEASUREMENT PLAN.
- **Judge defense:** The typed judge registry now covers customer, payer, B2C, B2B, API, college deployment, pilot design, measurement, pilot failure, traction, customers/revenue, differentiation, moat, production readiness, and scaling. Answers distinguish prototype facts from hypotheses and future models.
- **Limitations:** No business evidence is verified; no pilot has been conducted; no pricing, market size, customer, revenue, adoption, ROI, partnership, production, or commercialization claim is supported. ML, threat intelligence, network detection, malware analysis, browser extension, messaging integrations, mobile application, and production deployment remain out of scope.

**Exact next gate:** STOP after v0.7.0. Do not automatically begin v0.7.1, ML, threat intelligence, network detection, browser extension, mobile application, production deployment, or business implementation.

### v0.7.1 — Pilot & Impact Validation

- **Objective:** Test the hypothesis that TRUSTGUARD improves decision quality compared with making the same decision without assistance. This milestone defines evidence infrastructure; it does not claim that the hypothesis is proven.
- **Methodology:** `lib/pilot-validation.ts` defines explicit CONTROL and ASSISTED conditions. Future human studies may use between-subject or randomized/counterbalanced within-subject designs. Scenario order, condition order, difficulty balance, instructions, and scoring must be pre-defined before reviewing outcomes.
- **Scenario design:** Ten governed synthetic fixtures cover fake job offers, phishing, OTP/credential theft, financial scams, impersonation, benign content, uncertain content, obfuscated scams, suspicious URLs, and recovery after interaction. Ground truth is the expected classification of a controlled fixture, not real-world fraud certainty.
- **Decision quality:** Outcomes are classified as SAFE, UNSAFE, APPROPRIATE_UNCERTAINTY, OVERCAUTIOUS, or INVALID against each scenario rubric. The system does not collapse all outcomes into a single accuracy number.
- **Metrics:** Metric contracts cover safer-action selection, inappropriate action, independent verification behavior, decision-time distributions, and recovery-action completion. Secondary measures include comprehension, explanation usefulness, score interpretation, confidence, false-positive burden, false-negative handling, usability, clarity, and independent-verification understanding. Every contract states its numerator, denominator, population, source, unit, interpretation, limitations, and threshold status.
- **Analysis/reporting:** `summarizeDecisions` and `createEvaluationReport` validate records, preserve condition separation, handle missing and zero-denominator data, calculate distributions, and label result sources. No statistical significance is asserted without a prespecified test.
- **Failure criteria:** F1 unsafe recommendation, F2 missed risk, F3 false alarm, F4 overconfidence, F5 verification failure, F6 explanation failure, F7 recovery failure, F8 interface-induced error, F9 uncertainty failure, and F10 scope misunderstanding are explicitly recorded for future pilots.
- **Stop criteria:** Pause for review if assisted outcomes increase unsafe decisions, recommendations mislead systematically, users over-trust the score or skip independent verification, recovery guidance is harmful, sensitive data is unexpectedly collected, the UI induces unsafe behavior, or the protocol is biased or invalid.
- **Privacy boundaries:** Use synthetic content only. Never request real passwords, OTPs, bank details, payments, private messages, or sensitive identity documents. Participant criteria remain to be defined before testing.
- **Human pilot status:** **NO HUMAN PILOT DATA YET.** No participants, participant counts, pilot outcomes, adoption, production accuracy, or real-world fraud-prevention effectiveness are claimed. Analytics pipeline fixtures must be labeled **ANALYTICS PIPELINE TEST DATA — NOT HUMAN RESULTS**.
- **Current evidence:** Repository tests cover scenario fields, explicit ground truth, condition handling, deterministic metrics, missing data, failure categories, and truthfulness. These are controlled prototype observations and not human results.
- **Unsupported claims:** Synthetic evaluation does not establish real-world accuracy, production performance, calibrated probability, fraud prevention, or user benefit.
- **Next validation gate:** Define the participant population, privacy review, study design, effect assumptions, baseline, power/significance approach, attrition assumptions, and pilot scoring protocol before human recruitment. **SAMPLE SIZE: TO BE DETERMINED BEFORE HUMAN PILOT.**
- **Product validation hypothesis:** TRUSTGUARD is successful only if it improves decision quality without creating unacceptable overconfidence, false alarms, verification failure, or unsafe dependence on the system.

**Exact next gate:** STOP after v0.7.1. The next decision must be based on the evidence produced here; do not automatically begin ML, production deployment, browser extension, mobile app, threat intelligence, network monitoring, malware analysis, or real-user data collection.

### v0.7.2 — Human Pilot Readiness

- **Objective:** Prepare a reviewed, versioned, privacy-preserving protocol that can accept controlled participant records later. This milestone does not recruit, collect human data, or claim pilot results.
- **Frozen materials:** `lib/pilot-readiness.ts` freezes protocol `v0.7.2`, scenario bank `scenario-bank-v0.7.2`, rubric `rubric-v0.7.2`, and analysis plan `analysis-plan-v0.7.2`. The existing ten synthetic scenarios are copied into an explicit versioned bank without silently changing wording. Ground truth is a controlled fixture expectation, not proof of real-world fraud.
- **Rubric and outcomes:** SAFE, UNSAFE, APPROPRIATE_UNCERTAINTY, OVERCAUTIOUS, and INVALID are assigned by deterministic rules. The primary outcome candidate is safer-action selection rate; secondary outcomes include verification, timing, recovery, comprehension, confidence × safety, false-positive burden, false-negative handling, and clarity.
- **Design and assignment:** `NOT_SELECTED` is the default study design. The model supports BETWEEN_SUBJECT and COUNTERBALANCED_WITHIN_SUBJECT designs, seeded deterministic randomization, explicit counterbalanced order, sequence indices, duplicate-exposure detection, and difficulty-balance reporting. Recording order does not solve order effects.
- **Records and safeguards:** Participant, session, and task schemas are pseudonymous and versioned. Validation rejects duplicate IDs, duplicate exposure, mismatched versions, invalid references, malformed timestamps, negative timing, missing decisions, impossible verification states, invalid confidence, and inconsistent withdrawal/completion states. Verification distinguishes participant report from protocol-observed evidence.
- **Missing data and planning:** Missing values are never coerced to zero, false, safe, or unsafe. Metrics exclude only the affected denominator and return NOT ESTIMABLE where appropriate. Sample-size planning returns a labeled study-planning estimate only when assumptions are explicitly supplied; otherwise it returns NOT ESTIMABLE.
- **Analysis and reporting:** The analysis plan is frozen before collection, defines exclusions, missing-data handling, comparisons, confidence interpretation, verification interpretation, recovery interpretation, and stop criteria. Readiness reports include blockers and never generate human percentages when records are absent.
- **Consent, debrief, privacy:** Templates explain voluntary participation, synthetic scenarios, no real credentials or financial data, withdrawal, access, and retention review. Retention remains **TO BE DEFINED IN APPROVED PROTOCOL**. No passwords, OTPs, bank details, payments, private messages, identity documents, or real victim data are collected.
- **Known limitations:** No design has been selected, no sample-size assumptions are approved, and no readiness check automatically reaches READY_FOR_PILOT. The AI explanation route currently accepts client-supplied analysis context; this remains a **PRODUCTION HARDENING ITEM**, and AI explanations are not authoritative evidence. v0.6.3 legacy evaluation and the v0.7.1/v0.7.2 pilot framework must not be combined; their benign rubrics and recovery fixtures differ.
- **Current status:** **HUMAN PILOT: NOT CONDUCTED. HUMAN PARTICIPANT DATA: NONE. PRODUCTION ACCURACY: NOT ESTABLISHED. REAL-WORLD FRAUD-PREVENTION EFFECTIVENESS: NOT ESTABLISHED. CUSTOMERS: NONE CLAIMED. REVENUE: NONE CLAIMED. PRODUCTION READINESS: NOT ESTABLISHED.**

**NEXT GATE:** Human pilot review and approval — NO DATA COLLECTION UNTIL PROTOCOL IS REVIEWED.
