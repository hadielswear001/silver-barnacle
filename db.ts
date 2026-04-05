import { eq, desc, and, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser, users,
  scanJobs, InsertScanJob, ScanJob,
  vulnerabilities, InsertVulnerability,
  osintResults, InsertOsintResult,
  payloads, InsertPayload,
  reports, InsertReport,
  alerts, InsertAlert,
  chatMessages, InsertChatMessage,
  iosAnalysis, InsertIosAnalysis,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── Users ────────────────────────────────────────────────────────────────────
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;
  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ─── Scan Jobs ────────────────────────────────────────────────────────────────
export async function createScanJob(data: InsertScanJob): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(scanJobs).values(data);
  return (result[0] as any).insertId;
}

export async function updateScanJob(id: number, data: Partial<ScanJob>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(scanJobs).set(data as any).where(eq(scanJobs.id, id));
}

export async function getScanJobById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(scanJobs).where(eq(scanJobs.id, id)).limit(1);
  return result[0];
}

export async function getScanJobsByUser(userId: number, limit = 20) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(scanJobs).where(eq(scanJobs.userId, userId)).orderBy(desc(scanJobs.createdAt)).limit(limit);
}

export async function getAllScanJobs(limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(scanJobs).orderBy(desc(scanJobs.createdAt)).limit(limit);
}

// ─── Vulnerabilities ──────────────────────────────────────────────────────────
export async function createVulnerability(data: InsertVulnerability): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(vulnerabilities).values(data);
  return (result[0] as any).insertId;
}

export async function getVulnerabilitiesByScan(scanJobId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(vulnerabilities).where(eq(vulnerabilities.scanJobId, scanJobId)).orderBy(desc(vulnerabilities.createdAt));
}

export async function getVulnerabilitiesByUser(userId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(vulnerabilities).where(eq(vulnerabilities.userId, userId)).orderBy(desc(vulnerabilities.createdAt)).limit(limit);
}

export async function updateVulnerability(id: number, data: Partial<InsertVulnerability>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(vulnerabilities).set(data as any).where(eq(vulnerabilities.id, id));
}

export async function getVulnerabilityStats(userId: number) {
  const db = await getDb();
  if (!db) return { critical: 0, high: 0, medium: 0, low: 0, info: 0, total: 0 };
  const rows = await db.select().from(vulnerabilities).where(and(eq(vulnerabilities.userId, userId), eq(vulnerabilities.isResolved, false)));
  const stats = { critical: 0, high: 0, medium: 0, low: 0, info: 0, total: rows.length };
  for (const r of rows) stats[r.severity]++;
  return stats;
}

// ─── OSINT Results ────────────────────────────────────────────────────────────
export async function createOsintResult(data: InsertOsintResult): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(osintResults).values(data);
  return (result[0] as any).insertId;
}

export async function getOsintResultsByUser(userId: number, limit = 30) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(osintResults).where(eq(osintResults.userId, userId)).orderBy(desc(osintResults.createdAt)).limit(limit);
}

// ─── Payloads ─────────────────────────────────────────────────────────────────
export async function createPayload(data: InsertPayload): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(payloads).values(data);
  return (result[0] as any).insertId;
}

export async function getPayloads(category?: string) {
  const db = await getDb();
  if (!db) return [];
  if (category) {
    return db.select().from(payloads).where(eq(payloads.category, category as any)).orderBy(desc(payloads.effectiveness));
  }
  return db.select().from(payloads).orderBy(desc(payloads.effectiveness));
}

