import React from 'react';
import Link from 'next/link';
import { getSession } from '../../../lib/auth';
import { db } from '../../../lib/db';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Badge, Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../../components/ui';
import { executeRepayment } from './actions';

export default async function BorrowerPaymentsPage({
  searchParams
}: {
  searchParams: { loanId?: string; success?: string }
}) {
  const session = await getSession();
  if (!session || session.role !== 'BORROWER') {
    return <div className="p-8 text-center text-rose-400">Unauthorized.</div>;
  }

  // Fetch all borrower active loans and payment schedules
  const borrowerData = await db.user.findUnique({
    where: { id: session.userId },
    include: {
      loans: {
        include: {
          payments: {
            orderBy: { dueDate: 'asc' }
          }
        }
      }
    }
  });

  const loans = borrowerData?.loans || [];
  
  // If specific loanId chosen, narrow focus
  const selectedLoan = searchParams.loanId 
    ? loans.find(l => l.id === searchParams.loanId)
    : loans[0];

  const payments = selectedLoan?.payments || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-white">Your Payment Schedules</h1>
          <p className="text-slate-400 text-sm mt-1">Review active amortization tracks and dispatch ledger repayments.</p>
        </div>
        <Link href="/borrower">
          <Button variant="secondary" className="text-xs">← Back to Overview</Button>
        </Link>
      </div>

      {searchParams.success && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm rounded-xl font-medium">
          {searchParams.success}
        </div>
      )}

      {loans.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center text-slate-400">
            No active loans found. Repayment schedules will generate when a loan is set to ACTIVE.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Loan selector sidebar */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider font-mono">Select Loan Contract</h3>
            <div className="space-y-2">
              {loans.map(loan => (
                <Link key={loan.id} href={`/borrower/payments?loanId=${loan.id}`} className="block">
                  <div className={`p-4 rounded-xl border text-left transition-all ${
                    selectedLoan?.id === loan.id 
                      ? 'bg-slate-900 border-emerald-500/50 shadow-lg' 
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                  }`}>
                    <p className="font-bold text-slate-200">${loan.amount.toLocaleString()}</p>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">{loan.purpose}</p>
                    <div className="flex justify-between items-center mt-3 text-[10px]">
                      <span className="text-slate-500 font-mono">{(loan.interestRate * 100).toFixed(1)}% APY</span>
                      <Badge variant={loan.status === 'ACTIVE' ? 'success' : 'neutral'}>{loan.status}</Badge>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Payment list */}
          <div className="lg:col-span-3 space-y-6">
            {selectedLoan && (
              <Card>
                <CardHeader>
                  <CardTitle>Repayment Tracker for Loan #{selectedLoan.id.substring(0,8)}</CardTitle>
                  <CardDescription>
                    Review scheduled principal installment cycles below. Settling overdue entries preserves your credit profile.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {payments.length === 0 ? (
                    <p className="text-slate-500 text-sm text-center py-8 font-mono">No payments scheduled yet for this loan contract.</p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Due Date</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Classification</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {payments.map(payment => (
                          <TableRow key={payment.id}>
                            <TableCell className="font-mono text-xs">
                              {new Date(payment.dueDate).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="font-bold font-mono text-slate-200">
                              ${payment.amount.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-xs text-slate-400 font-semibold uppercase">
                              {payment.type}
                            </TableCell>
                            <TableCell>
                              <Badge variant={
                                payment.status === 'PAID' ? 'success' :
                                payment.status === 'OVERDUE' ? 'danger' : 'warning'
                              }>
                                {payment.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              {payment.status !== 'PAID' ? (
                                <form action={executeRepayment}>
                                  <input type="hidden" name="paymentId" value={payment.id} />
                                  <Button type="submit" variant="primary" className="text-xs py-1 px-3">
                                    Settle Now
                                  </Button>
                                </form>
                              ) : (
                                <span className="text-xs text-slate-500 font-mono">
                                  Paid {payment.paidDate ? new Date(payment.paidDate).toLocaleDateString() : ''}
                                </span>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
