import { drizzle } from "drizzle-orm/mysql2";
import { sql } from "drizzle-orm";

const db = drizzle(process.env.DATABASE_URL);

const statements = [
  "CREATE TABLE IF NOT EXISTS link_entities (id int AUTO_INCREMENT NOT NULL, userId int NOT NULL, entityType enum('ip','email','username','domain','phone','hash') NOT NULL, entityValue varchar(512) NOT NULL, metadata json, source varchar(128), createdAt timestamp NOT NULL DEFAULT (now()), CONSTRAINT link_entities_id PRIMARY KEY(id))",
  "CREATE TABLE IF NOT EXISTS link_connections (id int AUTO_INCREMENT NOT NULL, userId int NOT NULL, sourceEntityId int NOT NULL, targetEntityId int NOT NULL, relationshipType varchar(128) NOT NULL, confidence float DEFAULT 0.5, evidence text, createdAt timestamp NOT NULL DEFAULT (now()), CONSTRAINT link_connections_id PRIMARY KEY(id))",
  "CREATE TABLE IF NOT EXISTS workflows (id int AUTO_INCREMENT NOT NULL, userId int NOT NULL, name varchar(256) NOT NULL, description text, status enum('idle','running','completed','failed','paused') NOT NULL DEFAULT 'idle', steps json, currentStep int DEFAULT 0, results json, createdAt timestamp NOT NULL DEFAULT (now()), updatedAt timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP, CONSTRAINT workflows_id PRIMARY KEY(id))",
  "CREATE TABLE IF NOT EXISTS geoip_results (id int AUTO_INCREMENT NOT NULL, userId int NOT NULL, ipAddress varchar(64) NOT NULL, country varchar(128), countryCode varchar(8), city varchar(256), region varchar(256), latitude float, longitude float, isp varchar(256), org varchar(256), asn varchar(64), isVpn boolean DEFAULT false, isTor boolean DEFAULT false, isProxy boolean DEFAULT false, threatLevel enum('none','low','medium','high','critical'), rawData json, createdAt timestamp NOT NULL DEFAULT (now()), CONSTRAINT geoip_results_id PRIMARY KEY(id))",
  "CREATE TABLE IF NOT EXISTS attack_paths (id int AUTO_INCREMENT NOT NULL, userId int NOT NULL, scanJobId int, name varchar(256) NOT NULL, target varchar(512) NOT NULL, pathData json, riskScore float, attackVector varchar(256), complexity enum('low','medium','high'), impact enum('low','medium','high','critical'), mitigations json, createdAt timestamp NOT NULL DEFAULT (now()), CONSTRAINT attack_paths_id PRIMARY KEY(id))"
];

for (const stmt of statements) {
  try {
    await db.execute(sql.raw(stmt));
    console.log("OK:", stmt.substring(0, 50));
  } catch (e) {
    console.error("ERR:", e.message);
  }
}
process.exit(0);
