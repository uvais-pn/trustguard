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

**Dataset foundation:** COMPLETE (`trustguard-dataset-v0.1`). **ML baseline:** BLOCKED — insufficient governed training data and missing offline Python ML libraries. **Model:** NOT TRAINED. **Production ML:** NOT ENABLED. Training data requires independent labels.

The v0.4 TF-IDF + Logistic Regression experiment was not run. The environment has Python 3.13.11, but `pandas`, `numpy`, and `scikit-learn` are unavailable. No governed independent dataset exists in the repository, so training is blocked by policy: ML training blocked: insufficient governed training data. No private History/localStorage content was used and no metrics were fabricated. The minimal future environment change is an isolated offline Python environment with pinned `numpy`, `pandas`, and `scikit-learn`; installation must occur only alongside an approved independently labeled dataset.

The preparation contract uses sanitized text only: `sample_id`, `dataset_version`, `preprocessing_version`, `input_type`, `sanitized_text`, one primary label, `label_source`, annotation confidence, annotator count, disagreement, source type, creation time, and deterministic split. It removes raw messages, full analysis results, history IDs, scores, sender identity, and tracking parameters. Passwords, OTP values, API keys, access/session tokens, cookies, and private credentials are never stored.

Labels are `BENIGN`, `PHISHING`, `CREDENTIAL_THEFT`, `FINANCIAL_SCAM`, `RECRUITMENT_SCAM`, `DELIVERY_SCAM`, `IMPERSONATION`, `OTHER_SUSPICIOUS`, or `UNKNOWN_UNCERTAIN`. This first target uses a single primary label plus an explicit uncertain state to keep evaluation reliable; multi-signal evidence is retained in sanitized text, not forced into mutually exclusive ground truth. Sources are `HUMAN_VERIFIED`, `PUBLIC_DATASET`, `SYNTHETIC`, `RULE_HEURISTIC`, or `UNVERIFIED`; rule output is weak supervision, never automatic ground truth.

Preprocessing is `sanitization-v0.1`; splits are deterministic 80/10/10 by sanitized duplicate key using a fixed seed, with duplicate detection before splitting. No real training data is created by this foundation. Public data requires recorded dataset name, license, source, version, and transformation before inclusion. Human review should preserve annotator disagreement and ambiguous examples.

Future baseline: TF-IDF + Logistic Regression, evaluated with precision, recall, F1, confusion matrix, false-positive/false-negative rates, calibration, and per-class metrics, especially BENIGN false positives.

## Known limitations

- Content analysis cannot establish sender identity, malware, domain reputation, IP spoofing, MITM, or campaign linkage.
- Legacy History entries may have reduced feature detail because older entries were reconstructed from masked previews.
- AI live execution remains configuration-blocked.

## Next engineering step

First obtain approval for a small independently labeled, privacy-reviewed development set and record its provenance/license or annotator process. Then provision the isolated dependencies in `requirements-ml-experiment.txt`, run deterministic deduplication/splitting, and establish the TF-IDF + Logistic Regression baseline without changing production risk scoring. No production training data is present in this repository.
