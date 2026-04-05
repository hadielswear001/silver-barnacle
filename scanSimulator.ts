/**
 * Secure Scan Simulator
 * Simulates Nmap, Nuclei, and SQLMap outputs for authorized testing.
 * All executions are sandboxed - no real OS commands are run.
 */

export interface ScanResult {
  rawOutput: string;
  vulnerabilities: SimulatedVuln[];
  riskScore: number;
  duration: number;
}

export interface SimulatedVuln {
  title: string;
  type: string;
  severity: "info" | "low" | "medium" | "high" | "critical";
  description: string;
  impact: string;
  evidence: string;
  port?: number;
  service?: string;
  cveId?: string;
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// ─── Nmap Simulator ───────────────────────────────────────────────────────────
export function simulateNmap(target: string, options: Record<string, unknown> = {}): ScanResult {
  const ports = [
    { port: 22, service: "ssh", version: "OpenSSH 7.4" },
    { port: 80, service: "http", version: "Apache httpd 2.4.6" },
    { port: 443, service: "https", version: "nginx 1.18.0" },
    { port: 3306, service: "mysql", version: "MySQL 5.7.34" },
    { port: 8080, service: "http-proxy", version: "Jetty 9.4.43" },
    { port: 21, service: "ftp", version: "vsftpd 3.0.3" },
    { port: 25, service: "smtp", version: "Postfix smtpd" },
    { port: 6379, service: "redis", version: "Redis 6.2.6" },
  ];

  const openPorts = ports.filter(() => Math.random() > 0.4);
  const startTime = Date.now();

  let rawOutput = `Starting Nmap 7.94 ( https://nmap.org ) at ${new Date().toISOString()}\n`;
  rawOutput += `Nmap scan report for ${target}\n`;
  rawOutput += `Host is up (0.0${randomInt(10, 99)}s latency).\n\n`;
  rawOutput += `PORT      STATE  SERVICE      VERSION\n`;

  const vulns: SimulatedVuln[] = [];

  for (const p of openPorts) {
    rawOutput += `${p.port}/tcp  open   ${p.service.padEnd(12)} ${p.version}\n`;

    // Generate vulnerabilities based on service
    if (p.service === "ssh" && p.version.includes("7.4")) {
      vulns.push({
        title: "SSH Weak Version Detected",
        type: "Outdated Software",
        severity: "medium",
        description: "OpenSSH 7.4 is outdated and vulnerable to several CVEs.",
        impact: "Potential unauthorized access via known exploits in older SSH versions.",
        evidence: `Port ${p.port}/tcp - ${p.version}`,
        port: p.port,
        service: p.service,
        cveId: "CVE-2018-15473",
      });
    }
    if (p.service === "ftp") {
      vulns.push({
        title: "FTP Service Exposed",
        type: "Insecure Protocol",
        severity: "high",
        description: "FTP transmits credentials in plaintext over the network.",
        impact: "Credentials can be intercepted via network sniffing attacks.",
        evidence: `Port ${p.port}/tcp - ${p.version}`,
        port: p.port,
        service: p.service,
      });
    }
    if (p.service === "mysql") {
      vulns.push({
        title: "MySQL Port Exposed to Network",
        type: "Misconfiguration",
        severity: "critical",
        description: "MySQL database port is publicly accessible.",
        impact: "Direct database access attempts possible. Brute force and data exfiltration risk.",
        evidence: `Port ${p.port}/tcp - ${p.version}`,
        port: p.port,
        service: p.service,
        cveId: "CVE-2012-2122",
      });
    }
    if (p.service === "redis") {
      vulns.push({
        title: "Redis Exposed Without Authentication",
        type: "Missing Authentication",
        severity: "critical",
        description: "Redis instance is accessible without authentication.",
        impact: "Full read/write access to Redis data. Can be used for RCE via config manipulation.",
        evidence: `Port ${p.port}/tcp - ${p.version}`,
        port: p.port,
        service: p.service,
        cveId: "CVE-2022-0543",
      });
    }
    if (p.service === "http" || p.service === "http-proxy") {
      vulns.push({
        title: "HTTP Service Without TLS",
        type: "Insecure Transport",
        severity: "medium",
        description: "Web service running over unencrypted HTTP.",
        impact: "Traffic can be intercepted. Credentials and session tokens exposed.",
        evidence: `Port ${p.port}/tcp - ${p.version}`,
        port: p.port,
        service: p.service,
      });
    }
  }

  rawOutput += `\nService detection performed.\n`;
  rawOutput += `Nmap done: 1 IP address (1 host up) scanned in ${randomInt(5, 30)}.${randomInt(10, 99)} seconds\n`;

  const riskScore = Math.min(100, vulns.reduce((acc, v) => {
    const weights = { critical: 25, high: 15, medium: 8, low: 3, info: 1 };
    return acc + (weights[v.severity] || 0);
  }, 0));

  return { rawOutput, vulnerabilities: vulns, riskScore, duration: Date.now() - startTime };
}

// ─── Nuclei Simulator ─────────────────────────────────────────────────────────
export function simulateNuclei(target: string, options: Record<string, unknown> = {}): ScanResult {
  const startTime = Date.now();
  const templates = [
    {
      title: "Missing Security Headers",
      type: "HTTP Security",
      severity: "medium" as const,
      description: "HTTP response missing critical security headers: X-Frame-Options, X-Content-Type-Options, CSP.",
      impact: "Increases risk of clickjacking, MIME sniffing, and XSS attacks.",
      evidence: `GET ${target}/ HTTP/1.1 - Missing: X-Frame-Options, Content-Security-Policy`,
    },
    {
      title: "SSL/TLS Weak Cipher Suite",
      type: "Cryptography",
      severity: "high" as const,
      description: "Server supports weak TLS cipher suites (RC4, DES, 3DES).",
      impact: "Encrypted traffic can be decrypted by attackers using BEAST/POODLE attacks.",
      evidence: `TLS handshake revealed: TLS_RSA_WITH_RC4_128_SHA`,
      cveId: "CVE-2015-2808",
    },
    {
      title: "Directory Listing Enabled",
      type: "Information Disclosure",
      severity: "medium" as const,
      description: "Web server has directory listing enabled, exposing file structure.",
      impact: "Attackers can enumerate files and discover sensitive configuration files.",
      evidence: `GET /uploads/ HTTP/1.1 - Response: 200 OK with directory listing`,
    },
    {
      title: "Exposed .git Directory",
      type: "Information Disclosure",
      severity: "high" as const,
      description: "Git repository directory is publicly accessible.",
      impact: "Source code, credentials, and configuration files can be extracted.",
      evidence: `GET /.git/config HTTP/1.1 - Response: 200 OK`,
    },
    {
      title: "Default Credentials Active",
      type: "Authentication",
      severity: "critical" as const,
      description: "Application is using default admin credentials.",
      impact: "Full administrative access possible without any exploitation.",
      evidence: `POST /admin/login - admin:admin returned 200 OK with session token`,
    },
    {
      title: "Reflected XSS Vulnerability",
      type: "Cross-Site Scripting",
      severity: "high" as const,
      description: "User input reflected in response without proper sanitization.",
      impact: "Attackers can execute arbitrary JavaScript in victim's browser.",
      evidence: `GET /search?q=<script>alert(1)</script> - Payload reflected in response`,
      cveId: "CWE-79",
    },
  ];

  const found = templates.filter(() => Math.random() > 0.35);
  let rawOutput = `[INF] Current nuclei version: v3.1.0\n`;
  rawOutput += `[INF] Target: ${target}\n`;
  rawOutput += `[INF] Templates loaded: 847\n\n`;

  for (const t of found) {
    const severity = t.severity.toUpperCase();
    rawOutput += `[${severity}] [${t.type.toLowerCase().replace(/ /g, '-')}] ${target} [${t.title}]\n`;
  }

  rawOutput += `\n[INF] Scan completed in ${randomInt(15, 120)}s\n`;
  rawOutput += `[INF] Found ${found.length} vulnerabilities\n`;

  const riskScore = Math.min(100, found.reduce((acc, v) => {
    const weights = { critical: 25, high: 15, medium: 8, low: 3, info: 1 };
    return acc + (weights[v.severity] || 0);
  }, 0));

  return { rawOutput, vulnerabilities: found, riskScore, duration: Date.now() - startTime };
}

// ─── SQLMap Simulator ─────────────────────────────────────────────────────────
export function simulateSqlmap(target: string, options: Record<string, unknown> = {}): ScanResult {
  const startTime = Date.now();
  const injectionTypes = [
    { type: "Boolean-based blind", param: "id", payload: "AND 1=1" },
    { type: "Time-based blind", param: "user", payload: "AND SLEEP(5)" },
    { type: "UNION query", param: "search", payload: "UNION SELECT NULL,NULL,NULL--" },
    { type: "Error-based", param: "cat", payload: "AND EXTRACTVALUE(1,CONCAT(0x7e,VERSION()))" },
  ];

  const found = injectionTypes.filter(() => Math.random() > 0.5);
  let rawOutput = `        ___\n       __H__\n ___ ___[,]_____ ___ ___  {1.7.12#stable}\n`;
  rawOutput += `|_ -| . [(]     | .'| . |\n`;
  rawOutput += `|___|_  [)]_|_|_|__,|  _|\n`;
  rawOutput += `      |_|V...       |_|   https://sqlmap.org\n\n`;
  rawOutput += `[*] starting @ ${new Date().toISOString()}\n\n`;
  rawOutput += `[INFO] testing connection to the target URL\n`;
  rawOutput += `[INFO] testing if the target URL content is stable\n`;
  rawOutput += `[INFO] target URL content is stable\n`;
  rawOutput += `[INFO] testing if GET parameter 'id' is dynamic\n`;

  const vulns: SimulatedVuln[] = [];

  if (found.length > 0) {
    rawOutput += `[WARNING] GET parameter 'id' appears to be '${found[0].type}' injectable\n`;
    for (const inj of found) {
      rawOutput += `[INFO] ${inj.type} injection confirmed on parameter '${inj.param}'\n`;
      vulns.push({
        title: `SQL Injection (${inj.type})`,
        type: "SQL Injection",
        severity: "critical",
        description: `${inj.type} SQL injection found in parameter '${inj.param}'.`,
        impact: "Full database access, authentication bypass, potential OS command execution.",
        evidence: `Parameter: ${inj.param} | Payload: ${inj.payload}`,
        cveId: "CWE-89",
      });
    }
    rawOutput += `\n[INFO] fetched data logged to text files under '/tmp/sqlmap/'\n`;
  } else {
    rawOutput += `[INFO] target URL does not appear to be injectable\n`;
    rawOutput += `[INFO] all tested parameters do not appear to be injectable\n`;
  }

  rawOutput += `[*] ending @ ${new Date().toISOString()}\n`;

  const riskScore = vulns.length > 0 ? Math.min(100, vulns.length * 30) : 0;
  return { rawOutput, vulnerabilities: vulns, riskScore, duration: Date.now() - startTime };
}

// ─── Smart Scan (AI-driven) ───────────────────────────────────────────────────
export function simulateSmartScan(target: string): ScanResult {
  const nmap = simulateNmap(target);
  const nuclei = simulateNuclei(target);
  const sqlmap = simulateSqlmap(target);

  const allVulns = [...nmap.vulnerabilities, ...nuclei.vulnerabilities, ...sqlmap.vulnerabilities];
  const rawOutput = `=== SMART SCAN MODE - AI-Driven Multi-Tool Analysis ===\n\n` +
    `[Phase 1: Network Discovery]\n${nmap.rawOutput}\n\n` +
    `[Phase 2: Vulnerability Templates]\n${nuclei.rawOutput}\n\n` +
    `[Phase 3: Injection Analysis]\n${sqlmap.rawOutput}`;

  const riskScore = Math.min(100, Math.max(nmap.riskScore, nuclei.riskScore, sqlmap.riskScore));
  return { rawOutput, vulnerabilities: allVulns, riskScore, duration: nmap.duration + nuclei.duration + sqlmap.duration };
}
