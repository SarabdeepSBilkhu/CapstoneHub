import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { prisma } from './prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'capstone-super-secret-key-2026';
const AUTH_COOKIE_NAME = 'capstone_token';

export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export async function getCurrentUser() {
  let payload = null;
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    if (!token) return null;

    payload = verifyToken(token);
    if (!payload?.userId) return null;

    const queryUser = () =>
      prisma.user.findUnique({
        where: { id: payload.userId },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          accountStatus: true,
          department: true,
          avatarUrl: true,
          bio: true,
        },
      });

    try {
      const user = await queryUser();
      if (!user || user.accountStatus === 'PENDING' || user.accountStatus === 'REJECTED') {
        return null;
      }
      return user;
    } catch {
      // Retry once for transient Railway TCP proxy wake-ups / idle drops
      await new Promise((r) => setTimeout(r, 300));
      const user = await queryUser();
      if (!user || user.accountStatus === 'PENDING' || user.accountStatus === 'REJECTED') {
        return null;
      }
      return user;
    }
  } catch (error) {
    console.warn('Failed to get current user from DB:', error?.message || error);
    if (payload?.userId && payload?.role) {
      return {
        id: payload.userId,
        email: payload.email || '',
        name: payload.name || 'User',
        role: payload.role,
        department: null,
        avatarUrl: null,
        bio: null,
      };
    }
    return null;
  }
}

export async function setAuthCookie(token) {
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60, // 7 days
    path: '/',
  });
}

export async function removeAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);
  cookieStore.set(AUTH_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0,
    expires: new Date(0),
    path: '/',
  });
}
