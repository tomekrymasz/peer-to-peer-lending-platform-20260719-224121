import { db } from './db';
import { cookies } from 'next/headers';

export interface UserSession {
  userId: string;
  email: string;
  name: string;
  role: 'BORROWER' | 'LENDER' | 'ADMIN' | 'COMPLIANCE';
}

/**
 * Encrypts and sets a simple mock auth cookie.
 * In a real application, you would use Iron-Session, JWTs, or NextAuth.js.
 */
export async function createSession(user: { id: string; email: string; name: string; role: string }) {
  const sessionData: UserSession = {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role as any
  };

  const cookieStore = cookies();
  cookieStore.set('apex_session', JSON.stringify(sessionData), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/'
  });
}

/**
 * Retrieves the current session user.
 */
export async function getSession(): Promise<UserSession | null> {
  const cookieStore = cookies();
  const sessionCookie = cookieStore.get('apex_session');

  if (!sessionCookie || !sessionCookie.value) {
    return null;
  }

  try {
    const session: UserSession = JSON.parse(sessionCookie.value);
    return session;
  } catch (error) {
    return null;
  }
}

/**
 * Destroys the current user session cookie.
 */
export async function destroySession() {
  const cookieStore = cookies();
  cookieStore.delete('apex_session');
}

/**
 * Helper to require specific roles on server components / actions.
 */
export async function requireAuth(allowedRoles?: ('BORROWER' | 'LENDER' | 'ADMIN' | 'COMPLIANCE')[]) {
  const session = await getSession();

  if (!session) {
    throw new Error('Authentication required');
  }

  if (allowedRoles && !allowedRoles.includes(session.role)) {
    throw new Error(`Forbidden: Requires one of these roles: ${allowedRoles.join(', ')}`);
  }

  return session;
}
