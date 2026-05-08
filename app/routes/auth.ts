import { Router } from 'express';
import { EncryptionEngine, sqliValidatorMiddleware } from '../core/security';
import { db } from '../db/session';
import { z } from 'zod';

const router = Router();

const loginSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(8)
});

/**
 * Login Route
 * Rationale: Uses Zod for type validation, SQLi middleware for layer 1, 
 * and parameterized Knex queries for layer 2.
 */
router.post('/login', sqliValidatorMiddleware, async (req, res) => {
  try {
    const { username, password } = loginSchema.parse(req.body);

    // SQL Layer 2: Parameterized query automatically handled by Knex
    const user = await db('users').where({ username }).first();

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Decrypt stored password for comparison
    const decryptedStoredPass = EncryptionEngine.decrypt(user.encrypted_password);

    if (password === decryptedStoredPass) {
      // Generate an encrypted Capability Code for session-less auth
      const capabilityCode = EncryptionEngine.encrypt('ACCESS_GRANTED:' + user.role);
      
      return res.json({
        message: 'Login successful',
        user: { username: user.username, role: user.role },
        capabilityCode // Client must use this in X-Capability-Code header
      });
    }

    return res.status(401).json({ error: 'Invalid credentials' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.issues });
    }
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

/**
 * Register Route
 * Rationale: Encrypts user credentials using AES-256 GCM before storage.
 */
router.post('/register', async (req, res) => {
  try {
    const { username, password, role } = req.body;
    
    const encryptedPassword = EncryptionEngine.encrypt(password);
    
    await db('users').insert({
      username,
      encrypted_password: encryptedPassword,
      role: role || 'user'
    });

    res.json({ message: 'User registered successfully' });
  } catch (error: any) {
    res.status(400).json({ error: 'Registration failed', details: error.message });
  }
});

export default router;
