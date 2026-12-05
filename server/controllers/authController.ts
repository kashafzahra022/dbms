import { Response } from 'express';
import { db, UserRecord } from '../db/database';
import { AuthenticatedRequest } from '../middleware/auth';
import { UserRole } from '../config/constants';

const ENROLLMENT_REGEX = /^([0-9]{2}-[0-9]{6}-[0-9]{3}|[A-Za-z0-9\-_./]{3,24})$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeUser(user: UserRecord) {
  const { password, ...safeUser } = user;
  return safeUser;
}

export function login(req: AuthenticatedRequest, res: Response): void {
  const { enrollment, password, role } = req.body;

  if (!enrollment || !password) {
    res.status(400).json({ success: false, error: 'Enrollment ID and password are required.' });
    return;
  }

  const user = db.findUserByEnrollment(enrollment);
  if (!user || user.password !== password) {
    res.status(401).json({ success: false, error: 'Invalid Enrollment ID or Password.' });
    return;
  }

  // If role is explicitly chosen during login, verify or update
  if (role && user.role !== role) {
    // Check if role mismatch
    res.status(400).json({
      success: false,
      error: `Account registered as ${user.role}. Please select ${user.role} or verify credentials.`,
    });
    return;
  }

  res.json({
    success: true,
    message: `Welcome back, ${user.name}!`,
    token: user.id,
    user: sanitizeUser(user),
  });
}

export async function register(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { name, enrollment, password, role, email } = req.body;

  if (!enrollment || !password) {
    res.status(400).json({ success: false, error: 'Enrollment number and password are required.' });
    return;
  }

  const assignedRole = (role as UserRole) || 'Student';
  const assignedName = name && name.trim().length > 0 ? name.trim() : `User (${enrollment.trim()})`;

  if (!ENROLLMENT_REGEX.test(enrollment.trim())) {
    res.status(400).json({
      success: false,
      error: 'Please enter a valid Enrollment / Student ID (e.g., 02-123456-789).',
    });
    return;
  }

  if (password.length < 4) {
    res.status(400).json({ success: false, error: 'Password must be at least 4 characters long.' });
    return;
  }

  if ((assignedRole === 'Admin' || assignedRole === 'Faculty') && email && !EMAIL_REGEX.test(email)) {
    res.status(400).json({ success: false, error: 'Please provide a valid university email address.' });
    return;
  }

  const existing = db.findUserByEnrollment(enrollment.trim());
  if (existing) {
    res.status(409).json({ success: false, error: 'An account with this Enrollment ID is already registered.' });
    return;
  }

  const newUser: UserRecord = {
    id: 'usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    name: assignedName,
    enrollment: enrollment.trim(),
    email: email ? email.trim() : undefined,
    password: password.trim(),
    role: assignedRole,
    createdAt: new Date().toISOString(),
  };

  await db.addUser(newUser);

  res.status(201).json({
    success: true,
    message: 'Account created successfully! You can now log in.',
    token: newUser.id,
    user: sanitizeUser(newUser),
  });
}

export function getCurrentUser(req: AuthenticatedRequest, res: Response): void {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Not authenticated.' });
    return;
  }

  res.json({
    success: true,
    user: sanitizeUser(req.user),
  });
}

export function listUsers(req: AuthenticatedRequest, res: Response): void {
  const users = db.getUsers().map(sanitizeUser);
  res.json({
    success: true,
    count: users.length,
    users,
  });
}
