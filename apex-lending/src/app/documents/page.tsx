import React from 'react';
import Link from 'next/link';
import { db } from '../../lib/db';
import { getSession } from '../../lib/auth';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Badge, Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../components/ui';
import { uploadDocumentFile } from './actions';

export default async function DocumentsPage({
  searchParams
}: {
  searchParams: { success?: string; error?: string }
}) {
  const session = await getSession();
  if (!session) {
    return <div className="p-8 text-center text-rose-400 font-mono">Authentication required.</div>;
  }

  // Fetch all documents associated with this user
  const documents = await db.document.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-white">Your Document Repository</h1>
          <p className="text-slate-400 text-sm mt-1">Direct safe-upload storage for income proofs, tax records, and identity files.</p>
        </div>
        <Link href="/dashboard">
          <Button variant="secondary" className="text-xs">← Back to Dashboard</Button>
        </Link>
      </div>

      {searchParams.success && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm rounded-xl font-medium">
          {searchParams.success}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upload form */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Safe Upload New File</CardTitle>
            <CardDescription>Drag or select files to store securely in your vault.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={uploadDocumentFile} className="space-y-4">
              <div className="space-y-1.5 text-xs">
                <label className="text-slate-400 font-semibold uppercase tracking-wider">Document Name</label>
                <input 
                  name="name" 
                  type="text" 
                  placeholder="e.g. Tax_Return_2025.pdf"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  required
                />
              </div>

              <div className="space-y-1.5 text-xs">
                <label className="text-slate-400 font-semibold uppercase tracking-wider">Document Category</label>
                <select 
                  name="category"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  required
                >
                  <option value="INCOME_PROOF">Proof of Income (W2 / Paystub)</option>
                  <option value="TAX_RETURN">IRS Tax returns (1040 forms)</option>
                  <option value="KYC">Identity verification scan (DL/Passport)</option>
                  <option value="LOAN_AGREEMENT">Executed Loan Agreement Contracts</option>
                </select>
              </div>

              {/* Mock upload selection element */}
              <div className="space-y-1.5 text-xs">
                <label className="text-slate-400 font-semibold uppercase tracking-wider">Select PDF/Image File</label>
                <input 
                  type="file"
                  accept=".pdf, .jpeg, .jpg, .png"
                  className="w-full bg-slate-950 border border-slate-800 border-dashed rounded-lg p-6 text-sm text-slate-500 hover:border-emerald-500/50 transition-colors focus:outline-none"
                />
                <input type="hidden" name="mockUrl" value="/uploads/mock_generated_document.pdf" />
              </div>

              <Button type="submit" className="w-full py-2.5 text-xs font-bold">
                Securely Upload File
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Existing vault document explorer */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold">Safe Storage Vault ({documents.length} files)</h2>
          
          {documents.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center text-slate-500 text-sm font-mono">
                No documents uploaded. Keep your folder organized to accelerate underwriting approvals.
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Filename</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Added Date</TableHead>
                      <TableHead>Verification Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {documents.map(doc => (
                      <TableRow key={doc.id}>
                        <TableCell className="font-semibold text-slate-200 text-xs">
                          <span className="mr-2">📄</span> {doc.name}
                        </TableCell>
                        <TableCell className="text-xs text-slate-400 uppercase font-mono">
                          {doc.category.replace('_', ' ')}
                        </TableCell>
                        <TableCell className="text-xs font-mono text-slate-500">
                          {new Date(doc.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Badge variant={
                            doc.status === 'APPROVED' ? 'success' :
                            doc.status === 'REJECTED' ? 'danger' : 'warning'
                          }>
                            {doc.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
