import React from 'react';
import Link from 'next/link';
import { getSession } from '../../../lib/auth';
import { db } from '../../../lib/db';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, Badge } from '../../../components/ui';

export default async function LenderInvestmentsPage() {
  const session = await getSession();
  if (!session || session.role !== 'LENDER') {
    return <div className="p-8 text-center text-rose-400 font-mono">Unauthorized.</div>;
  }

  // Retrieve complete placement listings
  const user = await db.user.findUnique({
    where: { id: session.userId },
    include: {
      investments: {
        include: {
          loan: {
            include: { borrower: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  const investments = user?.investments || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-white">Your Capital Placements Ledger</h1>
          <p className="text-slate-400 text-sm mt-1">Audit active positions, historical returns, and current status profiles.</p>
        </div>
        <Link href="/lender">
          <Button variant="secondary" className="text-xs">← Back to Overview</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Capital Placements Trace ({investments.length})</CardTitle>
          <CardDescription>
            Continuous log of your fully executed and pending micro-investment positions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {investments.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-sm border border-dashed border-slate-800 rounded-lg font-mono">
              You haven&apos;t allocated capital into any listings. Open the listings page to deploy funds.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Investment Date</TableHead>
                  <TableHead>Asset Reference</TableHead>
                  <TableHead>Borrower Class</TableHead>
                  <TableHead>Risk Grade</TableHead>
                  <TableHead>Planted Capital</TableHead>
                  <TableHead>Interest Yield</TableHead>
                  <TableHead>Position Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {investments.map(inv => (
                  <TableRow key={inv.id}>
                    <TableCell className="font-mono text-xs">
                      {new Date(inv.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="font-bold text-slate-200">
                      Loan #{inv.loan.id.substring(0,8)}
                    </TableCell>
                    <TableCell className="text-xs text-slate-400 font-semibold">
                      {inv.loan.borrower.name}
                    </TableCell>
                    <TableCell>
                      <Badge variant={inv.loan.riskGrade === 'A' || inv.loan.riskGrade === 'B' ? 'success' : 'warning'}>
                        Grade {inv.loan.riskGrade}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono font-bold text-emerald-400">
                      ${inv.amount.toLocaleString()}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-300">
                      {(inv.loan.interestRate * 100).toFixed(1)}% APY
                    </TableCell>
                    <TableCell>
                      <Badge variant={inv.status === 'ACTIVE' ? 'success' : 'neutral'}>
                        {inv.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
