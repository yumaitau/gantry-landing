// Gantry Knowledge Centre: Structured Documentation Corpus (v0.1.x)
// All CLI flags, endpoints, file paths, and metrics match the verified Gantry codebase.

export const DOC_CATEGORIES = [
  {
    id: "overview",
    title: "Overview & Architecture",
    description: "Core design principles, single-binary packaging, embedded SPA delivery, Deep CDR engine, and kernel sandboxing.",
    icon: "layers",
    articles: [
      {
        id: "platform-overview",
        title: "Platform Overview & Zero Trust Philosophy",
        summary: "How Gantry combines pure-Rust Deep CDR, multi-engine triage, Proactive DLP, and cross-domain governance in one sovereign appliance.",
        readTime: "4 min read",
        updated: "Dec 2026",
        keywords: "overview zero trust cdr cross domain sovereign yuma it pspf ism",
        sections: [
          {
            heading: "Why Gantry Exists",
            blocks: [
              { type: "p", text: "Conventional file-security stacks bolt together separate AV clusters, Python malware pipelines, Elasticsearch/Redis backends, external CDR appliances, and manual cross-domain transfer portals. Gantry unifies the entire pipeline into a single memory-safe Rust binary engineered in Canberra by Yuma IT." },
              { type: "list", items: [
                "Zero Trust Deep CDR: assumes every incoming document may contain unknown zero-day payloads, disassembles its structure, strips active content, and rebuilds an editable known-good file across 85 file extensions.",
                "Multi-Stage Analysis Pipeline: executes FILTER, EXTRACT, CORE, SECONDARY, and POST stages natively in Tokio (YARA, Proactive DLP, SBOM/CVE, entropy, binary inspection, script analysis, and optional ClamAV / MetaDefender / MDE).",
                "Cross-Domain Governance: enforces directional Low-to-High and High-to-Low policies, PSPF/ISM or TLP 2.0 classification lattices, and N-of-M MFA Separation-of-Duties approvals.",
                "Sovereign & Air-Gapped Ready: zero cloud dependency, zero telemetry phone-home, and full offline operation."
              ]}
            ]
          },
          {
            heading: "Access Channels",
            blocks: [
              { type: "table", headers: ["Channel", "Endpoint / Port", "Primary Use Case"], rows: [
                ["Web Console (Embedded SPA)", "HTTP/HTTPS :8080", "Interactive Clean File, Submissions, Alert Triage, Gatekeeper, Transfers, Admin"],
                ["REST API v4 & OpenAPI 3.1", "/api/v4/*, /api/v4/openapi.json", "CI/CD pipelines, portal upload protection, SOAR automation"],
                ["ICAP / ICAPS Gateway", "TCP :1344 / TLS :11344", "Inline proxy, firewall, and MFT sanitisation (Squid, Blue Coat, F5, GoAnywhere)"],
                ["SMTP Email Gateway", "TCP :2525", "Inline attachment sanitisation and marking quarantine before Exchange/M365"],
                ["MFT & Cloud Connectors", "S3, SFTP, SMB, SharePoint", "Automated scheduled bucket, folder, and document-library scanning"],
                ["AI MCP Server", "POST /api/v4/mcp (23 tools)", "Authenticated SOC and coding agent triage with RBAC & classification enforcement"]
              ]}
            ]
          }
        ]
      },
      {
        id: "single-binary-architecture",
        title: "Single-Binary Architecture & Embedded SPA",
        summary: "How Gantry ships as one standalone Rust executable with an embedded React 19 UI, bundled SQLite WAL, and zero external daemons.",
        readTime: "4 min read",
        updated: "Dec 2026",
        keywords: "rust-embed single binary standalone frontend react spa sqlite wal static_files",
        sections: [
          {
            heading: "Compile-Time Frontend Embedding",
            blocks: [
              { type: "p", text: "Gantry does not require Node.js, Nginx, Apache, Redis, or Elasticsearch at runtime. During build, Vite compiles the React 19 + TypeScript console (including self-hosted IBM Plex Sans .woff2 fonts) into static assets inside frontend/dist/. The Rust server crate embeds that directory directly into the compiled binary via rust-embed:" },
              { type: "code", lang: "rust", code: "// crates/gantry-server/src/static_files.rs\n#[derive(RustEmbed)]\n#[folder = \"../../frontend/dist\"]\nstruct FrontendAssets;\n\npub async fn serve_spa(State(state): State<AppState>, uri: Uri) -> Response {\n    // Unknown /api/* routes return structured JSON 404\n    // Known static assets serve directly from RAM via FrontendAssets::get()\n    // React Router deep links fall back to embedded index.html\n}" },
              { type: "callout", kind: "info", title: "Air-Gapped Font & Asset Delivery", text: "All console scripts, stylesheets, icons, and IBM Plex Sans font files are compiled into the binary. The UI renders identically on completely offline classified networks with zero external CDN calls." }
            ]
          },
          {
            heading: "Runtime Process Architecture",
            blocks: [
              { type: "list", items: [
                "Axum HTTP/TLS 1.3 + WebSocket Server: serves /api/v4/*, live submission streams, and embedded SPA assets from memory.",
                "Embedded SQLite WAL Datastore ({data_dir}/gantry.db): stores users, RBAC/MFA, policies, submissions, alerts, transfers, and the SHA-256 tamper-evident audit_log.",
                "Content-Addressed Filestore ({data_dir}/filestore/): 4-level SHA-256 sharded blobs with atomic writes and optional AES-256-GCM at-rest encryption.",
                "Kernel-Confined Worker Pool (gantry --cdr-worker & --parser-worker): short-lived child processes isolated by Linux seccomp-bpf + setrlimit + cleared environment variables.",
                "Optional --static-dir Override: developers can pass --static-dir frontend/dist to serve live builds from disk during UI development."
              ]}
            ]
          }
        ]
      },
      {
        id: "deep-cdr-engine",
        title: "Deep CDR Engine & Benchmark Evidence",
        summary: "How Gantry's pure-Rust structural rebuilders disarm threats across 85 file extensions while preserving editable fidelity.",
        readTime: "5 min read",
        updated: "Dec 2026",
        keywords: "deep cdr reconstruction fidelity benchmark visual similarity 85 formats lopdf ooxml",
        sections: [
          {
            heading: "Structural Rebuild vs Flat Rasterisation",
            blocks: [
              { type: "p", text: "Unlike image-flattening pipelines that turn editable spreadsheets and Word documents into uneditable PDFs, Gantry parses each file's specification (PDF object graph, ECMA-376 OOXML XML parts, OLE2 CFB streams, SVG/HTML DOM, image pixel buffers, recursive archives), removes active or non-conformant elements, and reconstructs a clean editable file." },
              { type: "table", headers: ["Verified Metric", "Measured Result", "Notes"], rows: [
                ["Unbiased Threat Disarm Rate", "100% (14 / 14 attacks)", "Macros, DDE, PDF JS/OpenAction, SVG XSS, XXE, Zip-Slip, OLE2, polyglots"],
                ["Benign Preservation Rate", "100% (9 / 9 clean docs)", "Zero false-positive blocking across Office, PDF, image, and archive samples"],
                ["Mean Visual Similarity", "99.90% (p50: 99.94%)", "Measured via pixel-level comparison of rendered input vs rebuilt output"],
                ["Median Rebuild Latency", "3.0 ms (p95: 72.1 ms)", "Pure Rust in-memory reconstruction including sandbox worker overhead"],
                ["Supported File Extensions", "85 extensions", "10 format families; unsupported or corrupt files fail closed"]
              ]}
            ]
          },
          {
            heading: "Deterministic Idempotency & Fail-Closed Guarantee",
            blocks: [
              { type: "p", text: "Passing an already-sanitised file through Gantry a second time produces zero new threat remedies and a stable structural output. Any malformed file, zip bomb, decompression ratio breach, timeout, or worker crash fails closed (outcome: Disallowed, no output bytes released)." }
            ]
          }
        ]
      },
      {
        id: "security-and-sandboxing",
        title: "Security Model, Sandboxing & Cryptography",
        summary: "Kernel-level seccomp-bpf worker isolation, AES-256-GCM encryption at rest, Ed25519 signing, TLS 1.3 / mTLS, and tamper-evident audit logging.",
        readTime: "5 min read",
        updated: "Dec 2026",
        keywords: "seccomp bpf rlimit sandbox aes-256-gcm ed25519 mtls audit chain ism",
        sections: [
          {
            heading: "Kernel-Enforced Worker Sandboxing",
            blocks: [
              { type: "p", text: "Enabled by default (--cdr-sandbox / GANTRY_CDR_SANDBOX=true), Deep CDR and all 5 untrusted triage parsers (Extract, BinaryInspector, ScriptDocAnalyzer, ProactiveDlp, VulnSbom) run inside short-lived child processes with:" },
              { type: "list", items: [
                "Cleared environment: zero secrets, API keys, or master keys inherited from the parent server.",
                "OS resource limits: RLIMIT_CORE=0, RLIMIT_CPU = timeout_secs + 5s, RLIMIT_NOFILE=64, Linux RLIMIT_AS=512 MiB, and parent kill_on_drop wall-clock timeout.",
                "Linux seccomp-bpf syscall filter (x86_64 & aarch64): PR_SET_DUMPABLE=0, PR_SET_NO_NEW_PRIVS=1, W^X memory protection (blocks PROT_EXEC), and instant SIGSYS termination on open/openat, socket/connect, or execve/fork/clone."
              ]},
              { type: "code", lang: "bash", code: "# Verify live kernel seccomp-bpf enforcement on Linux\ngantry --sandbox-selftest                                # expect exit 0\ngantry --sandbox-selftest --sandbox-selftest-probe=open  # expect exit 159 (SIGSYS)\ngantry --sandbox-selftest --sandbox-selftest-probe=socket\ngantry --sandbox-selftest --sandbox-selftest-probe=exec" }
            ]
          },
          {
            heading: "Encryption at Rest & Cryptographic Integrity",
            blocks: [
              { type: "list", items: [
                "AES-256-GCM at rest (--encrypt-at-rest): encrypts user_mfa, siem_sinks, sso_providers columns and all sharded filestore blobs (GNTE1 envelope) with per-item random 96-bit nonces and domain-separated AAD.",
                "Ed25519 Agency Signing ({data_dir}/agency_signing_key.pem): signs release receipts, data-diode manifests, and audit log exports.",
                "SHA-256 Tamper-Evident Audit Chain: every audit_log row links cryptographically to the previous entry; verify offline anytime with gantry --verify-audit-log.",
                "Native TLS 1.3 & Optional mTLS: configure --tls-cert, --tls-key, and --tls-client-ca directly on the binary without needing an external proxy."
              ]}
            ]
          }
        ]
      }
    ]
  },
  {
    id: "getting-started",
    title: "Getting Started",
    description: "Hardware sizing, single-binary and Docker Compose installation, and the mandatory pre-production hardening checklist.",
    icon: "rocket",
    articles: [
      {
        id: "system-requirements",
        title: "System Requirements & Hardware Sizing",
        summary: "Supported operating systems, CPU/RAM/disk profiles, and network ports for pilot through enterprise deployments.",
        readTime: "3 min read",
        updated: "Dec 2026",
        keywords: "requirements sizing cpu ram disk ports linux docker kubernetes",
        sections: [
          {
            heading: "Sizing Profiles",
            blocks: [
              { type: "table", headers: ["Profile", "vCPU", "RAM", "Disk (SSD/NVMe)", "Throughput"], rows: [
                ["Evaluation / Lab", "2 cores", "2 GiB", "20 GiB", "Up to ~500 files/min"],
                ["Standard Enterprise Node", "4–8 cores", "8 GiB", "100–500 GiB", "2,000+ files/min"],
                ["High-Throughput Single Server", "8-16 cores", "16-32 GiB", "500 GiB-2 TiB", "5,000+ files/min"]
              ]}
            ]
          },
          {
            heading: "Supported Platforms & Ports",
            blocks: [
              { type: "list", items: [
                "OS: Linux x86_64 or aarch64 (kernel 5.4+ recommended for full seccomp-bpf worker isolation); macOS supported for local development.",
                "TCP 8080 (configurable via --bind): Web Console, REST API v4, WebSockets, MCP, /healthz, /readyz, /metrics.",
                "TCP 1344 / 11344 (optional --icap-bind): RFC 3507 ICAP / ICAPS gateway.",
                "TCP 2525 (optional --smtp-bind): Native SMTP email attachment sanitisation relay."
              ]}
            ]
          }
        ]
      },
      {
        id: "quick-start",
        title: "Quick Start: Single Binary & Docker Compose",
        summary: "Deploy a working Gantry instance in under two minutes using either the standalone Rust binary or Docker Compose.",
        readTime: "4 min read",
        updated: "Dec 2026",
        keywords: "install quick start docker compose binary build run healthcheck",
        sections: [
          {
            heading: "Option A: Standalone Single Binary (Linux)",
            blocks: [
              { type: "code", lang: "bash", code: "# 1. Build frontend & embed into release binary (or download prebuilt binary)\ncd frontend && npm ci && npm run build && cd ..\ncargo build --release --bin gantry\n\n# 2. Launch with strong bootstrap admin password & encryption at rest\nexport GANTRY_ADMIN_PASSWORD=\"$(openssl rand -base64 24)\"\n./target/release/gantry \\\n  --bind 127.0.0.1:8080 \\\n  --data-dir /var/lib/gantry \\\n  --encrypt-at-rest \\\n  --classification-preset au_pspf_ism\n\n# 3. Verify readiness\n./target/release/gantry --healthcheck" }
            ]
          },
          {
            heading: "Option B: Docker Compose",
            blocks: [
              { type: "code", lang: "yaml", code: "services:\n  gantry:\n    image: ghcr.io/yumaitau/gantry:latest\n    restart: unless-stopped\n    ports:\n      - \"127.0.0.1:8080:8080\"\n      - \"127.0.0.1:1344:1344\"\n    environment:\n      GANTRY_BIND: \"0.0.0.0:8080\"\n      GANTRY_DATA_DIR: \"/data\"\n      GANTRY_ADMIN_PASSWORD: \"${GANTRY_ADMIN_PASSWORD:?set strong password}\"\n      GANTRY_ENCRYPT_AT_REST: \"true\"\n      GANTRY_COOKIE_SECURE: \"true\"\n      GANTRY_ICAP_BIND: \"0.0.0.0:1344\"\n      GANTRY_CLASSIFICATION_PRESET: \"au_pspf_ism\"\n    volumes:\n      - gantry_data:/data\n\nvolumes:\n  gantry_data:" },
              { type: "callout", kind: "warn", title: "Never Use --no-auth in Production", text: "GANTRY_NO_AUTH=true disables authentication for single-user local lab testing only. Gantry refuses to initialize a factory default password on non-loopback bind addresses." }
            ]
          }
        ]
      },
      {
        id: "first-run-hardening",
        title: "First-Run Production Hardening Checklist",
        summary: "Five essential controls to verify before exposing Gantry to enterprise users, proxies, or cross-domain traffic.",
        readTime: "4 min read",
        updated: "Dec 2026",
        keywords: "hardening checklist tls mfa ism password policy cookies csrf pspf",
        sections: [
          {
            heading: "Pre-Flight Security Checklist",
            blocks: [
              { type: "list", items: [
                "1. Strong Bootstrap Password & ISM Passphrase Policy: set GANTRY_ADMIN_PASSWORD before first boot, enable GANTRY_ISM_PASSWORD_POLICY=true (14+ chars or 10+ chars with 3/4 character classes), and enable GANTRY_REQUIRE_MFA=true for admin and transfer approver roles.",
                "2. Native TLS 1.3 or Reverse Proxy HTTPS: supply --tls-cert / --tls-key (and optional --tls-client-ca for mTLS) or place behind Nginx/Caddy/Envoy preserving Host and X-Forwarded-Proto: https with GANTRY_COOKIE_SECURE=true.",
                "3. Encryption at Rest & Key Escrow: enable --encrypt-at-rest and immediately escrow {data_dir}/gantry.master.key and {data_dir}/agency_signing_key.pem into your separate secrets vault.",
                "4. Classification Preset: select GANTRY_CLASSIFICATION_PRESET=au_pspf_ism (Australian Government PSPF/ISM) or tlp (TLP 2.0) before ingesting production files.",
                "5. Verify Sandbox & Audit Chain: run gantry --sandbox-selftest and gantry --verify-audit-log to confirm kernel isolation and hash-chain integrity."
              ]}
            ]
          }
        ]
      }
    ]
  },
  {
    id: "user-guides",
    title: "User & Operator Guides",
    description: "Day-to-day workflows for cleaning files, decrypting password-protected documents, triaging submissions, and approving cross-domain transfers.",
    icon: "shield",
    articles: [
      {
        id: "clean-file-and-passwords",
        title: "Clean File Workbench & Password-Protected Files",
        summary: "How to disarm single files on demand and safely decrypt password-protected PDFs, ZIPs, and 7z archives in RAM.",
        readTime: "4 min read",
        updated: "Dec 2026",
        keywords: "clean file password protected encrypted pdf zip 7z x-file-password disarm",
        sections: [
          {
            heading: "Instant File Disarming",
            blocks: [
              { type: "p", text: "Open Clean File (/clean) in the Gantry console to inspect, disarm, and immediately download a rebuilt known-good copy of any supported file. Choose a CDR policy (Default, Strict, Balanced, or custom) and inspect the itemised Remedy & Issue report before downloading." }
            ]
          },
          {
            heading: "Handling Password-Protected Files",
            blocks: [
              { type: "p", text: "By default, Gantry fails closed on user-password-protected PDFs, encrypted ZIPs, and encrypted 7z archives (reporting PDF-ENCRYPTED or ARCH-ENCRYPTED) because hidden malware cannot be verified inside ciphertext. Owner-password-only PDFs (permissions-only locks with an empty open password) are automatically decrypted and sanitised." },
              { type: "p", text: "When a user knows the decryption password, they can enter it directly in the optional File Password field on Clean File, Submit, or Transfers, or pass it via the API:" },
              { type: "code", lang: "bash", code: "# Disarm a password-protected PDF or ZIP via REST API\ncurl -fsS -X POST \"https://gantry.example.org/api/v4/cdr/protect\" \\\n  -H \"X-User: analyst\" -H \"X-Apikey: $GANTRY_API_KEY\" \\\n  -F \"file=@encrypted_brief.pdf\" \\\n  -F \"password=DocumentPassword2026!\" \\\n  -F \"policy=default\"" },
              { type: "callout", kind: "ok", title: "In-Memory Only Security Guarantee", text: "Caller-supplied passwords are marked #[serde(skip)] in Rust models: they are never persisted to SQLite, never echoed in API responses, and never written to audit logs. They are transmitted solely over the private stdin pipe into the seccomp-bpf worker, used to decrypt in RAM, and discarded when the worker exits. Rebuilt outputs are delivered unencrypted and disarmed." }
            ]
          }
        ]
      },
      {
        id: "submissions-and-triage",
        title: "Multi-Engine File Submissions & Alert Triage",
        summary: "Running full 5-stage analysis trees, inspecting MITRE ATT&CK tags and IOCs, and triaging high-scoring alerts.",
        readTime: "4 min read",
        updated: "Dec 2026",
        keywords: "submissions triage alerts yara mitre att&ck ioc file tree",
        sections: [
          {
            heading: "5-Stage Analysis DAG",
            blocks: [
              { type: "p", text: "Submitting a file on /submit (or POST /api/v4/submit/) runs it through Gantry's 5-stage pipeline:" },
              { type: "list", items: [
                "FILTER: SafelistBadlist hash/tag fast path (drops known-good hashes or immediately flags known-bad hashes).",
                "EXTRACT: Recursive archive/container unpacking (ZIP, 7z, TAR, GZ, BZ2, XZ, ZSTD, OLE2, EML) with zip-slip, symlink, and bomb limits.",
                "CORE: YaraScanner (pure-Rust ruleset engine), BinaryInspector (PE/ELF/Mach-O), ScriptDocAnalyzer, ProactiveDlp, VulnSbom, plus optional ClamAV / MetaDefender / MDE.",
                "SECONDARY: Deep CdrSanitizer produces a score-0 disarmed sibling file attached directly to the submission tree.",
                "POST: IOC extraction, MITRE ATT&CK heuristic rollup, alert creation (score >= GANTRY_ALERT_THRESHOLD), and SIEM/TIP sink dispatch."
              ]}
            ]
          }
        ]
      },
      {
        id: "cross-domain-transfers",
        title: "Cross-Domain Transfers, Quarantine & N-of-M Approvals",
        summary: "Enforcing directional Low-to-High and High-to-Low policies with Separation-of-Duties MFA release governance.",
        readTime: "4 min read",
        updated: "Dec 2026",
        keywords: "transfers quarantine sod separation of duties approval mfa high to low",
        sections: [
          {
            heading: "Directional Policy Enforcement",
            blocks: [
              { type: "p", text: "Gantry's Transfers workbench (/transfers) governs files moving between security domains (for example, Internet → Corporate, Corporate → PROTECTED, or High → Low):" },
              { type: "list", items: [
                "Low-to-High (Ingress): typically enforces automated Deep CDR + AV/YARA + true-type verification with automatic release when clean.",
                "High-to-Low (Egress): enforces mandatory protective marking detection, Proactive DLP inspection, human quarantine hold, and N-of-M MFA Separation-of-Duties approval.",
                "Strict Separation of Duties (SoD): Gantry enforces server-side that a submitter or sponsor can never approve or release their own transfer, even with admin privileges.",
                "Signed Release Receipts: every approved transfer emits an Ed25519-signed release receipt containing original SHA-256, rebuilt SHA-256, policy version, and approver identities."
              ]}
            ]
          }
        ]
      },
      {
        id: "gatekeeper-dlp-markings",
        title: "Gatekeeper Profiles, Proactive DLP & Classification Markings",
        summary: "Combining CDR, DLP redaction, SBOM/CVE checks, and AU PSPF / TLP 2.0 marking verification into reusable profiles.",
        readTime: "4 min read",
        updated: "Dec 2026",
        keywords: "gatekeeper dlp pii tfn medicare pspf markings sbom cve",
        sections: [
          {
            heading: "Unified Gatekeeper Evaluation",
            blocks: [
              { type: "p", text: "Gatekeeper profiles bundle Deep CDR, Proactive DLP, true-type verification, protective marking inspection, and SBOM/CVE scanning into a single atomic pass/fail/quarantine verdict." },
              { type: "list", items: [
                "Proactive DLP detects Australian TFNs, Medicare numbers, BSB/account numbers, credit cards (Luhn-verified), AWS/GitHub/API keys, private keys, and custom dirty-word lists, with optional fail-closed redaction.",
                "Protective Marking Detector inspects document text, OOXML headers/footers, Microsoft Purview MIP/LabelInfo metadata, EML X-Protective-Marking headers, and RMS-encrypted containers.",
                "Classification Lattice: supports Australian Government PSPF/ISM (OFFICIAL through TOP SECRET with CABINET, LEGAL PRIVILEGE, AUSTEO, AGAO, REL FVEY caveats) or FIRST TLP 2.0."
              ]}
            ]
          }
        ]
      }
    ]
  },
  {
    id: "deployment-operations",
    title: "Deployment & Operations",
    description: "Zero-downtime WAL-safe backup & DR runbooks, air-gapped data-diode deployments, Prometheus telemetry, and upgrades.",
    icon: "server",
    articles: [
      {
        id: "backup-and-dr",
        title: "Backup, Restore & Disaster Recovery",
        summary: "Clear, zero-downtime backup procedures, key escrow rules, RPO/RTO targets, and verified restore checklists for Gantry.",
        readTime: "5 min read",
        updated: "Dec 2026",
        keywords: "backup restore disaster recovery sqlite wal gantry.db filestore master key signing key rpo rto",
        sections: [
          {
            heading: "1. What Needs to Be Backed Up",
            blocks: [
              { type: "p", text: "Gantry's entire runtime state lives inside one --data-dir (default ./data or /data in Docker), plus your deployment configuration and cryptographic keys." },
              { type: "table", headers: ["Asset", "Path / Source", "Criticality", "Backup Rule"], rows: [
                ["SQLite Database", "{data_dir}/gantry.db (+ -wal, -shm)", "Critical", "Policies, users/RBAC/MFA, submissions, alerts, transfers, and SHA-256 hash-chained audit_log. Never copy live with cp/tar."],
                ["Sharded Filestore", "{data_dir}/filestore/", "High", "Immutable 4-level SHA-256 blobs (optionally AES-256-GCM encrypted). Sync BEFORE taking the SQLite backup."],
                ["Transfer Staging", "{data_dir}/transfers/ (if used)", "Medium", "Active watched-folder staging files."],
                ["AES-256-GCM Master Key", "{data_dir}/gantry.master.key or GANTRY_MASTER_KEY", "Critical", "Required when GANTRY_ENCRYPT_AT_REST=true. Store SEPARATELY from data backups; loss makes encrypted secrets & blobs unrecoverable."],
                ["Ed25519 Signing Key", "{data_dir}/agency_signing_key.pem or GANTRY_SIGNING_KEY_PEM", "Critical", "Signs release receipts, diode manifests, and audit exports. Store SEPARATELY from data backups."],
                ["Config & TLS Certs", "systemd unit / compose / env, GANTRY_TLS_*, secrets", "High", "Required for fast clean-host rebuilds."]
              ]},
              { type: "callout", kind: "danger", title: "Always Separate Keys from Data Backups", text: "Never bundle gantry.master.key or agency_signing_key.pem inside the same unencrypted backup archive or object bucket as gantry.db and filestore/. Escrow keys separately in an HSM, KMS, secrets vault, or offline break-glass safe." }
            ]
          },
          {
            heading: "2. Online Backup (Zero Downtime, Recommended)",
            blocks: [
              { type: "p", text: "Because Gantry runs SQLite in WAL mode, always back up in two ordered steps: (1) rsync the immutable filestore/ first so every blob referenced by the database already exists in the backup, then (2) take an atomic online SQLite snapshot using sqlite3 .backup." },
              { type: "code", lang: "bash", code: "#!/usr/bin/env bash\nset -euo pipefail\n\nDATA_DIR=\"${GANTRY_DATA_DIR:-/var/lib/gantry}\"\nBACKUP_ROOT=\"/var/backups/gantry\"\nSTAMP=\"$(date -u +%Y%m%dT%H%M%SZ)\"\nDEST=\"${BACKUP_ROOT}/${STAMP}\"\numask 077\nmkdir -p \"${DEST}\"\n\n# 1. Sync immutable content-addressed filestore (and optional local transfer staging)\nrsync -a \"${DATA_DIR}/filestore/\" \"${DEST}/filestore/\"\n[ -d \"${DATA_DIR}/transfers\" ] && rsync -a \"${DATA_DIR}/transfers/\" \"${DEST}/transfers/\"\n\n# 2. Atomic WAL-safe SQLite snapshot (zero downtime)\nsqlite3 \"${DATA_DIR}/gantry.db\" \"PRAGMA busy_timeout=15000; .backup '${DEST}/gantry.db'\"\n\n# 3. Verify SQLite integrity before shipping off-host\nsqlite3 \"${DEST}/gantry.db\" \"PRAGMA quick_check;\" | grep -qx \"ok\"\n(cd \"${DEST}\" && sha256sum gantry.db > SHA256SUMS)" },
              { type: "p", text: "For Docker Compose deployments without host sqlite3 installed, run a short-lived helper container against your gantry_data volume:" },
              { type: "code", lang: "bash", code: "STAMP=\"$(date -u +%Y%m%dT%H%M%SZ)\"\nmkdir -p \"/backups/gantry-${STAMP}\"\n\ndocker run --rm \\\n  -v gantry_data:/data \\\n  -v \"/backups/gantry-${STAMP}:/backup\" \\\n  alpine:3.21 sh -eu -c '\n    apk add --no-cache sqlite rsync >/dev/null\n    rsync -a /data/filestore/ /backup/filestore/\n    [ -d /data/transfers ] && rsync -a /data/transfers/ /backup/transfers/\n    sqlite3 /data/gantry.db \"PRAGMA busy_timeout=15000; .backup /backup/gantry.db\"\n    sqlite3 /backup/gantry.db \"PRAGMA quick_check;\"\n  '" }
            ]
          },
          {
            heading: "3. Recommended Cadence & RPO / RTO Targets",
            blocks: [
              { type: "table", headers: ["Tier", "Database", "Filestore", "Target RPO", "Target RTO"], rows: [
                ["Standard Single-Node", "Hourly .backup + nightly off-host", "Nightly incremental rsync / restic", "1 hour", "< 15 min"],
                ["Enterprise / Regulated", "Every 15 min .backup or Litestream / ZFS snapshots", "Hourly incremental sync", "1–15 min", "< 10 min"],
                ["Air-Gapped / High-Assurance", "Scheduled local .backup + signed media export", "Incremental archive sync", "Per transfer cycle", "< 30 min"]
              ]}
            ]
          },
          {
            heading: "4. Verified Restore Procedure",
            blocks: [
              { type: "code", lang: "bash", code: "# 1. Stop Gantry completely before replacing database files\nsystemctl stop gantry\n\n# 2. Delete stale WAL/SHM sidecars so SQLite never replays old frames\nrm -f /var/lib/gantry/gantry.db-wal /var/lib/gantry/gantry.db-shm\n\n# 3. Restore database, filestore, and separately escrowed keys (0600)\ninstall -d -m 0700 /var/lib/gantry /var/lib/gantry/filestore\ninstall -m 0600 \"${BACKUP_DIR}/gantry.db\" /var/lib/gantry/gantry.db\nrsync -a --delete \"${BACKUP_DIR}/filestore/\" /var/lib/gantry/filestore/\n# install -m 0600 /escrow/gantry.master.key      /var/lib/gantry/gantry.master.key\n# install -m 0600 /escrow/agency_signing_key.pem /var/lib/gantry/agency_signing_key.pem\nchown -R gantry:gantry /var/lib/gantry\n\n# 4. Verify SQLite integrity AND the SHA-256 tamper-evident audit chain\nsqlite3 /var/lib/gantry/gantry.db \"PRAGMA integrity_check;\"\ngantry --data-dir /var/lib/gantry --verify-audit-log\n\n# 5. Start Gantry and verify readiness + kernel sandbox\nsystemctl start gantry\ngantry --healthcheck\ngantry --sandbox-selftest" },
              { type: "callout", kind: "warn", title: "Critical Pitfall: Stale WAL Sidecars", text: "Always delete gantry.db-wal and gantry.db-shm before copying a restored gantry.db into place. Leaving old WAL files beside a restored database causes SQLite to replay mismatched frames." }
            ]
          }
        ]
      },
      {
        id: "air-gapped-and-diodes",
        title: "Air-Gapped & Data-Diode Deployment",
        summary: "Running Gantry completely offline with Ed25519-signed sequenced bundles for external physical data diodes.",
        readTime: "4 min read",
        updated: "Jan 2027",
        keywords: "air-gapped offline data diode ed25519 osv bundle",
        sections: [
          {
            heading: "Zero-Internet Operation",
            blocks: [
              { type: "p", text: "Gantry requires zero internet access at runtime. All 85 CDR rebuilders, YARA scanning, Proactive DLP, true-type verification, protective marking inspection, and the embedded React UI run offline. Optionally mount a local offline OSV advisory JSON bundle via GANTRY_OSV_BUNDLE_PATH for air-gapped SBOM/CVE scanning." }
            ]
          },
          {
            heading: "Unidirectional Hardware Data Diode Pairing",
            blocks: [
              { type: "list", items: [
                "Ed25519 Signed Diode Bundles: the sending Gantry server signs each disarmed file, metadata manifest, and monotonically increasing sequence number into a portable bundle via POST /api/v4/diode/package.",
                "External Hardware Diode Transport: move the signed bundle across your certified optical or hardware one-way diode using its folder-drop or file-transfer proxy.",
                "Receiving Server Verification: validates the Ed25519 agency signature, SHA-256 digest, and anti-replay sequence state via POST /api/v4/diode/ingest before releasing files to the high-side destination."
              ]}
            ]
          }
        ]
      },
      {
        id: "monitoring-and-audit",
        title: "Monitoring, Prometheus Metrics & Audit Verification",
        summary: "Health probes, Prometheus metrics scraping, JSON log shipping, and offline SHA-256 audit-chain verification.",
        readTime: "3 min read",
        updated: "Dec 2026",
        keywords: "healthz readyz metrics prometheus json logs verify-audit-log",
        sections: [
          {
            heading: "Operational Endpoints",
            blocks: [
              { type: "table", headers: ["Endpoint / Command", "Auth", "Purpose"], rows: [
                ["GET /healthz", "Public", "Container/K8s liveness probe"],
                ["GET /readyz", "Public", "Readiness probe (verifies SQLite + filestore health)"],
                ["gantry --healthcheck", "Local CLI", "Zero-dependency container HEALTHCHECK (no curl needed)"],
                ["GET /metrics", "Admin (or GANTRY_METRICS_PUBLIC=true)", "Prometheus counters: uptime, storage bytes, queue depth, active submissions, ICAP telemetry"],
                ["gantry --verify-audit-log", "Local CLI", "Verifies SHA-256 hash chain over audit_log (exits 0 if intact, 1 if tampered)"]
              ]}
            ]
          }
        ]
      },
      {
        id: "upgrading-gantry",
        title: "Upgrading Gantry Safely",
        summary: "Zero-surprise binary and container upgrade workflow with pre-upgrade backup and verification.",
        readTime: "3 min read",
        updated: "Dec 2026",
        keywords: "upgrade migration schema version rollback",
        sections: [
          {
            heading: "Recommended Upgrade Steps",
            blocks: [
              { type: "list", items: [
                "1. Take an online WAL-safe backup (filestore + sqlite3 .backup) and verify PRAGMA quick_check returns ok.",
                "2. Stop the Gantry service (systemctl stop gantry or docker compose stop gantry).",
                "3. Replace the gantry binary or pull the new container image tag.",
                "4. Start Gantry; idempotent SQLite schema migrations run automatically on startup.",
                "5. Verify with gantry --healthcheck, gantry --sandbox-selftest, and a test Clean File upload."
              ]}
            ]
          }
        ]
      }
    ]
  },
  {
    id: "integrations",
    title: "Integrations & Protocols",
    description: "Connecting proxies via ICAP/ICAPS, mail servers via SMTP, MFT/cloud storage, SIEMs, TIPs, external AV, and AI MCP agents.",
    icon: "plug",
    articles: [
      {
        id: "icap-gateway",
        title: "ICAP / ICAPS Gateway (:1344 / :11344)",
        summary: "Inline RFC 3507 CDR sanitisation for web proxies, reverse proxies, firewalls, and Managed File Transfer gateways.",
        readTime: "4 min read",
        updated: "Dec 2026",
        keywords: "icap icaps rfc 3507 1344 11344 squid f5 goanywhere reqmod respmod",
        sections: [
          {
            heading: "Enabling ICAP & ICAPS",
            blocks: [
              { type: "code", lang: "bash", code: "gantry \\\n  --icap-bind 0.0.0.0:1344 \\\n  --icap-policy default \\\n  --icap-tls-cert /etc/gantry/icap-fullchain.pem \\\n  --icap-tls-key /etc/gantry/icap-privkey.pem" },
              { type: "p", text: "Gantry supports RFC 3507 OPTIONS, RESPMOD, and REQMOD. Override the CDR policy per proxy rule via query string: icap://gantry:1344/cdr?policy=strict. Unknown policy names fail closed." }
            ]
          }
        ]
      },
      {
        id: "smtp-email-gateway",
        title: "Native SMTP Email Gateway (:2525)",
        summary: "Sanitise email attachments and enforce protective marking quarantines inline before forwarding to Exchange or M365.",
        readTime: "3 min read",
        updated: "Dec 2026",
        keywords: "smtp email gateway 2525 exchange m365 attachments",
        sections: [
          {
            heading: "Enabling the Inline SMTP Relay",
            blocks: [
              { type: "code", lang: "bash", code: "gantry \\\n  --smtp-bind 0.0.0.0:2525 \\\n  --smtp-upstream mail-relay.internal:25 \\\n  --smtp-policy external-exchange" },
              { type: "p", text: "Every inbound MIME attachment is recursively unpacked, inspected for protective markings and DLP triggers, and rebuilt via Deep CDR before forwarding clean mail to --smtp-upstream (or holding policy violations in Transfers → Quarantine)." }
            ]
          }
        ]
      },
      {
        id: "mft-and-storage",
        title: "MFT & Cloud Storage Connectors (S3, SFTP, SMB, SharePoint)",
        summary: "Automated scheduled ingress and clean release for object storage buckets, SFTP drops, SMB shares, and SharePoint libraries.",
        readTime: "3 min read",
        updated: "Dec 2026",
        keywords: "mft s3 sftp smb sharepoint connector watched folder",
        sections: [
          {
            heading: "Connector Architecture",
            blocks: [
              { type: "p", text: "Configure MFT connectors under Transfers → Connectors. Credentials are resolved strictly from prefixed environment variables (never exposed in API responses), and every retrieved object runs through the assigned Gatekeeper / Directional policy before being written to the clean destination or held in Quarantine." }
            ]
          }
        ]
      },
      {
        id: "siem-tip-av-mcp",
        title: "SIEM Sinks, TIP, External AV & AI MCP Server",
        summary: "Forward telemetry to Sentinel/Splunk/Elastic/Syslog, integrate MISP/OpenCTI/ClamAV/MetaDefender/MDE, and connect MCP agents.",
        readTime: "5 min read",
        updated: "Dec 2026",
        keywords: "siem sentinel splunk elastic syslog cef misp opencti clamav metadefender mde mcp",
        sections: [
          {
            heading: "SIEM & Output Sinks",
            blocks: [
              { type: "table", headers: ["Sink", "Configuration", "Notes"], rows: [
                ["Syslog CEF", "GANTRY_SYSLOG_ADDR=tcp://siem:6514", "RFC 5424 + CEF v0 (QRadar, Splunk, Sentinel)"],
                ["Microsoft Sentinel", "GANTRY_SENTINEL_WEBHOOK_URL + TOKEN", "Azure Monitor DCE/DCR JSON ingestion"],
                ["Elastic ECS 8.11", "GANTRY_ELASTIC_URL / NDJSON_PATH", "_bulk API or local NDJSON for Filebeat/Vector"],
                ["Generic Webhook", "GANTRY_WEBHOOK_URL + SECRET", "HMAC-signed JSON POST with SSRF metadata blocking"]
              ]}
            ]
          },
          {
            heading: "External Scanners & Threat Intelligence",
            blocks: [
              { type: "list", items: [
                "ClamAV (clamd): native async TCP streaming with zero libclamav C FFI.",
                "OPSWAT MetaDefender Core / Cloud v4 & Microsoft Defender for Endpoint (MDE): optional multi-AV enrichment with automatic TLP:RED / PROTECTED cloud-egress guardrails.",
                "TIP Integration: MISP REST search and STIX 2.1 / TAXII (OpenCTI) ingestion and deterministic STIX 2.1 export."
              ]}
            ]
          },
          {
            heading: "23-Tool Authenticated MCP Server",
            blocks: [
              { type: "code", lang: "bash", code: "curl -fsS -X POST \"https://gantry.example.org/api/v4/mcp\" \\\n  -H \"Authorization: Bearer $MCP_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/list\",\"params\":{}}'" }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "reference",
    title: "Technical Reference",
    description: "REST API v4 endpoints, authentication headers, full CLI/environment variable matrix, and all 85 supported CDR formats.",
    icon: "code",
    articles: [
      {
        id: "rest-api-v4",
        title: "REST API v4 & Authentication Reference",
        summary: "Core endpoints, authentication headers, file password headers, and OpenAPI 3.1 discovery.",
        readTime: "4 min read",
        updated: "Dec 2026",
        keywords: "api v4 openapi curl auth apikey bearer x-file-password endpoints",
        sections: [
          {
            heading: "Authentication Methods",
            blocks: [
              { type: "list", items: [
                "API Key Pair: X-User: <username> + X-Apikey: <key> (supports scoped R, W, E, C permissions).",
                "Bearer Token: Authorization: Bearer <apikey> (ideal for MCP and CI pipelines).",
                "Browser Session Cookie: HttpOnly, SameSite=Lax gantry_session cookie with CSRF Origin/Host enforcement.",
                "OpenAPI 3.1 Specification: GET /api/v4/openapi.json"
              ]}
            ]
          },
          {
            heading: "Primary Endpoints",
            blocks: [
              { type: "table", headers: ["Method & Path", "Purpose", "Password Support"], rows: [
                ["POST /api/v4/cdr/protect", "Instant Deep CDR disarm & JSON/binary return", "Multipart password or x-file-password header"],
                ["POST /api/v4/submit/", "Full 5-stage analysis + Deep CDR sibling generation", "Multipart password or x-file-password header"],
                ["POST /api/v4/transfers/", "Submit file through directional cross-domain policy", "Multipart password or x-file-password header"],
                ["GET /api/v4/submission/{sid}/summary/", "Fetch verdict, score, MITRE tags, and file tree", "n/a"],
                ["GET /api/v4/system/audit", "Query tamper-evident security audit log (admin)", "n/a"],
                ["POST /api/v4/mcp", "Streamable HTTP JSON-RPC 2.0 MCP server (23 tools)", "n/a"]
              ]}
            ]
          }
        ]
      },
      {
        id: "cli-and-env-reference",
        title: "CLI Flags & Environment Variables",
        summary: "Complete reference for all Gantry server CLI options and environment variables.",
        readTime: "5 min read",
        updated: "Dec 2026",
        keywords: "cli flags env environment variables gantry_bind gantry_data_dir gantry_encrypt_at_rest",
        sections: [
          {
            heading: "Core Server & Security Options",
            blocks: [
              { type: "table", headers: ["CLI Flag", "Environment Variable", "Default", "Purpose"], rows: [
                ["--bind", "GANTRY_BIND", "127.0.0.1:8080", "HTTP/HTTPS & WebSocket bind address"],
                ["--data-dir", "GANTRY_DATA_DIR", "./data", "Root directory for gantry.db, filestore/, keys"],
                ["--admin-password", "GANTRY_ADMIN_PASSWORD", "(dev only)", "Initial admin bootstrap password (first boot only)"],
                ["--encrypt-at-rest", "GANTRY_ENCRYPT_AT_REST", "false", "Enable AES-256-GCM encryption for DB secrets & filestore"],
                ["--tls-cert / --tls-key", "GANTRY_TLS_CERT / KEY", "(off)", "Native HTTPS TLS 1.3 PEM certificate & private key"],
                ["--tls-client-ca", "GANTRY_TLS_CLIENT_CA", "(off)", "Enable mandatory client-certificate mTLS"],
                ["--require-mfa", "GANTRY_REQUIRE_MFA", "false", "Enforce MFA for admin & transfer approval actions"],
                ["--ism-password-policy", "GANTRY_ISM_PASSWORD_POLICY", "false", "Enforce AU ISM-0421 passphrase complexity"],
                ["--classification-preset", "GANTRY_CLASSIFICATION_PRESET", "tlp", "Marking scheme: tlp or au_pspf_ism"],
                ["--cdr-sandbox", "GANTRY_CDR_SANDBOX", "true", "Isolate CDR & parsers with seccomp-bpf + setrlimit"],
                ["--cookie-secure", "GANTRY_COOKIE_SECURE", "false", "Force Secure cookie attribute (auto-on under HTTPS)"],
                ["--icap-bind / --icap-policy", "GANTRY_ICAP_BIND / POLICY", "(off) / default", "RFC 3507 ICAP/ICAPS gateway listener & default policy"],
                ["--smtp-bind / --smtp-upstream", "GANTRY_SMTP_BIND / UPSTREAM", "(off)", "Native SMTP attachment sanitisation relay"],
                ["--api-rate-limit-rpm", "GANTRY_API_RATE_LIMIT_RPM", "600", "Per-principal API rate limit (0 disables)"],
                ["--verify-audit-log", "none", "false", "Verify SHA-256 hash chain over audit_log and exit"],
                ["--healthcheck", "none", "none", "Zero-dependency HTTP /readyz probe and exit"],
                ["--sandbox-selftest", "none", "false", "Verify kernel seccomp-bpf + rlimit lockdown and exit"]
              ]}
            ]
          }
        ]
      },
      {
        id: "supported-formats-matrix",
        title: "85-Format Deep CDR Support Matrix",
        summary: "Complete list of all 85 file extensions reconstructed natively by Gantry's pure-Rust CDR engine.",
        readTime: "3 min read",
        updated: "Dec 2026",
        keywords: "formats extensions 85 docx xlsx pptx pdf svg zip 7z ole2 msg epub images",
        sections: [
          {
            heading: "Supported Format Families",
            blocks: [
              { type: "table", headers: ["Family", "Count", "Supported Extensions", "Key Sanitisation Actions"], rows: [
                ["Modern & Legacy Office", "30", ".docx .docm .dotx .dotm .xlsx .xlsm .xltx .xltm .pptx .pptm .potx .potm .ppsx .ppsm .vsdx .vsdm .vstx .vstm .vssx .vssm .doc .dot .xls .xlt .ppt .pot .pps .msg .rtf .odt/.ods/.odp", "Strips VBA macros, external template/DDE links, ActiveX, OLE embeddings, customXML, metadata; converts macro-enabled formats safely."],
                ["PDF & Web / eBooks", "8", ".pdf .epub .html .htm .xhtml .xml .svg .svgz", "Deep lopdf object-graph rebuild; strips /JavaScript, /OpenAction, /Launch, /RichMedia, XFA, trailing polyglots; owner-lock & user-password decryption; strict DOM/SVG allowlist."],
                ["Recursive Archives", "19", ".zip .jar .apk .tar .tgz .tar.gz .gz .7z .bz2 .tbz .tbz2 .tar.bz2 .xz .txz .tar.xz .zst .tzst .tar.zst", "Zip-slip normalisation, symlink/exec stripping, decompression bomb caps, recursive inner CDR, optional user-password decryption for ZIP & 7z."],
                ["Raster Images", "16", ".png .jpg .jpeg .gif .webp .bmp .tif .tiff .ico .qoi .pnm .pbm .pgm .ppm .pam .tga", "Full pixel decode and clean re-encode stripping EXIF/XMP/IPTC/GPS metadata, ICC anomalies, and trailing polyglot payloads."],
                ["Mail, Calendar & Data", "12", ".eml .ics .ical .vcf .vcard .csv .tsv .json .txt .md .markdown .log", "Disarms MIME attachments, VALARM/URI triggers, CSV/TSV formula injection (=CMD|...), Trojan Source BiDi & invisible Unicode tags, ANSI escapes."]
              ]}
            ]
          }
        ]
      }
    ]
  },
  {
    id: "support-kb",
    title: "Support & Knowledge Base",
    description: "Frequently asked questions, common operational error resolutions, and release history.",
    icon: "lifebuoy",
    articles: [
      {
        id: "faq",
        title: "Frequently Asked Questions (FAQ)",
        summary: "Quick answers on licensing, air-gapped operation, password-protected files, single-binary architecture, and Australian procurement.",
        readTime: "4 min read",
        updated: "Dec 2026",
        keywords: "faq questions licensing air-gap password supply nation ipp",
        sections: [
          {
            heading: "Architecture & Operations",
            blocks: [
              { type: "p", text: "Does Gantry require any cloud connectivity or external databases? No. Gantry compiles into one standalone Rust executable with an embedded React UI and bundled SQLite WAL datastore. It operates 100% air-gapped with zero external dependencies." },
              { type: "p", text: "How does Gantry handle password-protected files? Owner-password-only PDFs are automatically decrypted and disarmed. User-password-protected PDFs, ZIPs, and 7z archives fail closed unless the user enters the password in Clean File / Submit / Transfers or supplies x-file-password via API; passwords exist only in RAM and are never logged or stored." },
              { type: "p", text: "Does Gantry flatten Office files or PDFs into images? No. Gantry performs structural specification-based reconstruction so Word tables, Excel formulas, and searchable PDF text stay editable (99.90% mean visual similarity)." },
              { type: "p", text: "Can Australian Government agencies procure Gantry directly? Yes. Yuma IT Pty Ltd is Supply Nation Certified in Canberra and eligible for direct-source procurement under the Commonwealth Indigenous Procurement Policy (IPP)." }
            ]
          }
        ]
      },
      {
        id: "troubleshooting",
        title: "Troubleshooting Runbook",
        summary: "Rapid diagnosis and fixes for CSRF/cookie issues, sandbox worker limits, encrypted file blocks, ICAP errors, and admin lockout.",
        readTime: "5 min read",
        updated: "Dec 2026",
        keywords: "troubleshooting error 403 429 9006 csrf cookie icap lockout pdf-encrypted",
        sections: [
          {
            heading: "Common Symptoms & Resolutions",
            blocks: [
              { type: "table", headers: ["Symptom", "Root Cause", "Resolution"], rows: [
                ["403 Cross-origin state-changing request rejected by CSRF protection", "Reverse proxy rewrites Host header so it no longer matches browser Origin.", "Forward original Host (proxy_set_header Host $http_host;) or whitelist origin in GANTRY_CORS_ORIGINS."],
                ["Login returns 200 then bounces back to Login screen", "GANTRY_COOKIE_SECURE=true set while browsing over plain http://.", "Access over HTTPS with X-Forwarded-Proto: https, or set GANTRY_COOKIE_SECURE=false for local HTTP labs only."],
                ["CDR blocks file with PDF-ENCRYPTED / ARCH-ENCRYPTED", "File requires a user open/archive password and none (or a wrong one) was supplied.", "Enter the document password in the optional File Password field (or x-file-password header) and retry."],
                ["CDR rejects huge document with Item ID 9006", "Sandboxed --cdr-worker hit 512 MiB RLIMIT_AS or timeout_secs + 5s CPU limit.", "Raise sys.timeout_secs / sys.max_input_bytes in Manage → Policies, or inspect RUST_LOG=gantry_server::cdr_sandbox=debug."],
                ["ICAP returns 503 or unexpected Disallowed", "Proxy exceeded 100 concurrent ICAP sessions or passed an unknown ?policy= name.", "Check GET /api/v4/system/icap and verify the ?policy= name exists under Manage → Policies."],
                ["403 Separation of duties violation", "Reviewer matches transfer submitter/sponsor or lacks approver role.", "Have a different user with approver or admin role review the quarantined item."],
                ["Admin account lockout (lost password or MFA)", "GANTRY_ADMIN_PASSWORD only seeds a fresh DB.", "Stop Gantry, back up gantry.db, start briefly on 127.0.0.1:8080 with GANTRY_NO_AUTH=true, rotate admin password / reset MFA, then restart with GANTRY_NO_AUTH=false."]
              ]}
            ]
          }
        ]
      },
      {
        id: "release-notes",
        title: "Release Notes (v0.1.x)",
        summary: "Highlights of the Gantry v0.1.x releases: 85-format pure-Rust Deep CDR, caller-supplied file password decryption, seccomp-bpf sandboxing, and cross-domain governance.",
        readTime: "2 min read",
        updated: "Jan 2027",
        keywords: "release notes changelog v0.1.4 v0.1.5",
        sections: [
          {
            heading: "v0.1.x Highlights",
            blocks: [
              { type: "list", items: [
                "85-extension pure-Rust Deep CDR engine with 100% unbiased threat disarm rate and 99.90% mean visual similarity.",
                "In-memory caller-supplied file password decryption for password-protected PDFs, ZIPs, and 7z archives across UI, REST API v4, and sandboxed workers.",
                "Kernel-enforced Linux seccomp-bpf + setrlimit sandboxing for both Deep CDR and all 5 untrusted triage parsers.",
                "AES-256-GCM encryption at rest, Ed25519 signed release receipts, SHA-256 tamper-evident audit chain (--verify-audit-log), native TLS 1.3 / mTLS.",
                "ICAP/ICAPS (:1344), native SMTP gateway (:2525), S3/SFTP/SMB/SharePoint MFT connectors, SIEM/TIP sinks, and 23-tool authenticated AI MCP server.",
                "Unified IBM Plex Sans typography across the embedded React 19 console and public Knowledge Centre."
              ]}
            ]
          }
        ]
      }
    ]
  }
];