export async function seedBuiltInPayloads() {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select().from(payloads).where(eq(payloads.isBuiltIn, true)).limit(1);
  if (existing.length > 0) return;
  const builtIn: InsertPayload[] = [
    { name: "XSS Basic Alert", category: "xss", payload: "<script>alert('XSS')</script>", description: "Basic XSS test", effectiveness: 60, isBuiltIn: true, tags: JSON.stringify(["basic", "reflected"]) },
    { name: "XSS SVG Bypass", category: "xss", payload: "<svg onload=alert(1)>", description: "SVG-based XSS bypass", effectiveness: 75, isBuiltIn: true, tags: JSON.stringify(["bypass", "svg"]) },
    { name: "XSS IMG onerror", category: "xss", payload: "<img src=x onerror=alert(document.cookie)>", description: "Cookie stealing via XSS", effectiveness: 80, isBuiltIn: true, tags: JSON.stringify(["cookie", "img"]) },
    { name: "SQL Auth Bypass", category: "sqli", payload: "' OR '1'='1", description: "Classic SQL auth bypass", effectiveness: 70, isBuiltIn: true, tags: JSON.stringify(["auth", "classic"]) },
    { name: "SQL UNION Select", category: "sqli", payload: "' UNION SELECT null,null,null--", description: "UNION-based injection", effectiveness: 75, isBuiltIn: true, tags: JSON.stringify(["union", "enumeration"]) },
    { name: "SQL Time-Based Blind", category: "sqli", payload: "'; WAITFOR DELAY '0:0:5'--", description: "Time-based blind SQLi", effectiveness: 65, isBuiltIn: true, tags: JSON.stringify(["blind", "time"]) },
    { name: "SSRF Localhost", category: "ssrf", payload: "http://127.0.0.1:80/", description: "SSRF to localhost", effectiveness: 70, isBuiltIn: true, tags: JSON.stringify(["internal", "localhost"]) },
    { name: "SSRF AWS Metadata", category: "ssrf", payload: "http://169.254.169.254/latest/meta-data/", description: "AWS metadata endpoint SSRF", effectiveness: 90, isBuiltIn: true, tags: JSON.stringify(["cloud", "aws", "critical"]) },
    { name: "LFI Path Traversal", category: "lfi", payload: "../../../../etc/passwd", description: "Linux path traversal", effectiveness: 65, isBuiltIn: true, tags: JSON.stringify(["linux", "traversal"]) },
    { name: "RCE Command Injection", category: "rce", payload: "; id; whoami", description: "Basic command injection", effectiveness: 80, isBuiltIn: true, tags: JSON.stringify(["linux", "injection"]) },
    { name: "XXE External Entity", category: "xxe", payload: '<?xml version="1.0"?><!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><foo>&xxe;</foo>', description: "XXE file read", effectiveness: 75, isBuiltIn: true, tags: JSON.stringify(["xml", "file-read"]) },
    { name: "SSTI Jinja2", category: "ssti", payload: "{{7*7}}", description: "Jinja2 template injection test", effectiveness: 70, isBuiltIn: true, tags: JSON.stringify(["python", "jinja2"]) },
  ];
  await db.insert(payloads).values(builtIn);
}

// ─── Reports ──────────────────────────────────────────────────────────────────
export async function createReport(data: InsertReport): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(reports).values(data);
  return (result[0] as any).insertId;
}

export async function getReportsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(reports).where(eq(reports.userId, userId)).orderBy(desc(reports.createdAt));
}

export async function getReportById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(reports).where(eq(reports.id, id)).limit(1);
  return result[0];
}

// ─── Alerts ───────────────────────────────────────────────────────────────────
export async function createAlert(data: InsertAlert): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(alerts).values(data);
  return (result[0] as any).insertId;
}

export async function getAlertsByUser(userId: number, limit = 30) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(alerts).where(eq(alerts.userId, userId)).orderBy(desc(alerts.createdAt)).limit(limit);
}

export async function markAlertRead(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(alerts).set({ isRead: true }).where(eq(alerts.id, id));
}

export async function markAllAlertsRead(userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(alerts).set({ isRead: true }).where(eq(alerts.userId, userId));
}

// ─── Chat Messages ────────────────────────────────────────────────────────────
export async function saveChatMessage(data: InsertChatMessage): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(chatMessages).values(data);
  return (result[0] as any).insertId;
}

