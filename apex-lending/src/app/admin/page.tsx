import React from 'react';
import Link from 'next/link';
import { db } from '../../lib/db';
import { getSession } from '../../lib/auth';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, Badge } from '../../components/ui';

export default async function AdminDashboardPage() {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    return <div className="p-8 text-center text-rose-400 font-mono font-bold">UNAUTHORIZED: ADMIN ACCESS RESTRICTED</div>;
  }

  // Retrieve count metrics
  const totalUsersCount = await db.user.count();
  const totalLoansCount = await db.loan.count();
  const activeLoansCount = await db.loan.count({ where: { status: 'ACTIVE' } });
  
  // Aggregate statistics
  const loans = await db.loan.findMany();
  const totalVolume = loans.reduce((sum, l) => sum + l.amount, 0);

  // Retrieve complete transaction audit records
  const auditLogs = await db.auditLog.findMany({
    include: { user: true },
    orderBy: { createdAt: 'desc' },
    take: 15
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Admin header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 border border-slate-800 p-8 rounded-2xl gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-3xl font-black text-white">System Admin Control Center</h1>
            <span className="text-[10px] font-mono font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded px-1.5 py-0.5">MASTER CONTROL</span>
          </div>
          <p className="text-slate-400 text-sm mt-1">Platform management console. Inspect transactions, verify compliance logs, and export audit sheets.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/compliance">
            <Button variant="secondary" className="text-xs">
              Review Compliance Checks
            </Button>
          </Link>
          <a 
            href="/api/compliance/report/export" 
            className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 px-4 py-2 rounded-lg font-bold text-xs shadow-lg transition-colors inline-block"
          >
            📥 Export CSV Ledger Report
          </a>
        </div>
      </div>

      {/* Grid metrics widgets */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Total Platform Volume</p>
            <h3 className="text-3xl font-extrabold text-white mt-2 font-mono">${totalVolume.toLocaleString()}</h3>
            <p className="text-xs text-slate-500 mt-2">Aggregate total of all approved & drafted notes.</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Registered Accounts</p>
            <h3 className="text-3xl font-extrabold text-emerald-400 mt-2 font-mono">{totalUsersCount}</h3>
            <p className="text-xs text-slate-500 mt-2">Active borrowers, lenders, and compliance staff.</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Active Loan Contracts</p>
            <h3 className="text-3xl font-extrabold text-white mt-2 font-mono">{activeLoansCount}</h3>
            <p className="text-xs text-slate-500 mt-2">Loans currently outstanding and paying interest.</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Submitted Applications</p>
            <h3 className="text-3xl font-extrabold text-amber-400 mt-2 font-mono">{totalLoansCount}</h3>
            <p className="text-xs text-slate-500 mt-2">Includes active, approved, and underwritten loans.</p>
          </CardContent>
        </Card>
      </div>

      {/* Audit Log trail lists */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold">Platform Safety Audit Trails (Recent 15 Operations)</h2>
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Audit Date</TableHead>
                  <TableHead>Operator Identity</TableHead>
                  <TableHead>Action Category</TableHead>
                  <TableHead>Network IP</TableHead>
                  <TableHead>Operational Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {auditLogs.map(log => (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono text-[10px] text-slate-500">
                      {new Date(log.createdAt).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-xs font-semibold text-slate-300">
                      {log.user ? `${log.user.name} (${log.user.role})` : 'System Daemon'}
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        log.action.includes('REPAYMENT') || log.action.includes('INVESTED') ? 'success' :
                        log.action.includes('LOGIN') ? 'info' : 'warning'
                      }>
                        {log.action}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-400">
                      {log.ipAddress || '127.0.0.1'}
                    </TableCell>
                    <TableCell className="text-xs text-slate-400 font-mono">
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
  );
}
