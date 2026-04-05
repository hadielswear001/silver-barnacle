import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  json,
  boolean,
  float,
} from "drizzle-orm/mysql-core";

// ─── Users ────────────────────────────────────────────────────────────────────
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  // New authentication fields
  passwordHash: varchar("passwordHash", { length: 255 }),
  isVerified: boolean("isVerified").default(false),
  emailVerificationToken: varchar("emailVerificationToken", { length: 255 }),
  emailVerificationExpiresAt: timestamp("emailVerificationExpiresAt"),
  twoFaEnabled: boolean("twoFaEnabled").default(false),
  twoFaSecretEncrypted: varchar("twoFaSecretEncrypted", { length: 255 }),
  twoFaBackupCodesUsed: json("twoFaBackupCodesUsed"),
  lastLoginAt: timestamp("lastLoginAt"),
  loginAttempts: int("loginAttempts").default(0),
  lockedUntil: timestamp("lockedUntil"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Scan Jobs ────────────────────────────────────────────────────────────────
export const scanJobs = mysqlTable("scan_jobs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  target: varchar("target", { length: 512 }).notNull(),
  tool: mysqlEnum("tool", ["nmap", "nuclei", "sqlmap", "smart"]).notNull(),
  status: mysqlEnum("status", ["pending", "running", "completed", "failed"]).default("pending").notNull(),
  options: json("options"),
  rawOutput: text("rawOutput"),
  riskScore: float("riskScore"),
  startedAt: timestamp("startedAt"),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ScanJob = typeof scanJobs.$inferSelect;
export type InsertScanJob = typeof scanJobs.$inferInsert;

// ─── Vulnerabilities ──────────────────────────────────────────────────────────
export const vulnerabilities = mysqlTable("vulnerabilities", {
  id: int("id").autoincrement().primaryKey(),
  scanJobId: int("scanJobId").notNull(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 512 }).notNull(),
  type: varchar("type", { length: 128 }),
  severity: mysqlEnum("severity", ["info", "low", "medium", "high", "critical"]).notNull(),
  description: text("description"),
  impact: text("impact"),
  aiExplanation: text("aiExplanation"),
  aiRecommendation: text("aiRecommendation"),
  cveId: varchar("cveId", { length: 64 }),
  port: int("port"),
  service: varchar("service", { length: 128 }),
  evidence: text("evidence"),
  isResolved: boolean("isResolved").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Vulnerability = typeof vulnerabilities.$inferSelect;
export type InsertVulnerability = typeof vulnerabilities.$inferInsert;

// ─── OSINT Results ────────────────────────────────────────────────────────────
export const osintResults = mysqlTable("osint_results", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  source: mysqlEnum("source", ["shodan", "hibp", "intelx", "dehashed", "censys", "virustotal", "whois", "dns", "cve"]).notNull(),
  query: varchar("query", { length: 512 }).notNull(),
  resultData: json("resultData"),
  summary: text("summary"),
  riskLevel: mysqlEnum("riskLevel", ["none", "low", "medium", "high", "critical"]),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type OsintResult = typeof osintResults.$inferSelect;
export type InsertOsintResult = typeof osintResults.$inferInsert;

// ─── Payloads ─────────────────────────────────────────────────────────────────
export const payloads = mysqlTable("payloads", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"),
  name: varchar("name", { length: 256 }).notNull(),
  category: mysqlEnum("category", ["xss", "sqli", "ssrf", "rce", "lfi", "xxe", "csrf", "idor", "ssti", "custom"]).notNull(),
  payload: text("payload").notNull(),
  description: text("description"),
  effectiveness: int("effectiveness").default(50),
  tags: json("tags"),
  isBuiltIn: boolean("isBuiltIn").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Payload = typeof payloads.$inferSelect;
export type InsertPayload = typeof payloads.$inferInsert;

// ─── Reports ──────────────────────────────────────────────────────────────────
export const reports = mysqlTable("reports", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 512 }).notNull(),
  scanJobId: int("scanJobId"),
  format: mysqlEnum("format", ["pdf", "json"]).notNull(),
  s3Key: varchar("s3Key", { length: 1024 }),
  s3Url: text("s3Url"),
  riskScore: float("riskScore"),
  summary: text("summary"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Report = typeof reports.$inferSelect;
export type InsertReport = typeof reports.$inferInsert;

// ─── Alerts ───────────────────────────────────────────────────────────────────
export const alerts = mysqlTable("alerts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: mysqlEnum("type", ["anomaly", "attack_pattern", "suspicious_input", "scan_complete", "critical_vuln"]).notNull(),
  severity: mysqlEnum("severity", ["low", "medium", "high", "critical"]).notNull(),
  title: varchar("title", { length: 512 }).notNull(),
  message: text("message"),
  metadata: json("metadata"),
  isRead: boolean("isRead").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Alert = typeof alerts.$inferSelect;
export type InsertAlert = typeof alerts.$inferInsert;

// ─── Chat Messages ────────────────────────────────────────────────────────────
export const chatMessages = mysqlTable("chat_messages", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  role: mysqlEnum("role", ["user", "assistant"]).notNull(),
  content: text("content").notNull(),
  contextScanId: int("contextScanId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = typeof chatMessages.$inferInsert;

// ─── iOS Security Analysis ────────────────────────────────────────────────────
export const iosAnalysis = mysqlTable("ios_analysis", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  targetApp: varchar("targetApp", { length: 256 }),
  iosVersion: varchar("iosVersion", { length: 32 }),
  analysisType: mysqlEnum("analysisType", ["tcc_permissions", "cve_check", "shortcut_analysis", "security_config"]).notNull(),
  findings: json("findings"),
  riskScore: float("riskScore"),
  recommendations: text("recommendations"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type IosAnalysis = typeof iosAnalysis.$inferSelect;
export type InsertIosAnalysis = typeof iosAnalysis.$inferInsert;

// ─── Link Entities (Identity & Data Correlation) ─────────────────────────────
export const linkEntities = mysqlTable("link_entities", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  entityType: mysqlEnum("entityType", ["ip", "email", "username", "domain", "phone", "hash"]).notNull(),
  entityValue: varchar("entityValue", { length: 512 }).notNull(),
  metadata: json("metadata"),
  source: varchar("source", { length: 128 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type LinkEntity = typeof linkEntities.$inferSelect;
export type InsertLinkEntity = typeof linkEntities.$inferInsert;

// ─── Link Connections (Relationships between entities) ───────────────────────
export const linkConnections = mysqlTable("link_connections", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  sourceEntityId: int("sourceEntityId").notNull(),
  targetEntityId: int("targetEntityId").notNull(),
  relationshipType: varchar("relationshipType", { length: 128 }).notNull(),
  confidence: float("confidence").default(0.5),
  evidence: text("evidence"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type LinkConnection = typeof linkConnections.$inferSelect;
export type InsertLinkConnection = typeof linkConnections.$inferInsert;

// ─── Workflows (Orchestrator) ────────────────────────────────────────────────
export const workflows = mysqlTable("workflows", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 256 }).notNull(),
  description: text("description"),
  status: mysqlEnum("status", ["idle", "running", "completed", "failed", "paused"]).default("idle").notNull(),
  steps: json("steps"),
  currentStep: int("currentStep").default(0),
  results: json("results"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Workflow = typeof workflows.$inferSelect;
export type InsertWorkflow = typeof workflows.$inferInsert;

// ─── Geo-IP Results ──────────────────────────────────────────────────────────
export const geoipResults = mysqlTable("geoip_results", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  ipAddress: varchar("ipAddress", { length: 64 }).notNull(),
  country: varchar("country", { length: 128 }),
  countryCode: varchar("countryCode", { length: 8 }),
  city: varchar("city", { length: 256 }),
  region: varchar("region", { length: 256 }),
  latitude: float("latitude"),
  longitude: float("longitude"),
  isp: varchar("isp", { length: 256 }),
  org: varchar("org", { length: 256 }),
  asn: varchar("asn", { length: 64 }),
  isVpn: boolean("isVpn").default(false),
  isTor: boolean("isTor").default(false),
  isProxy: boolean("isProxy").default(false),
  threatLevel: mysqlEnum("threatLevel", ["none", "low", "medium", "high", "critical"]),
  rawData: json("rawData"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type GeoipResult = typeof geoipResults.$inferSelect;
export type InsertGeoipResult = typeof geoipResults.$inferInsert;

// ─── Attack Paths ────────────────────────────────────────────────────────────
export const attackPaths = mysqlTable("attack_paths", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  scanJobId: int("scanJobId"),
  name: varchar("name", { length: 256 }).notNull(),
  target: varchar("target", { length: 512 }).notNull(),
  pathData: json("pathData"),
  riskScore: float("riskScore"),
  attackVector: varchar("attackVector", { length: 256 }),
  complexity: mysqlEnum("complexity", ["low", "medium", "high"]),
  impact: mysqlEnum("impact", ["low", "medium", "high", "critical"]),
  mitigations: json("mitigations"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AttackPath = typeof attackPaths.$inferSelect;
export type InsertAttackPath = typeof attackPaths.$inferInsert;


// ─── Backup Codes ────────────────────────────────────────────────────────────
export const backupCodes = mysqlTable("backup_codes", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  codeHash: varchar("codeHash", { length: 255 }).notNull(),
  used: boolean("used").default(false),
  usedAt: timestamp("usedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type BackupCode = typeof backupCodes.$inferSelect;
export type InsertBackupCode = typeof backupCodes.$inferInsert;

// ─── WebAuthn Credentials ────────────────────────────────────────────────────
export const webauthnCredentials = mysqlTable("webauthn_credentials", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  credentialId: varchar("credentialId", { length: 512 }).notNull().unique(),
  publicKey: text("publicKey").notNull(),
  counter: int("counter").default(0),
  transports: json("transports"),
  aaguid: varchar("aaguid", { length: 64 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type WebauthnCredential = typeof webauthnCredentials.$inferSelect;
export type InsertWebauthnCredential = typeof webauthnCredentials.$inferInsert;

// ─── Login Attempts ──────────────────────────────────────────────────────────
export const loginAttempts = mysqlTable("login_attempts", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull(),
  ipAddress: varchar("ipAddress", { length: 64 }),
  userAgent: text("userAgent"),
  success: boolean("success").default(false),
  attemptedAt: timestamp("attemptedAt").defaultNow().notNull(),
});

export type LoginAttempt = typeof loginAttempts.$inferSelect;
export type InsertLoginAttempt = typeof loginAttempts.$inferInsert;
