import React from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Button } from '../../../components/ui';
import { createLoanApplication } from './actions';
import { getSession } from '../../../lib/auth';

export default async function ApplyPage({
  searchParams
}: {
  searchParams: { error?: string }
}) {
  const session = await getSession();
  if (!session || session.role !== 'BORROWER') {
    return <div className="p-8 text-center text-rose-400">Unauthorized borrower entry.</div>;
  }

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <div className="mb-6 flex justify-between items-center">
        <Link href="/borrower" className="text-xs text-slate-400 hover:text-white">← Return to Overview</Link>
        <span className="text-xs text-slate-500 font-mono">STEP 1 OF 2</span>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Submit Loan Financing Application</CardTitle>
          <CardDescription>
            Fill out requested financing metrics. Our underwriting calculations determine dynamic interest rates in real-time.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={createLoanApplication} className="space-y-6">
            {searchParams.error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg font-medium">
                {searchParams.error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5 text-xs">
                <label className="text-slate-400 font-semibold uppercase tracking-wider">Requested Financing Amount ($)</label>
                <input 
                  name="amount" 
                  type="number" 
                  placeholder="25000"
                  min="1000"
                  max="100000"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  required
                />
                <span className="text-[10px] text-slate-500 mt-1 block">Allowed range: $1,000 - $100,000</span>
              </div>

              <div className="space-y-1.5 text-xs">
                <label className="text-slate-400 font-semibold uppercase tracking-wider">Repayment Term Period</label>
                <select 
                  name="termMonths"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  required
                >
                  <option value="12">12 Months (1 Year)</option>
                  <option value="24">24 Months (2 Years)</option>
                  <option value="36">36 Months (3 Years)</option>
                  <option value="60">60 Months (5 Years)</option>
                </select>
                <span className="text-[10px] text-slate-500 mt-1 block">Longer terms impact grade score profile</span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="text-slate-400 font-semibold uppercase tracking-wider">Core Loan Purpose</label>
              <select 
                name="purpose"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                required
              >
                <option value="Debt Consolidation">Debt Consolidation</option>
                <option value="Business Expansion">Business Expansion / Working Capital</option>
                <option value="Home Renovation">Home Renovation / Improvement</option>
                <option value="Professional Certification">Education / Certifications</option>
                <option value="Medical Expenses">Medical Expenses</option>
              </select>
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="text-slate-400 font-semibold uppercase tracking-wider">Detailed Financing Description</label>
              <textarea 
                name="description" 
                rows={4}
                placeholder="Briefly explain what this capital will achieve and outline your capacity to maintain the schedule..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                required
              />
              <span className="text-[10px] text-slate-500 mt-1 block">Be descriptive; listings are visible to prospective lenders.</span>
            </div>

            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl space-y-2">
              <h5 className="text-xs font-bold text-amber-400 uppercase tracking-widest">⚠️ Compliance Notification</h5>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                By clicking submit, you authorize Apex Lending to evaluate your current risk score and run an automated background screening matching your legal name against domestic and international watchlists.
              </p>
            </div>

            <div className="flex gap-4">
              <Link href="/borrower" className="w-1/2">
                <Button variant="secondary" className="w-full py-2.5">Cancel</Button>
              </Link>
              <Button type="submit" className="w-1/2 py-2.5">Analyze & Submit</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
