'use strict';

import { db } from '../../lib/db';
import { getSession } from '../../lib/auth';
import { redirect } from 'next/navigation';
import { DocumentCategory, DocumentStatus } from '@prisma/client';

export async function uploadDocumentFile(formData: FormData) {
  'use server';

  const session = await getSession();
  if (!session) {
    return { error: 'Authentication required.' };
  }

  const name = formData.get('name') as string;
  const categoryStr = formData.get('category') as string;
  const mockUrl = formData.get('mockUrl') as string;

  if (!name || !categoryStr) {
    return { error: 'Please enter a filename and document type.' };
  }

  const category = categoryStr as DocumentCategory;

  // Insert mock metadata entry in DB
  await db.document.create({
    data: {
      userId: session.userId,
      name,
      fileType: 'application/pdf',
      url: mockUrl || `/uploads/documents/user_${session.userId.substring(0,6)}/${name}`,
      category,
      status: DocumentStatus.PENDING,
      hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
    }
  });

  // Track event audit trail
  await db.auditLog.create({
    data: {
      userId: session.userId,
      action: 'DOCUMENT_UPLOADED',
      ipAddress: '127.0.0.1',
      details: `Uploaded new file: ${name} to category safe: ${category}.`
    }
  });

  redirect('/documents?success=File+successfully+added+to+safe.');
}
