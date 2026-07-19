'use strict';

import { db } from '../../lib/db';
import { getSession } from '../../lib/auth';
import { redirect } from 'next/navigation';
import { InvestmentStatus, TransactionType, TransactionStatus } from '@prisma/client';

export async function processInvestment(formData: FormData) {
  'use server';

  const session = await getSession();
  if (!session || session.role !== 'LENDER') {
    return { error: 'You must be authenticated as a lender to deploy funds.' };
  }

  const loanId = formData.get('loanId') as string;
  const amountStr = formData.get('amount') as string;
  const amount = parseFloat(amountStr);

  if (!loanId || isNaN(amount) || amount <= 0) {
    return { error: 'Please specify a valid deployment amount.' };
  }

  // Look up loan details and verify status
  const loan = await db.loan.findUnique({
    where: { id: loanId },
    include: { investments: true }
  });

  if (!loan) {
    return { error: 'Asset/Loan contract not found.' };
  }

  if (loan.status !== 'APPROVED' && loan.status !== 'ACTIVE') {
    return { error: 'This loan listing is not currently accepting capital investments.' };
  }

  // Calculate remaining room for funding
  const currentFunded = loan.investments.reduce((sum, inv) => sum + inv.amount, 0);
  const remainingNeeded = loan.amount - currentFunded;

  if (amount > remainingNeeded) {
    return { error: `Maximum available investment room is $${remainingNeeded.toLocaleString()}.` };
  }

  // Fetch lender portfolio balance
  const portfolio = await db.portfolio.findUnique({
    where: { lenderId: session.userId }
  });

  if (!portfolio || portfolio.balance < amount) {
    return { 
      error: `Insufficient cash balance. You have $${portfolio?.balance || 0} liquid, but requested $${amount}. Please deposit funds first.` 
    };
  }

  // Process ledger adjustments inside transactions
  await db.$transaction([
    // Deduct lender liquidity balance, increase deployed assets
    db.portfolio.update({
      where: { lenderId: session.userId },
      data: {
        balance: { decrement: amount },
        investedAmount: { increment: amount }
      }
    }),
    // Create new Investment record
    db.investment.create({
      data: {
        lenderId: session.userId,
        loanId: loan.id,
        amount,
        status: InvestmentStatus.ACTIVE
      }
    }),
    // Log negative transactional movement
    db.transaction.create({
      data: {
        userId: session.userId,
        amount: -amount,
        type: TransactionType.INVESTMENT,
        status: TransactionStatus.COMPLETED,
        reference: `DEPLOY-LN-${loan.id.substring(0,6)}`
      }
    })
  ]);

  // If fully funded, promote loan status to ACTIVE
  const updatedInvestments = await db.investment.findMany({
    where: { loanId: loan.id }
  });
  const updatedFunded = updatedInvestments.reduce((sum, inv) => sum + inv.amount, 0);

  if (updatedFunded >= loan.amount) {
    await db.loan.update({
      where: { id: loan.id },
      data: { status: 'ACTIVE' }
    });

    // Generate complete principal payment schedule structures
    const monthlyRate = loan.interestRate / 12;
    const monthlyInstallment = (loan.amount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -loan.termMonths));

    const scheduledPaymentsData = [];
    for (let month = 1; month <= loan.termMonths; month++) {
      const dueDate = new Date();
      dueDate.setMonth(dueDate.getMonth() + month);

      scheduledPaymentsData.push({
        loanId: loan.id,
        amount: monthlyInstallment,
        dueDate,
        status: 'SCHEDULED' as any,
        type: 'PRINCIPAL' as any
      });
    }

    await db.payment.createMany({
      data: scheduledPaymentsData
    });
  }

  // Audit event logging trail
  await db.auditLog.create({
    data: {
      userId: session.userId,
      action: 'CAPITAL_INVESTED',
      ipAddress: '127.0.0.1',
      details: `Invested $${amount} in loan ID: ${loanId}.`
    }
  });

  redirect(`/lender?success=Investment+of+$${amount}+processed+successfully.`);
}
