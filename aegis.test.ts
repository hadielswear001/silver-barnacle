import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// ─── Mock DB helpers ──────────────────────────────────────────────────────────
vi.mock("./db", () => ({
  createScanJob: vi.fn().mockResolvedValue(1),
  updateScanJob: vi.fn().mockResolvedValue(undefined),
  getScanJobById: vi.fn().mockResolvedValue({
    id: 1, userId: 1, target: "192.168.1.1", tool: "nmap",
    status: "completed", riskScore: 45, createdAt: new Date(), updatedAt: new Date(),
  }),
  getScanJobsByUser: vi.fn().mockResolvedValue([]),
  createVulnerability: vi.fn().mockResolvedValue(1),
  getVulnerabilitiesByScan: vi.fn().mockResolvedValue([]),
  getVulnerabilitiesByUser: vi.fn().mockResolvedValue([]),
  updateVulnerability: vi.fn().mockResolvedValue(undefined),
  getVulnerabilityStats: vi.fn().mockResolvedValue({ critical: 0, high: 0, medium: 0, low: 0, info: 0 }),
  createOsintResult: vi.fn().mockResolvedValue(1),
  getOsintResultsByUser: vi.fn().mockResolvedValue([]),
  getPayloads: vi.fn().mockResolvedValue([]),
  createPayload: vi.fn().mockResolvedValue(1),
  seedBuiltInPayloads: vi.fn().mockResolvedValue(undefined),
  createReport: vi.fn().mockResolvedValue(1),
  getReportsByUser: vi.fn().mockResolvedValue([]),
  getReportById: vi.fn().mockResolvedValue(null),
  createAlert: vi.fn().mockResolvedValue(1),
  getAlertsByUser: vi.fn().mockResolvedValue([]),
  markAlertRead: vi.fn().mockResolvedValue(undefined),
  markAllAlertsRead: vi.fn().mockResolvedValue(undefined),
  saveChatMessage: vi.fn().mockResolvedValue(1),
  getChatHistory: vi.fn().mockResolvedValue([]),
  clearChatHistory: vi.fn().mockResolvedValue(undefined),
  createIosAnalysis: vi.fn().mockResolvedValue(1),
  getIosAnalysisByUser: vi.fn().mockResolvedValue([]),
  getDashboardStats: vi.fn().mockResolvedValue({
    totalScans: 0, completedScans: 0, totalVulns: 0,
    criticalVulns: 0, riskScore: 0, unreadAlerts: 0,
  }),
  upsertUser: vi.fn().mockResolvedValue(undefined),
  getUserByOpenId: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("./scanSimulator", () => ({
  simulateNmap: vi.fn().mockReturnValue({
    vulnerabilities: [],
    rawOutput: "Nmap scan report",
    riskScore: 30,
  }),
  simulateNuclei: vi.fn().mockReturnValue({
    vulnerabilities: [],
    rawOutput: "Nuclei scan report",
    riskScore: 20,
  }),
  simulateSqlmap: vi.fn().mockReturnValue({
    vulnerabilities: [],
    rawOutput: "SQLMap scan report",
    riskScore: 10,
  }),
  simulateSmartScan: vi.fn().mockReturnValue({
    vulnerabilities: [],
    rawOutput: "Smart scan report",
    riskScore: 25,
  }),
}));

vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn().mockResolvedValue({
    choices: [{ message: { content: "AI analysis complete. No critical issues found." } }],
  }),
}));

vi.mock("./storage", () => ({
  storagePut: vi.fn().mockResolvedValue({ url: "https://cdn.example.com/report.json", key: "report.json" }),
}));

// ─── Context factory ──────────────────────────────────────────────────────────
function createAuthContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-user-001",
      email: "security@aegis.ai",
      name: "Security Analyst",
      loginMethod: "manus",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

// ─── Auth Tests ───────────────────────────────────────────────────────────────
describe("auth", () => {
  it("returns current user from auth.me", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const user = await caller.auth.me();
    expect(user).toBeDefined();
    expect(user?.email).toBe("security@aegis.ai");
  });

  it("clears session cookie on logout", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result.success).toBe(true);
  });
});

