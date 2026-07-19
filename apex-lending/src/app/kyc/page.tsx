import React from 'react';
import Link from 'next/link';
import { db } from '../../lib/db';
import { getSession } from '../../lib/auth';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Badge } from '../../components/ui';
import { submitKycForm } from './actions';

export default async function KycPage({
  searchParams
}: {
  searchParams: { success?: string; error?: string }
}) {
  const session = await getSession();
  if (!session) {
    return <div className="p-8 text-center text-rose-400 font-mono">Authentication required.</div>;
  }

  // Look up existing KYC registration
  const user = await db.user.findUnique({
    where: { id: session.userId },
    include: { kyc: true }
  });

  const kyc = user?.kyc;

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <div className="mb-6">
        <Link href="/dashboard" className="text-xs text-slate-400 hover:text-white">← Return to Dashboard</Link>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle>Anti-Money Laundering (AML) & KYC Identity Registration</CardTitle>
              <CardDescription>
                Federal banking regulations require verifying your legal name, document number, and residency details.
              </CardDescription>
            </div>
            {kyc && (
              <Badge variant={
                kyc.status === 'APPROVED' ? 'success' :
                kyc.status === 'REJECTED' ? 'danger' : 'warning'
              }>
                {kyc.status}
              </Badge>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {searchParams.success && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-lg font-medium">
              {searchParams.success}
            </div>
          )}

          {kyc && kyc.status === 'APPROVED' ? (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl space-y-2 text-xs">
              <h4 className="font-bold text-emerald-400 uppercase tracking-widest">✅ Verification Successful</h4>
              <p className="text-slate-400 leading-relaxed font-semibold">
                Your credentials have been successfully approved by our automated KYC compliance checks. Your account limits have been unlocked for unlimited marketplace operations.
              </p>
              <div className="pt-2 text-[10px] text-slate-500 font-mono">
                <p>Category: {kyc.documentType}</p>
                <p>Number: {kyc.documentNumber.replace(/.(?=.{4})/g, '*')}</p>
                <p>Reviewed: {kyc.reviewedAt ? new Date(kyc.reviewedAt).toLocaleDateString() : 'N/A'}</p>
              </div>
            </div>
          ) : (
            <form action={submitKycForm} className="space-y-4">
              <div className="space-y-1.5 text-xs">
                <label className="text-slate-400 font-semibold uppercase tracking-wider">Governing ID Category</label>
                <select 
                  name="documentType"
                  defaultValue={kyc?.documentType || 'PASSPORT'}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  required
                >
                  <option value="PASSPORT">Passport Book (International)</option>
                  <option value="DRIVERS_LICENSE">Drivers License (Domestic State)</option>
                  <option value="STATE_ID">Non-Driver State Identity Card</option>
                  <option value="TAX_ID">Federal Business/Tax Registration ID</option>
                </select>
              </div>

              <div className="space-y-1.5 text-xs">
                <label className="text-slate-400 font-semibold uppercase tracking-wider">Document Reference Number</label>
                <input 
                  name="documentNumber" 
                  type="text" 
                  placeholder="e.g. AA00889912"
                  defaultValue={kyc?.documentNumber || ''}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  required
                />
              </div>

              <div className="space-y-1.5 text-xs">
                <label className="text-slate-400 font-semibold uppercase tracking-wider">Notes & Special Disclosures</label>
                <textarea 
                  name="notes" 
                  rows={3}
                  placeholder="Optional details or address sync updates..."
                  defaultValue={kyc?.notes || ''}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-[10px] text-amber-400 leading-relaxed">
                🔔 <strong>Verification Notice:</strong> Confirm that the document number and legal name provided match your banking profiles exactly. Discrepancies require manually reviewing files which can extend clearance by 2 business days.
              </div>

              <Button type="submit" className="w-full py-2.5 text-xs font-bold">
                Submit ID For Review
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
