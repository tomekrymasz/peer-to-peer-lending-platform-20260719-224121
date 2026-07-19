import React from 'react';
import Link from 'next/link';
import { getSession } from '../../lib/auth';
import { db } from '../../lib/db';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Badge } from '../../components/ui';

export default async function BorrowerOverview() {
  const session = await getSession();
  if (!session || session.role !== 'BORROWER') {
    return <div className="p-8 text-center text-rose-400">Unauthorized access to Borrower hub.</div>;
  }

  // Fetch borrower statistical records
  const user = await db.user.findUnique({
    where: { id: session.userId },
    include: {
      loans: {
        include: { payments: true }
      },
      riskProfile: true,
      kyc: true
    }
  });

  const loans = user?.loans || [];
  const risk = user?.riskProfile;
  const kyc = user?.kyc;

  // Compute payment totals
  let totalBalanceOwed = 0;
  let nextPaymentAmount = 0;
  let nextPaymentDate: Date | null = null;

  loans.forEach(loan => {
    if (loan.status === 'ACTIVE') {
      loan.payments.forEach(p => {
        if (p.status !== 'PAID') {
          totalBalanceOwed += p.amount;
          if (!nextPaymentDate || p.dueDate < nextPaymentDate) {
            nextPaymentDate = p.dueDate;
            nextPaymentAmount = p.amount;
          }
        }
      });
    }
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 border border-slate-800 p-8 rounded-2xl gap-4">
        <div>
          <h1 className="text-3xl font-black text-white">Welcome back, {session.name}</h1>
          <p className="text-slate-400 text-sm mt-1">Manage your active loans, submit dynamic documents, or apply for new credit lines.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/kyc">
            <Button variant="secondary" className="text-xs">
              {kyc?.status === 'APPROVED' ? '✅ KYC Approved' : '⚠️ Complete Identity Proof'}
            </Button>
          </Link>
          <Link href="/borrower/apply">
            <Button className="text-xs">Apply for Funding</Button>
          </Link>
        </div>
      </div>

      {/* Numerical Metrics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Aggregate Balance Outstanding</p>
            <h3 className="text-3xl font-extrabold text-white mt-2 font-mono">${totalBalanceOwed.toFixed(2)}</h3>
            <p className="text-xs text-slate-500 mt-2">Sum of all scheduled unpaid installments.</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Upcoming Payment Installment</p>
            <h3 className="text-3xl font-extrabold text-teal-400 mt-2 font-mono">
              {nextPaymentAmount > 0 ? `$${nextPaymentAmount.toFixed(2)}` : '$0.00'}
            </h3>
            <p className="text-xs text-slate-500 mt-2">
              {nextPaymentDate ? `Due on ${new Date(nextPaymentDate).toLocaleDateString()}` : 'No payments pending.'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Internal Risk Score</p>
            <div className="flex items-baseline space-x-3 mt-2">
              <h3 className="text-3xl font-extrabold text-amber-400 font-mono">{risk?.score || 50}/100</h3>
              <Badge variant={risk?.grade === 'A' || risk?.grade === 'B' ? 'success' : 'warning'}>
                Grade {risk?.grade || 'C'}
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-2">Calculated from credit history & DTI ratios.</p>
          </CardContent>
        </Card>
      </div>

      {/* Main content division */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Loans Table */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Your Requested Funding Applications</h2>
            <Link href="/borrower/apply" className="text-xs text-emerald-400 hover:underline">Apply for new loan →</Link>
          </div>

          {loans.length === 0 ? (
            <div className="border border-dashed border-slate-800 p-12 text-center rounded-xl">
              <p className="text-slate-400 text-sm">You haven&apos;t requested any financing yet.</p>
              <Link href="/borrower/apply" className="mt-4 inline-block">
                <Button variant="secondary" className="text-xs">Apply for Credit Today</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {loans.map(loan => (
                <Card key={loan.id} className="p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="font-bold text-lg text-slate-200">${loan.amount.toLocaleString()}</h4>
                        <Badge variant={
                          loan.status === 'ACTIVE' ? 'success' :
                          loan.status === 'APPROVED' ? 'info' :
                          loan.status === 'UNDERWRITING' ? 'warning' : 'neutral'
                        }>
                          {loan.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 font-semibold">{loan.purpose}</p>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{loan.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-200 font-mono">{(loan.interestRate * 100).toFixed(1)}% APY</p>
                      <p className="text-xs text-slate-500">{loan.termMonths} Months term</p>
                    </div>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-800/60 flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-semibold">Risk Class: Grade {loan.riskGrade}</span>
                    <Link href={`/borrower/payments?loanId=${loan.id}`}>
                      <Button variant="ghost" className="text-xs text-emerald-400 hover:text-emerald-300 py-1 h-auto">
                        Repayments & Amortization →
                      </Button>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Security & Document status side cards */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Documents Required</CardTitle>
              <CardDescription>Upload files to keep compliance current.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="flex justify-between items-center p-3 bg-slate-950/60 border border-slate-800 rounded-lg">
                <div>
                  <p className="font-semibold text-slate-300">Income Verification (W2/Tax)</p>
                  <p className="text-slate-500 mt-0.5 text-[10px]">Required for Underwriting check</p>
                </div>
                <Badge variant="success">Approved</Badge>
              </div>

              <div className="flex justify-between items-center p-3 bg-slate-950/60 border border-slate-800 rounded-lg">
                <div>
                  <p className="font-semibold text-slate-300">Identity Proof (Selfie/DL)</p>
                  <p className="text-slate-500 mt-0.5 text-[10px]">Primary registration ID proof</p>
                </div>
                <Badge variant="warning">Action Needed</Badge>
              </div>

              <Link href="/documents" className="block">
                <Button variant="secondary" className="w-full text-xs">Upload Files Safe</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-indigo-950/20 to-slate-950 border border-indigo-900/40">
            <CardContent className="p-6 space-y-3">
              <h4 className="font-bold text-indigo-300">Need dynamic assistance?</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Our automated compliance officers and risk analyst staff inspect files every few hours. Contact support if underwriting takes more than 24 business hours.
              </p>
              <a href="mailto:support@apexlending.com" className="text-xs text-indigo-400 hover:underline block font-semibold">
                support@apexlending.com
              </a>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
