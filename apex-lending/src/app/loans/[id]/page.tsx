import React from 'react';
import Link from 'next/link';
import { db } from '../../lib/db';
import { getSession } from '../../lib/auth';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Badge } from '../../components/ui';
import { processInvestment } from './actions';

export default async function LoanDetailPage({
  params,
  searchParams
}: {
  params: { id: string };
  searchParams: { error?: string }
}) {
  const session = await getSession();

  const loan = await db.loan.findUnique({
    where: { id: params.id },
    include: {
      borrower: {
        include: { riskProfile: true }
      },
      investments: true
    }
  });

  if (!loan) {
    return <div className="p-12 text-center text-rose-400 font-mono">Loan asset not found.</div>;
  }

  const fundedAmount = loan.investments.reduce((sum, inv) => sum + inv.amount, 0);
  const remainingNeeded = loan.amount - fundedAmount;
  const progressPercent = Math.min(100, Math.round((fundedAmount / loan.amount) * 100));

  // Fetch current user's balance if lender
  let userPortfolioBalance = 0;
  if (session && session.role === 'LENDER') {
    const portfolio = await db.portfolio.findUnique({
      where: { lenderId: session.userId }
    });
    userPortfolioBalance = portfolio?.balance || 0;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex justify-between items-center">
        <Link href="/loans" className="text-xs text-slate-400 hover:text-white">← Back to Marketplace</Link>
        <span className="text-xs text-slate-500 font-mono">Asset Reference: #{loan.id}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Core asset specs */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-800 pb-6 gap-4">
              <div>
                <span className="text-xs text-emerald-400 font-bold uppercase tracking-wider">Secured Fixed-Income Note</span>
                <h1 className="text-3xl font-black text-white mt-1">${loan.amount.toLocaleString()}</h1>
              </div>
              <div className="flex gap-4">
                <div className="text-center bg-slate-950/60 px-4 py-2 rounded-xl border border-slate-800">
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">APY Rate</p>
                  <p className="text-lg font-black text-emerald-400 font-mono">{(loan.interestRate * 100).toFixed(1)}%</p>
                </div>
                <div className="text-center bg-slate-950/60 px-4 py-2 rounded-xl border border-slate-800">
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Term</p>
                  <p className="text-lg font-black text-slate-200 font-mono">{loan.termMonths} M</p>
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-6">
              <div>
                <h3 className="text-xs text-slate-500 uppercase tracking-widest font-bold">Financing Purpose</h3>
                <p className="text-slate-200 font-semibold mt-2 text-sm">{loan.purpose}</p>
              </div>

              <div>
                <h3 className="text-xs text-slate-500 uppercase tracking-widest font-bold">Borrower Described Description</h3>
                <p className="text-slate-400 mt-2 text-sm leading-relaxed">{loan.description}</p>
              </div>
            </div>
          </Card>

          {/* Underwriting metrics card */}
          <Card className="p-8">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6">Underwriting Verification Analysis</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
              <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl space-y-1">
                <p className="text-slate-500 uppercase font-bold tracking-widest">Calculated Grade</p>
                <div className="flex items-center space-x-2 pt-1">
                  <span className="text-lg font-black text-white">Grade {loan.riskGrade}</span>
                  <Badge variant={loan.riskGrade === 'A' || loan.riskGrade === 'B' ? 'success' : 'warning'}>Verified</Badge>
                </div>
              </div>

              <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl space-y-1">
                <p className="text-slate-500 uppercase font-bold tracking-widest">Self-Reported Income</p>
                <p className="text-lg font-black text-white pt-1">
                  ${(loan.borrower.riskProfile?.annualIncome || 50000).toLocaleString()}/yr
                </p>
              </div>

              <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl space-y-1">
                <p className="text-slate-500 uppercase font-bold tracking-widest">Debt-to-Income (DTI)</p>
                <p className="text-lg font-black text-amber-400 pt-1 font-mono">
                  {((loan.borrower.riskProfile?.debtToIncomeRatio || 0.3) * 100).toFixed(1)}%
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Investment checkout actions card */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Asset Allocation Panel</CardTitle>
              <CardDescription>Review funding progress and commit capital.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Progress bar */}
              <div className="space-y-1 text-xs">
                <div className="flex justify-between font-semibold">
                  <span className="text-slate-400">{progressPercent}% Deployed</span>
                  <span className="text-slate-500 font-mono">${fundedAmount.toLocaleString()} / ${loan.amount.toLocaleString()}</span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                  <div 
                    className="bg-gradient-to-r from-emerald-500 to-teal-400 h-2 rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {session && session.role === 'LENDER' ? (
                <form action={processInvestment} className="space-y-4">
                  {searchParams.error && (
                    <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg font-medium">
                      {searchParams.error}
                    </div>
                  )}

                  <input type="hidden" name="loanId" value={loan.id} />

                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between items-center">
                      <label className="text-slate-400 font-semibold uppercase tracking-wider">Deploy Principal</label>
                      <span className="text-[10px] text-slate-500 font-mono">Liquid balance: ${userPortfolioBalance.toLocaleString()}</span>
                    </div>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-slate-500 font-bold">$</span>
                      <input 
                        name="amount" 
                        type="number" 
                        placeholder="5000"
                        min="500"
                        max={remainingNeeded}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        required
                      />
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">Min: $500 • Max remaining: ${remainingNeeded.toLocaleString()}</span>
                  </div>

                  <Button type="submit" className="w-full py-2.5 text-xs font-bold">
                    Deploy Investment Capital
                  </Button>
                </form>
              ) : (
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-center space-y-3">
                  <p className="text-xs text-slate-400 leading-relaxed">
                    You must be registered and authenticated as a <strong>Lender</strong> to acquire fixed-yield positions.
                  </p>
                  <Link href="/login" className="block">
                    <Button variant="secondary" className="w-full text-xs py-2">
                      Sign In as Lender
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="p-6 text-xs text-slate-500 space-y-2 border border-slate-800/80">
            <h4 className="font-bold text-slate-400 uppercase tracking-widest">⚠️ Regulatory Disclosures</h4>
            <p className="leading-relaxed">
              Investments in debt notes carry risk including borrower delinquency or insolvency. Deployed capital is protected under secondary security structures but yield is not federally guaranteed.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