export async function getChatHistory(userId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(chatMessages).where(eq(chatMessages.userId, userId)).orderBy(desc(chatMessages.createdAt)).limit(limit);
}

export async function clearChatHistory(userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(chatMessages).where(eq(chatMessages.userId, userId));
}

// ─── iOS Analysis ─────────────────────────────────────────────────────────────
export async function createIosAnalysis(data: InsertIosAnalysis): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(iosAnalysis).values(data);
  return (result[0] as any).insertId;
}

export async function getIosAnalysisByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(iosAnalysis).where(eq(iosAnalysis.userId, userId)).orderBy(desc(iosAnalysis.createdAt));
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────
export async function getDashboardStats(userId: number) {
  const db = await getDb();
  if (!db) return { totalScans: 0, activeAlerts: 0, resolvedVulns: 0, riskScore: 0 };
  const [scansRows, alertsRows, vulnRows] = await Promise.all([
    db.select().from(scanJobs).where(eq(scanJobs.userId, userId)),
    db.select().from(alerts).where(and(eq(alerts.userId, userId), eq(alerts.isRead, false))),
    db.select().from(vulnerabilities).where(eq(vulnerabilities.userId, userId)),
  ]);
  const criticalCount = vulnRows.filter(v => v.severity === 'critical' && !v.isResolved).length;
  const highCount = vulnRows.filter(v => v.severity === 'high' && !v.isResolved).length;
  const mediumCount = vulnRows.filter(v => v.severity === 'medium' && !v.isResolved).length;
  const riskScore = Math.min(100, criticalCount * 25 + highCount * 10 + mediumCount * 3);
  return {
    totalScans: scansRows.length,
    activeAlerts: alertsRows.length,
    resolvedVulns: vulnRows.filter(v => v.isResolved).length,
    riskScore,
    criticalVulns: criticalCount,
    highVulns: highCount,
    mediumVulns: mediumCount,
  };
}

// ─── Link Analysis ───────────────────────────────────────────────────────────
import {
  linkEntities, InsertLinkEntity,
  linkConnections, InsertLinkConnection,
  workflows, InsertWorkflow,
  geoipResults, InsertGeoipResult,
  attackPaths, InsertAttackPath,
} from "../drizzle/schema";

export async function createLinkEntity(data: InsertLinkEntity): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(linkEntities).values(data);
  return (result[0] as any).insertId;
}

export async function getLinkEntitiesByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(linkEntities).where(eq(linkEntities.userId, userId)).orderBy(desc(linkEntities.createdAt));
}

export async function deleteLinkEntity(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(linkConnections).where(
    sql`${linkConnections.sourceEntityId} = ${id} OR ${linkConnections.targetEntityId} = ${id}`
  );
  await db.delete(linkEntities).where(eq(linkEntities.id, id));
}

export async function createLinkConnection(data: InsertLinkConnection): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(linkConnections).values(data);
  return (result[0] as any).insertId;
}

export async function getLinkConnectionsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(linkConnections).where(eq(linkConnections.userId, userId)).orderBy(desc(linkConnections.createdAt));
}

export async function deleteLinkConnection(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(linkConnections).where(eq(linkConnections.id, id));
}

// ─── Workflows (Orchestrator) ────────────────────────────────────────────────
export async function createWorkflow(data: InsertWorkflow): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(workflows).values(data);
  return (result[0] as any).insertId;
}

export async function getWorkflowsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(workflows).where(eq(workflows.userId, userId)).orderBy(desc(workflows.createdAt));
}

export async function getWorkflowById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(workflows).where(eq(workflows.id, id)).limit(1);
  return result[0];
}

export async function updateWorkflow(id: number, data: Partial<InsertWorkflow>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(workflows).set(data as any).where(eq(workflows.id, id));
}

