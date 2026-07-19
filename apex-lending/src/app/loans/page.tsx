import React from 'react';
import Link from 'next/link';
import { db } from '../../lib/db';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Badge } from '../../components/ui';

export default async function LoansListPage() {
  // Query all non-draft loan listings available for funding
  const loans = await db.loan.findMany({
    where: {
      status: {
        in: ['APPROVED', 'ACTIVE']
      }
    },
    include: {
      borrower: true,
      investments: true
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div>
        <h1 className="text-3xl font-black text-white">Active Loan Market Listings</h1>
        <p className="text-slate-400 text-sm mt-1">Browse thoroughly underwritten financing requests and deploy capital into high-yield debt notes.</p>
      </div>

      {loans.length === 0 ? (
        <Card className="p-12 text-center rounded-2xl border-dashed">
          <CardContent className="space-y-4">
            <p className="text-slate-400 text-sm">No active loan offerings currently listed on the dynamic market.</p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto font-mono">Borrowers submit applications daily. Underwritten requests list automatically upon regulatory clearance.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loans.map(loan => {
            const fundedAmount = loan.investments.reduce((sum, inv) => sum + inv.amount, 0);
            const progressPercent = Math.min(100, Math.round((fundedAmount / loan.amount) * 100));

            return (
              <Card key={loan.id} className="flex flex-col h-full border border-slate-800 hover:border-emerald-500/30 hover:shadow-2xl hover:shadow-emerald-950/10 transition-all duration-300">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <Badge variant={loan.riskGrade === 'A' || loan.riskGrade === 'B' ? 'success' : 'warning'}>
                        Grade {loan.riskGrade}
                      </Badge>
                      <h3 className="text-xl font-bold text-white mt-2 font-mono">${loan.amount.toLocaleString()}</h3>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-extrabold text-emerald-400 font-mono">{(loan.interestRate * 100).toFixed(1)}% APY</p>
                      <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-0.5 font-mono">{loan.termMonths} Months</p>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="flex-grow space-y-4 text-xs">
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Purpose</p>
                    <p className="text-slate-300 font-semibold mt-1">{loan.purpose}</p>
                  </div>

                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Description</p>
                    <p className="text-slate-400 mt-1 line-clamp-2 leading-relaxed">{loan.description}</p>
                  </div>

                  {/* Allocation progress tracker bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-semibold">
                      <span className="text-slate-400">{progressPercent}% Deployed</span>
                      <span className="text-slate-500 font-mono">${fundedAmount.toLocaleString()} of ${loan.amount.toLocaleString()}</span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-800/80">
                      <div 
                        className="bg-gradient-to-r from-emerald-500 to-teal-400 h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                </CardContent>

                <div className="p-6 border-t border-slate-800/40 bg-slate-950/20 flex gap-3">
                  <Link href={`/loans/${loan.id}`} className="w-full">
                    <Button variant="secondary" className="w-full text-xs font-bold">
                      Inspect Offering Details
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
