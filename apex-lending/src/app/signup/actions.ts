'use strict';

import { db } from '../../lib/db';
import { createSession } from '../../lib/auth';
import { redirect } from 'next/navigation';
import { Role } from '@prisma/client';

export async function signupUser(formData: FormData) {
  'use server';

  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const roleStr = formData.get('role') as string;

  if (!name || !email || !password || !roleStr) {
    return { error: 'Please enter all registration details.' };
  }

  // Validate chosen role structure
  const role = roleStr === 'LENDER' ? Role.LENDER : Role.BORROWER;

  // Check email redundancy
  const existingUser = await db.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    return { error: 'An account with this email already exists.' };
  }

  // Create new user profile inside transaction to spawn connected tables
  const newUser = await db.user.create({
    data: {
      email,
      name,
      role,
      passwordHash: password, // Store password (mocking validation hashing)
      status: 'ACTIVE',
      // If lender, build empty portfolio tracker
      portfolio: role === Role.LENDER ? {
        create: {
          balance: 0.0,
          investedAmount: 0.0,
          interestEarned: 0.0,
          autoInvest: false
        }
      } : undefined,
      // If borrower, create empty risk evaluation profile
      riskProfile: role === Role.BORROWER ? {
        create: {
          score: 50,
          grade: 'C',
          annualIncome: 0.0,
          debtToIncomeRatio: 0.0,
          employmentStatus: 'Unemployed',
          creditScore: 600
        }
      } : undefined
    }
  });

  // Track event audit trail
  await db.auditLog.create({
    data: {
      userId: newUser.id,
      action: 'USER_REGISTRATION',
      ipAddress: '127.0.0.1',
      details: `New account created successfully with designated role: ${role}.`
    }
  });

  // Automatically log in
  await createSession({
    id: newUser.id,
    email: newUser.email,
    name: newUser.name,
    role: newUser.role
  });

  redirect('/dashboard');
}