// ─── Geo-IP Intelligence ─────────────────────────────────────────────────────
export async function createGeoipResult(data: InsertGeoipResult): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(geoipResults).values(data);
  return (result[0] as any).insertId;
}

export async function getGeoipResultsByUser(userId: number, limit = 30) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(geoipResults).where(eq(geoipResults.userId, userId)).orderBy(desc(geoipResults.createdAt)).limit(limit);
}

// ─── Attack Paths ────────────────────────────────────────────────────────────
export async function createAttackPath(data: InsertAttackPath): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(attackPaths).values(data);
  return (result[0] as any).insertId;
}

export async function getAttackPathsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(attackPaths).where(eq(attackPaths.userId, userId)).orderBy(desc(attackPaths.createdAt));
}

export async function getAttackPathsByScan(scanJobId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(attackPaths).where(eq(attackPaths.scanJobId, scanJobId));
}


// ─── Authentication ───────────────────────────────────────────────────────────
import {
  backupCodes, InsertBackupCode,
  webauthnCredentials, InsertWebauthnCredential,
  loginAttempts, InsertLoginAttempt,
} from "../drizzle/schema";

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result[0];
}

export async function updateUserPassword(userId: number, passwordHash: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set({ passwordHash }).where(eq(users.id, userId));
}

export async function updateUserTwoFa(userId: number, twoFaEnabled: boolean, twoFaSecretEncrypted?: string) {
  const db = await getDb();
  if (!db) return;
  const data: any = { twoFaEnabled };
  if (twoFaSecretEncrypted) data.twoFaSecretEncrypted = twoFaSecretEncrypted;
  await db.update(users).set(data).where(eq(users.id, userId));
}

export async function createBackupCode(data: InsertBackupCode): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(backupCodes).values(data);
  return (result[0] as any).insertId;
}

export async function getBackupCodesByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(backupCodes).where(eq(backupCodes.userId, userId));
}

export async function markBackupCodeUsed(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(backupCodes).set({ used: true, usedAt: new Date() }).where(eq(backupCodes.id, id));
}

export async function createWebauthnCredential(data: InsertWebauthnCredential): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(webauthnCredentials).values(data);
  return (result[0] as any).insertId;
}

export async function getWebauthnCredentialsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(webauthnCredentials).where(eq(webauthnCredentials.userId, userId));
}

export async function getWebauthnCredentialById(credentialId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(webauthnCredentials).where(eq(webauthnCredentials.credentialId, credentialId)).limit(1);
  return result[0];
}

export async function updateWebauthnCounter(id: number, counter: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(webauthnCredentials).set({ counter }).where(eq(webauthnCredentials.id, id));
}

export async function createLoginAttempt(data: InsertLoginAttempt): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(loginAttempts).values(data);
  return (result[0] as any).insertId;
}

export async function getRecentLoginAttempts(email: string, minutesBack = 15) {
  const db = await getDb();
  if (!db) return [];
  const cutoffTime = new Date(Date.now() - minutesBack * 60 * 1000);
  return db.select().from(loginAttempts).where(
    and(eq(loginAttempts.email, email), sql`${loginAttempts.attemptedAt} > ${cutoffTime}`)
  );
}

export async function recordLoginAttempt(email: string, ipAddress: string | undefined, userAgent: string | undefined, success: boolean) {
  return createLoginAttempt({
    email,
    ipAddress: ipAddress || '',
    userAgent: userAgent || '',
    success,
    attemptedAt: new Date(),
  });
}

export async function updateUserLoginAttempts(userId: number, attempts: number, lockedUntil?: Date) {
  const db = await getDb();
  if (!db) return;
  const data: any = { loginAttempts: attempts };
  if (lockedUntil) data.lockedUntil = lockedUntil;
  await db.update(users).set(data).where(eq(users.id, userId));
}

export async function resetUserLoginAttempts(userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set({ loginAttempts: 0, lockedUntil: null }).where(eq(users.id, userId));
}

export async function updateUserLastLogin(userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, userId));
}
