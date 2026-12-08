import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { Role } from '@prisma/client';
import { prisma } from '../db/prisma';
import { env } from '../config/env';
import { authenticate } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { sendSuccess, sendError } from '../utils/response';

const router = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2).max(100),
  department: z.string().max(100).optional(),
  title: z.string().max(100).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const preferencesSchema = z.object({
  themePreference: z.enum(['light', 'dark', 'system']).optional(),
  accentPreference: z.enum(['indigo', 'ocean', 'emerald', 'violet', 'rose']).optional(),
});

function signToken(userId: string, role: Role): string {
  return jwt.sign({ sub: userId, role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });
}

/**
 * @openapi
 * /api/v1/auth/register:
 *   post:
 *     summary: Register a new student/faculty portal account
 *     tags: [Auth]
 */
router.post('/register', validateBody(registerSchema), async (req, res, next) => {
  try {
    const { email, password, name, department, title } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return sendError(res, 'An account with this email already exists', 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    // Security: never trust a role supplied by the client; self-registration always creates STUDENT
    const user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        name: name.trim(),
        role: Role.STUDENT,
        department: department?.trim() || null,
        title: title?.trim() || 'Student',
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        department: true,
        title: true,
        themePreference: true,
        accentPreference: true,
      },
    });

    const token = signToken(user.id, user.role);
    return sendSuccess(res, { user, token }, 'Account registered successfully', 201);
  } catch (err) {
    return next(err);
  }
});

/**
 * @openapi
 * /api/v1/auth/login:
 *   post:
 *     summary: Authenticate user and issue JWT token
 *     tags: [Auth]
 */
router.post('/login', validateBody(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (!user || !user.active) {
      return sendError(res, 'Invalid email or password', 401);
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return sendError(res, 'Invalid email or password', 401);
    }

    const token = signToken(user.id, user.role);
    return sendSuccess(
      res,
      {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          department: user.department,
          title: user.title,
          themePreference: user.themePreference,
          accentPreference: user.accentPreference,
        },
        token,
      },
      'Signed in successfully'
    );
  } catch (err) {
    return next(err);
  }
});

router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        department: true,
        title: true,
        themePreference: true,
        accentPreference: true,
        createdAt: true,
      },
    });
    return sendSuccess(res, { user });
  } catch (err) {
    return next(err);
  }
});

router.patch('/preferences', authenticate, validateBody(preferencesSchema), async (req, res, next) => {
  try {
    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: req.body,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        themePreference: true,
        accentPreference: true,
      },
    });
    return sendSuccess(res, { user }, 'Preferences updated');
  } catch (err) {
    return next(err);
  }
});

router.post('/logout', authenticate, (_req, res) => {
  return sendSuccess(res, { loggedOut: true }, 'Signed out successfully');
});

export default router;
