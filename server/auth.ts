import bcrypt from 'bcryptjs';
import { users, type User } from '@shared/schema';
import { db } from './db';
import { eq, and } from 'drizzle-orm';
import { Request, Response, NextFunction } from 'express';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  authProvider: string | null;
  isEmailVerified: boolean | null;
  lastLoginAt: Date | null;
  createdAt: Date | null;
  updatedAt: Date | null;
}

// Hash password using bcrypt
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
}

// Verify password using bcrypt
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}

// Create new user with email and password
export async function createUser(
  email: string,
  password: string,
  firstName: string,
  lastName: string
): Promise<AuthUser> {
  const passwordHash = await hashPassword(password);
  
  const [newUser] = await db
    .insert(users)
    .values({
      email,
      firstName,
      lastName,
      passwordHash,
      authProvider: 'email',
      isEmailVerified: false,
    })
    .returning();
  
  return newUser;
}

// Find user by email and verify password
export async function authenticateUser(email: string, password: string): Promise<AuthUser | null> {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  
  if (!user || !user.passwordHash) {
    return null;
  }
  
  const isValidPassword = await verifyPassword(password, user.passwordHash);
  if (!isValidPassword) {
    return null;
  }
  
  // Update last login time
  await db
    .update(users)
    .set({ lastLoginAt: new Date() })
    .where(eq(users.id, user.id));
  
  return user;
}

// Find user by ID
export async function getUserById(id: string): Promise<AuthUser | null> {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, id))
    .limit(1);
  
  return user || null;
}

// Find user by email
export async function getUserByEmail(email: string): Promise<AuthUser | null> {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  
  return user || null;
}

// Check if email already exists
export async function emailExists(email: string): Promise<boolean> {
  const user = await getUserByEmail(email);
  return !!user;
}

// Middleware to protect routes that require authentication
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session?.userId) {
    return res.status(401).json({ 
      error: 'Authentication required',
      message: 'Please sign in to access this resource' 
    });
  }
  
  next();
}

// Middleware to attach user to request
export async function attachUser(req: Request, res: Response, next: NextFunction) {
  if (req.session?.userId) {
    try {
      const user = await getUserById(req.session.userId);
      req.user = user;
    } catch (error) {
      console.error('Error fetching user:', error);
      // Don't fail the request, just continue without user
    }
  }
  
  next();
}

// Extend Express Request and Session types
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser | null;
    }
  }
}

declare module 'express-session' {
  interface SessionData {
    userId?: string;
  }
}