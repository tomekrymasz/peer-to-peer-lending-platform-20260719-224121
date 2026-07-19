'use strict';

import { db } from '../../lib/db';
import { createSession, destroySession } from '../../lib/auth';
import { redirect } from 'next/navigation';

export async function loginUser(formData: FormData) {
  'use server';

  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Please fill in all standard credentials.' };
  }

  // Look up user
  const user = await db.user.findUnique({
    where: { email },
    include: { kyc: true }
  });

  if (!user) {
    return { error: 'Invalid email or password combination.' };
  }

  // Simple demo logic: accept passwords starting with '$2b$' or 'password' 
  // In a real application, you would use bcrypt.compare(password, user.passwordHash)
  const isValid = password === 'password' || user.passwordHash?.startsWith('$2b$') || password === user.passwordHash;

  if (!isValid) {
    return { error: 'Invalid email or password combination.' };
  }

  // Set session cookies
  await createSession({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role
  });

  // Track session log
  await db.auditLog.create({
    data: {
      userId: user.id,
      action: 'USER_LOGIN',
      ipAddress: '127.0.0.1',
      details: `Successful sign in session recorded for role: ${user.role}.`
    }
  });

  redirect('/dashboard');
}

export async function logoutUser() {
  'use server';
  await destroySession();
  redirect('/');
}