// ─── Dashboard Tests ──────────────────────────────────────────────────────────
describe("dashboard", () => {
  it("returns dashboard stats", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const stats = await caller.dashboard.stats();
    expect(stats).toBeDefined();
    expect(stats).toHaveProperty("totalScans");
    expect(stats).toHaveProperty("riskScore");
  });

  it("returns recent scans list", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const scans = await caller.dashboard.recentScans();
    expect(Array.isArray(scans)).toBe(true);
  });

  it("returns vulnerability stats", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const stats = await caller.dashboard.vulnStats();
    expect(stats).toHaveProperty("critical");
    expect(stats).toHaveProperty("high");
  });
});

// ─── Scans Tests ──────────────────────────────────────────────────────────────
describe("scans", () => {
  it("rejects invalid target format", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.scans.create({ target: "'; DROP TABLE users; --", tool: "nmap" })
    ).rejects.toThrow();
  });

  it("accepts valid IP target for nmap scan", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.scans.create({ target: "192.168.1.1", tool: "nmap" });
    expect(result).toHaveProperty("jobId");
    expect(result.status).toBe("completed");
  });

  it("accepts valid domain target for nuclei scan", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.scans.create({ target: "example.com", tool: "nuclei" });
    expect(result).toHaveProperty("jobId");
  });

  it("accepts valid URL for sqlmap scan", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.scans.create({ target: "https://example.com/login", tool: "sqlmap" });
    expect(result).toHaveProperty("jobId");
  });

  it("returns list of scans", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const scans = await caller.scans.list();
    expect(Array.isArray(scans)).toBe(true);
  });
});

// ─── OSINT Tests ──────────────────────────────────────────────────────────────
describe("osint", () => {
  it("performs shodan search", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.osint.search({ source: "shodan", query: "192.168.1.1" });
    expect(result).toHaveProperty("id");
    expect(result).toHaveProperty("summary");
  });

  it("performs HIBP email check", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.osint.search({ source: "hibp", query: "test@example.com" });
    expect(result).toHaveProperty("riskLevel");
  });

  it("returns OSINT history", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const history = await caller.osint.history();
    expect(Array.isArray(history)).toBe(true);
  });
});

// ─── Alerts Tests ─────────────────────────────────────────────────────────────
describe("alerts", () => {
  it("returns alerts list", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const alerts = await caller.alerts.list();
    expect(Array.isArray(alerts)).toBe(true);
  });

  it("marks all alerts as read", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.alerts.markAllRead();
    expect(result.success).toBe(true);
  });
});

// ─── Payloads Tests ───────────────────────────────────────────────────────────
describe("payloads", () => {
  it("returns payload list", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const payloads = await caller.payloads.list({});
    expect(Array.isArray(payloads)).toBe(true);
  });

  it("creates custom payload", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.payloads.create({
      name: "Test XSS",
      category: "xss",
      payload: "<script>alert(1)</script>",
      description: "Basic XSS test",
      effectiveness: 70,
    });
    expect(result).toHaveProperty("id");
  });
});

// ─── Reports Tests ────────────────────────────────────────────────────────────
describe("reports", () => {
  it("returns reports list", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const reports = await caller.reports.list();
    expect(Array.isArray(reports)).toBe(true);
  });
});

// ─── iOS Analysis Tests ───────────────────────────────────────────────────────
describe("ios", () => {
  it("runs CVE check analysis", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.ios.analyze({
      analysisType: "cve_check",
      iosVersion: "17.4",
    });
    expect(result).toHaveProperty("findings");
    expect(result).toHaveProperty("riskScore");
    expect(Array.isArray(result.findings)).toBe(true);
  });

  it("runs TCC permissions analysis", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.ios.analyze({
      analysisType: "tcc_permissions",
      iosVersion: "18.2",
      targetApp: "TestApp",
    });
    expect(result).toHaveProperty("recommendations");
  });

  it("returns iOS analysis history", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const history = await caller.ios.history();
    expect(Array.isArray(history)).toBe(true);
  });
});

// ─── AI Engine Tests ──────────────────────────────────────────────────────────
describe("ai", () => {
  it("analyzes vulnerability with AI", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.ai.analyzeVulnerability({
      vulnId: 1,
      title: "SQL Injection",
      severity: "critical",
      type: "sqli",
      description: "User input not sanitized",
    });
    expect(result).toHaveProperty("explanation");
  });

  it("returns chat history", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const history = await caller.ai.chatHistory();
    expect(Array.isArray(history)).toBe(true);
  });

  it("clears chat history", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.ai.clearChat();
    expect(result.success).toBe(true);
  });
});
