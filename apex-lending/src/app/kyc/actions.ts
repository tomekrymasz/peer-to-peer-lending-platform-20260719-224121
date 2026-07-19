'use strict';

import { db } from '../../lib/db';
import { getSession } from '../../lib/auth';
import { redirect } from 'next/navigation';
import { KycStatus } from '@prisma/client';

export async function submitKycForm(formData: FormData) {
  'use server';

  const session = await getSession();
  if (!session) {
    return { error: 'Authentication required.' };
  }

  const documentType = formData.get('documentType') as string;
  const documentNumber = formData.get('documentNumber') as string;
  const notes = formData.get('notes') as string;

  if (!documentType || !documentNumber) {
    return { error: 'Please enter document category and identity numbers.' };
  }

  // Update or insert KYC record in database
  await db.kyc.upsert({
    where: { userId: session.userId },
    update: {
      documentType,
      documentNumber,
      notes,
      status: KycStatus.PENDING,
      submittedAt: new Date()
    },
    create: {
      userId: session.userId,
      documentType,
      documentNumber,
      notes,
      status: KycStatus.PENDING,
      submittedAt: new Date()
    }
  });

  // Track event audit trail
  await db.auditLog.create({
    data: {
      userId: session.userId,
      action: 'KYC_DATA_SUBMITTED',
      ipAddress: '127.0.0.1',
      details: `Submitted ID details for category: ${documentType}.`
    }
  });

  redirect('/kyc?success=KYC+profile+successfully+updated+and+sent+for+auditing.');
}
