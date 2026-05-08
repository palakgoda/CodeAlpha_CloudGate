import crypto from 'crypto';
import { NextFunction, Request, Response } from 'express';

// AES-256-GCM Configuration
const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;
const SALT_LENGTH = 16;
const TAG_LENGTH = 16;
const KEY_LENGTH = 32;
const ITERATIONS = 100000;

const SECRET_KEY = process.env.SECRET_KEY || 'default-secret-key-32-chars-long-!!!';

/**
 * AES-256-GCM Encryption Engine
 * Rationale: GCM provides both confidentiality and authenticity.
 */
export class EncryptionEngine {
  private static deriveKey(salt: Buffer) {
    return crypto.pbkdf2Sync(SECRET_KEY, salt, ITERATIONS, KEY_LENGTH, 'sha256');
  }

  static encrypt(text: string): string {
    const salt = crypto.randomBytes(SALT_LENGTH);
    const iv = crypto.randomBytes(IV_LENGTH);
    const key = this.deriveKey(salt);
    
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const tag = cipher.getAuthTag();
    
    // Return combined payload: salt.iv.authTag.encryptedData
    return `${salt.toString('hex')}.${iv.toString('hex')}.${tag.toString('hex')}.${encrypted}`;
  }

  static decrypt(payload: string): string {
    try {
      const [saltHex, ivHex, tagHex, encryptedHex] = payload.split('.');
      const salt = Buffer.from(saltHex, 'hex');
      const iv = Buffer.from(ivHex, 'hex');
      const tag = Buffer.from(tagHex, 'hex');
      const key = this.deriveKey(salt);
      
      const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
      decipher.setAuthTag(tag);
      
      let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      return decrypted;
    } catch (error) {
      throw new Error('Decryption failed: Invalid payload or signature');
    }
  }
}

/**
 * Layer 1: SQL Injection Whitelist Validator
 * Rationale: Intercept common SQLi patterns at the perimeter before DB processing.
 */
const SQLI_BLACK_LIST = [
  /UNION\s+SELECT/i,
  /OR\s+['"]?\d+['"]?\s*=\s*['"]?\d+['"]?/i, // OR 1=1
  /DROP\s+TABLE/i,
  /INSERT\s+INTO/i,
  /--/i, // SQL comments
  /;\s*$/i // Statement terminators
];

export const sqliValidatorMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const checkValue = (val: any): boolean => {
    if (typeof val === 'string') {
      return SQLI_BLACK_LIST.some(pattern => pattern.test(val));
    }
    if (typeof val === 'object' && val !== null) {
      return Object.values(val).some(v => checkValue(v));
    }
    return false;
  };

  const hasSqli = checkValue(req.body) || checkValue(req.query) || checkValue(req.params);

  if (hasSqli) {
    console.warn(`[SECURITY ALERT] SQLi pattern detected from IP: ${req.ip}`);
    return res.status(403).json({
      error: 'Security Breach Detected',
      code: 'SQLI_INTERCEPTED',
      message: 'Input contains forbidden structures.'
    });
  }
  next();
};

/**
 * Capability Code Middleware
 * Rationale: Verify encrypted capability tokens in headers.
 */
export const capabilityAuthMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const capabilityHeader = req.headers['x-capability-code'];

  if (!capabilityHeader || typeof capabilityHeader !== 'string') {
    return res.status(401).json({ error: 'Missing Capability Code' });
  }

  try {
    const decrypted = EncryptionEngine.decrypt(capabilityHeader);
    // Simple validation: check if decrypted string contains 'ACCESS_GRANTED'
    if (!decrypted.includes('ACCESS_GRANTED')) {
      throw new Error('Invalid Permission');
    }
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid or Expired Capability Code' });
  }
};
