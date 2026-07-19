import React from 'react';
import Link from 'next/link';
import { getSession } from '../../lib/auth';
import { db } from '../../lib/db';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Badge } from '../../components/ui';

export default async function LenderOverview() {
  const session = await getSession();
  if (!session || session.role !== 'LENDER') {
    return <div className="p-8 text-center text-rose-400">Unauthorized access to Lender dashboard.</div>;
  }

  // Fetch Lender portfolio and associated holdings
  const user = await db.user.findUnique({
    where: { id: session.userId },
    include: {
      portfolio: true,
      investments: {
        include: {
          loan: true
        }
      },
      transactions: {
        orderBy: { createdAt: 'desc' },
        take: 5
      },
      kyc: true
    }
  });

  const portfolio = user?.portfolio;
  const investments = user?.investments || [];
  const recentTransactions = user?.transactions || [];

  // Compute stats
  const totalBalance = portfolio?.balance || 0.0;
  const investedCapital = portfolio?.investedAmount || 0.0;
  const earnedCapital = portfolio?.interestEarned || 0.0;
  const totalValue = totalBalance + investedCapital;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Lender Welcome banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 border border-slate-800 p-8 rounded-2xl gap-4">
        <div>
          <h1 className="text-3xl font-black text-white">Lending Capital Hub</h1>
          <p className="text-slate-400 text-sm mt-1">Deploy, track, and optimize your fixed-income asset portfolio with absolute precision.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/loans">
            <Button className="text-xs">Browse Investment Listings</Button>
          </Link>
          <Link href="/lender/investments">
            <Button variant="secondary" className="text-xs">View Investment Ledger</Button>
          </Link>
        </div>
      </div>

      {/* Numeric Portfolio Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Total Net Asset Value</p>
            <h3 className="text-3xl font-extrabold text-white mt-2 font-mono">${totalValue.toFixed(2)}</h3>
            <p className="text-xs text-slate-500 mt-2">Combined liquidity and deployed debt assets.</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Liquid Cash Balance</p>
            <h3 className="text-3xl font-extrabold text-emerald-400 mt-2 font-mono">${totalBalance.toFixed(2)}</h3>
            <p className="text-xs text-slate-500 mt-2">Available for immediate deployment.</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Deployed Principal Capital</p>
            <h3 className="text-3xl font-extrabold text-white mt-2 font-mono">${investedCapital.toFixed(2)}</h3>
            <p className="text-xs text-slate-500 mt-2">Active microloans currently accruing interest.</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Accumulated Interest Return</p>
            <h3 className="text-3xl font-extrabold text-teal-400 mt-2 font-mono">${earnedCapital.toFixed(2)}</h3>
            <p className="text-xs text-slate-500 mt-2">Net interest profit settled to your ledger.</p>
          </CardContent>
        </Card>
      </div>

      {/* Dashboard Subgrid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Deployed positions */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Your Active Placements</h2>
            <Link href="/lender/investments" className="text-xs text-emerald-400 hover:underline">View complete ledger →</Link>
          </div>

          {investments.length === 0 ? (
            <div className="border border-dashed border-slate-800 p-12 text-center rounded-xl">
              <p className="text-slate-400 text-sm">You haven&apos;t funded any loan listings yet.</p>
              <Link href="/loans" className="mt-4 inline-block">
                <Button className="text-xs">Explore Active Loan Listings</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {investments.map(inv => (
                <Card key={inv.id} className="p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="font-bold text-lg text-slate-200">${inv.amount.toLocaleString()}</h4>
                        <span className="text-xs text-slate-500">invested in Loan #{inv.loan.id.substring(0,8)}</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 uppercase font-semibold">{inv.loan.purpose}</p>
                      <p className="text-xs text-slate-500 mt-0.5 font-mono">Position Class: Grade {inv.loan.riskGrade}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-emerald-400 font-mono">{(inv.loan.interestRate * 100).toFixed(1)}% APY</p>
                      <Badge variant={inv.status === 'ACTIVE' ? 'success' : 'neutral'}>
                        {inv.status}
                      </Badge>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Transaction tracking & Auto invest sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Automatic Allocation</CardTitle>
              <CardDescription>Deploy funds automatically as matching loans list.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center bg-slate-950/60 border border-slate-800 p-3 rounded-lg text-xs">
                <div>
                  <p className="font-bold text-slate-300">Auto-Invest Mechanism</p>
                  <p className="text-slate-500 mt-0.5 text-[10px]">Deploy cash as loans post</p>
                </div>
                <Badge variant={portfolio?.autoInvest ? 'success' : 'neutral'}>
                  {portfolio?.autoInvest ? 'ACTIVE' : 'OFF'}
                </Badge>
              </div>

              <div className="flex justify-between items-center bg-slate-950/60 border border-slate-800 p-3 rounded-lg text-xs">
                <div>
                  <p className="font-bold text-slate-300">Target Risk Level</p>
                  <p className="text-slate-500 mt-0.5 text-[10px]">Underwriting criteria limit</p>
                </div>
                <Badge variant="info">
                  {portfolio?.riskTolerance || 'MEDIUM'}
                </Badge>
              </div>

              <Button variant="secondary" className="w-full text-xs">Configure Auto-Allocation</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Account Activity</CardTitle>
              <CardDescription>Ledger transaction trace records.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentTransactions.length === 0 ? (
                <p className="text-xs text-slate-500 text-center font-mono">No transactional history.</p>
              ) : (
                recentTransactions.map(tx => (
                  <div key={tx.id} className="flex justify-between items-center border-b border-slate-800/40 pb-2 text-xs">
                    <div>
                      <p className="font-semibold text-slate-300">{tx.type.replace('_', ' ')}</p>
                      <p className="text-slate-500 mt-0.5 text-[10px] font-mono">{new Date(tx.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className={`font-mono font-bold ${tx.amount > 0 ? 'text-emerald-400' : 'text-slate-300'}`}>
                      {tx.amount > 0 ? '+' : ''}${tx.amount.toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
