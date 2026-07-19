'use strict';

import { db } from '../../lib/db';
import { getSession } from '../../lib/auth';
import { runUnderwriting, performAmlCheck } from '../../lib/compliance';
import { redirect } from 'next/navigation';
import { LoanStatus, RiskGrade } from '@prisma/client';

export async function createLoanApplication(formData: FormData) {
  'use server';

  const session = await getSession();
  if (!session || session.role !== 'BORROWER') {
    return { error: 'Unauthorized access.' };
  }

  const amountStr = formData.get('amount') as string;
  const termMonthsStr = formData.get('termMonths') as string;
  const purpose = formData.get('purpose') as string;
  const description = formData.get('description') as string;

  const amount = parseFloat(amountStr);
  const termMonths = parseInt(termMonthsStr);

  if (isNaN(amount) || amount <= 0 || isNaN(termMonths) || termMonths <= 0 || !purpose || !description) {
    return { error: 'Please fill in all requested loan application details.' };
  }

  // Trigger internal Underwriting engine calculations
  const underwritingResults = await runUnderwriting(session.userId, amount, termMonths);

  // Trigger dynamic compliance watchlists/sanctions evaluations
  const amlResult = await performAmlCheck(session.userId);

  // Determine loan deployment status based on automated checks
  let initialStatus = LoanStatus.UNDERWRITING;
  if (amlResult.status === 'FAILED') {
    initialStatus = LoanStatus.DRAFT; // Suspend auto-approval
  } else if (underwritingResults.score > 80) {
    initialStatus = LoanStatus.APPROVED; // Instant pre-approval
  }

  // Insert loan transaction block
  const newLoan = await db.loan.create({
    data: {
      borrowerId: session.userId,
      amount,
      termMonths,
      purpose,
      description,
      interestRate: underwritingResults.interestRate,
      riskGrade: underwritingResults.grade as RiskGrade,
      status: initialStatus,
    }
  });

  // Track event audit logging trace
  await db.auditLog.create({
    data: {
      userId: session.userId,
      action: 'LOAN_APPLICATION_SUBMITTED',
      ipAddress: '127.0.0.1',
      details: `Submitted loan ID: ${newLoan.id} for amount: $${amount} under calculated risk score: ${underwritingResults.score}.`
    }
  });

  redirect('/borrower');
}
