import React from 'react';
import Link from 'next/link';
import { db } from '../../lib/db';
import { getSession } from '../../lib/auth';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Badge, Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../components/ui';

export default async function ComplianceLedgerPage() {
  const session = await getSession();
  const isAuthorized = session && (session.role === 'COMPLIANCE' || session.role === 'ADMIN');

  // Fetch compliance verification trails
  const complianceLogs = await db.complianceLog.findMany({
    include: {
      user: true,
      loan: true
    },
    orderBy: { verifiedAt: 'desc' },
    take: 50
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl font-black text-white">Platform Compliance & Regulatory Audit Ledger</h1>
            <span className="text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded px-1.5 py-0.5">SECURE</span>
          </div>
          <p className="text-slate-400 text-sm mt-1">Real-time inspection trace of AML screenings, sanction reviews, and loan risk evaluations.</p>
        </div>
        
        {isAuthorized && (
          <a 
            href="/api/compliance/report/export" 
            className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 px-4 py-2 rounded-lg font-bold text-xs shadow-lg transition-colors inline-block"
          >
            📥 Export CSV Ledger Report
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Compliance details checklist */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Continuous Checks</CardTitle>
              <CardDescription>Automated rules active across the platform.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="flex justify-between items-center p-3 bg-slate-950/60 border border-slate-800 rounded-lg">
                <div>
                  <p className="font-bold text-slate-300">DTI Underwriting Audit</p>
                  <p className="text-[10px] text-slate-500 mt-0.5 font-mono">Threshold set at Max 45.0%</p>
                </div>
                <Badge variant="success">Active</Badge>
              </div>

              <div className="flex justify-between items-center p-3 bg-slate-950/60 border border-slate-800 rounded-lg">
                <div>
                  <p className="font-bold text-slate-300">Sanctions Watchlist check</p>
                  <p className="text-[10px] text-slate-500 mt-0.5 font-mono">Domestic & OFAC database</p>
                </div>
                <Badge variant="success">Active</Badge>
              </div>

              <div className="flex justify-between items-center p-3 bg-slate-950/60 border border-slate-800 rounded-lg">
                <div>
                  <p className="font-bold text-slate-300">Audit Log Preservation</p>
                  <p className="text-[10px] text-slate-500 mt-0.5 font-mono">Prisma middleware ledger</p>
                </div>
                <Badge variant="success">Active</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="p-6 text-xs text-slate-500 space-y-2 border border-slate-800/80">
            <h4 className="font-bold text-slate-400 uppercase tracking-widest">Compliance Guidelines</h4>
            <p className="leading-relaxed">
              Section 326 of the USA PATRIOT Act requires fintech institutions to maintain automated records verifying member identity and to keep auditable tracking ledgers.
            </p>
          </Card>
        </div>

        {/* Verification trace logs */}
        <div className="lg:col-span-3 space-y-4">
          <h2 className="text-lg font-bold">Dynamic Execution Trace Logs ({complianceLogs.length})</h2>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Verified At</TableHead>
                    <TableHead>Verification Rule</TableHead>
                    <TableHead>Target Identity</TableHead>
                    <TableHead>Compliance Status</TableHead>
                    <TableHead>Audited Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {complianceLogs.map(log => (
                    <TableRow key={log.id}>
                      <TableCell className="font-mono text-[10px] text-slate-500">
                        {new Date(log.verifiedAt).toLocaleString()}
                      </TableCell>
                      <TableCell className="font-semibold text-slate-200 text-xs">
                        {log.ruleName}
                      </TableCell>
                      <TableCell className="text-xs text-slate-400">
                        {log.user ? log.user.name : log.loan ? `Loan #${log.loan.id.substring(0,6)}` : 'System wide'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={
                          log.status === 'PASSED' ? 'success' :
                          log.status === 'WARNING' ? 'warning' : 'danger'
                        }>
                          {log.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-slate-400 font-mono leading-relaxed max-w-xs truncate" title={log.details || ''}>
                        {log.details || 'N/A'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
