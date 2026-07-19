'use strict';

import { db } from '../../lib/db';
import { getSession } from '../../lib/auth';
import { redirect } from 'next/navigation';
import { PaymentStatus } from '@prisma/client';

export async function executeRepayment(formData: FormData) {
  'use server';

  const session = await getSession();
  if (!session || session.role !== 'BORROWER') {
    return { error: 'Unauthorized.' };
  }

  const paymentId = formData.get('paymentId') as string;

  if (!paymentId) {
    return { error: 'Payment ID reference missing.' };
  }

  const payment = await db.payment.findUnique({
    where: { id: paymentId },
    include: { loan: true }
  });

  if (!payment || payment.loan.borrowerId !== session.userId) {
    return { error: 'Invalid repayment reference.' };
  }

  if (payment.status === PaymentStatus.PAID) {
    return { error: 'This payment installment has already been settled.' };
  }

  // Update payment status inside database transaction
  await db.$transaction([
    db.payment.update({
      where: { id: paymentId },
      data: {
        status: PaymentStatus.PAID,
        paidDate: new Date()
      }
    }),
    // Deduct borrower transaction ledger log
    db.transaction.create({
      data: {
        userId: session.userId,
        amount: -payment.amount,
        type: 'PAYMENT_MADE',
        status: 'COMPLETED',
        reference: `ACH-DEBIT-PAY-${payment.id.substring(0,6)}`
      }
    })
  ]);

  // Record audit log
  await db.auditLog.create({
    data: {
      userId: session.userId,
      action: 'REPAYMENT_SETTLED',
      ipAddress: '127.0.0.1',
      details: `Paid installment ID: ${paymentId} for amount: $${payment.amount}.`
    }
  });

  redirect('/borrower/payments?success=Repayment+successfully+processed');
}
