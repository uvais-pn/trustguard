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

Labels are `BENIGN`, `PHISHING`, `CREDENTIAL_THEFT`, `FINANCIAL_SCAM`, `RECRUITMENT_SCAM`, `DELIVERY_SCAM`, `IMPERSONATION`, `OTHER_SUSPICIOUS`, or `UNKNOWN_UNCERTAIN`. This first target uses a single primary label plus an explicit uncertain state to keep evaluation reliable; multi-signal evidence is retained in sanitized text, not forced into mutually exclusive ground truth. Sources are `HUMAN_VERIFIED`, `PUBLIC_DATASET`, `SYNTHETIC`, `RULE_HEURISTIC`, or `UNVERIFIED`; rule output is weak supervision, never automatic ground truth.

Preprocessing is `sanitization-v0.1`; splits are deterministic 80/10/10 by sanitized duplicate key using a fixed seed, with duplicate detection before splitting. No real training data is created by this foundation. Public data requires recorded dataset name, license, source, version, and transformation before inclusion. Human review should preserve annotator disagreement and ambiguous examples.

Future baseline: TF-IDF + Logistic Regression, evaluated with precision, recall, F1, confusion matrix, false-positive/false-negative rates, calibration, and per-class metrics, especially BENIGN false positives.

## Known limitations

- Content analysis cannot establish sender identity, malware, domain reputation, IP spoofing, MITM, or campaign linkage.
- Legacy History entries may have reduced feature detail because older entries were reconstructed from masked previews.
- AI live execution remains configuration-blocked.

## Next engineering step

Select and approve an actual public or independently labeled dataset, record its source/license and label mapping, import it through the governed contract, then provision the isolated dependencies in `requirements-ml-experiment.txt` and establish the TF-IDF + Logistic Regression baseline without changing production risk scoring. Current final status: ML training blocked: no approved governed dataset supplied.
