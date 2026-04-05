import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const SQL = `
-- Create backup_codes table
CREATE TABLE IF NOT EXISTS backup_codes (
  id INT AUTO_INCREMENT NOT NULL PRIMARY KEY,
  userId INT NOT NULL,
  codeHash VARCHAR(255) NOT NULL,
  used BOOLEAN DEFAULT false,
  usedAt TIMESTAMP NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create login_attempts table
CREATE TABLE IF NOT EXISTS login_attempts (
  id INT AUTO_INCREMENT NOT NULL PRIMARY KEY,
  email VARCHAR(320) NOT NULL,
  ipAddress VARCHAR(64),
  userAgent TEXT,
  success BOOLEAN DEFAULT false,
  attemptedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create webauthn_credentials table
CREATE TABLE IF NOT EXISTS webauthn_credentials (
  id INT AUTO_INCREMENT NOT NULL PRIMARY KEY,
  userId INT NOT NULL,
  credentialId VARCHAR(512) NOT NULL UNIQUE,
  publicKey TEXT NOT NULL,
  counter INT DEFAULT 0,
  transports JSON,
  aaguid VARCHAR(64),
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Add authentication fields to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS passwordHash VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS isVerified BOOLEAN DEFAULT false;
ALTER TABLE users ADD COLUMN IF NOT EXISTS emailVerificationToken VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS emailVerificationExpiresAt TIMESTAMP NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS twoFaEnabled BOOLEAN DEFAULT false;
ALTER TABLE users ADD COLUMN IF NOT EXISTS twoFaSecretEncrypted VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS twoFaBackupCodesUsed JSON;
ALTER TABLE users ADD COLUMN IF NOT EXISTS lastLoginAt TIMESTAMP NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS loginAttempts INT DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS lockedUntil TIMESTAMP NULL;
`;

async function migrate() {
  try {
    const connection = await mysql.createConnection(process.env.DATABASE_URL);
    console.log('✅ Connected to database');

    // Split SQL by semicolon and execute each statement
    const statements = SQL.split(';').filter(s => s.trim());
    
    for (const statement of statements) {
      if (statement.trim()) {
        await connection.execute(statement);
        console.log('✅ Executed:', statement.substring(0, 50) + '...');
      }
    }

    await connection.end();
    console.log('✅ Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
}

migrate();
