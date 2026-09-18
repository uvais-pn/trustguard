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

Future examples are versioned with `sample_id`, input type, minimized text/URL, category, normalized indicators, request patterns, attack chain, label, `label_source`, annotation confidence, timestamp, and dataset version. Label sources are `HUMAN_VERIFIED`, `RULE_HEURISTIC`, `PUBLIC_DATASET`, `SYNTHETIC`, and `UNVERIFIED`. Rule output is not ground truth automatically, and sensitive messages require permission and privacy handling.

## Known limitations

- Content analysis cannot establish sender identity, malware, domain reputation, IP spoofing, MITM, or campaign linkage.
- Legacy History entries may have reduced feature detail because older entries were reconstructed from masked previews.
- AI live execution remains configuration-blocked.

## Next engineering step

Create a privacy-reviewed, independently labeled dataset for the narrow scam-message classification target, then establish a reproducible baseline evaluation without changing production risk scoring.
