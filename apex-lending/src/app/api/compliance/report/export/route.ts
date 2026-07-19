import { NextResponse } from 'next/server';
import { db } from '../../../../../lib/db';
import { getSession } from '../../../../../lib/auth';

/**
 * Handles CSV export for Compliance and Admin audit reports.
 */
export async function GET() {
  const session = await getSession();

  if (!session || (session.role !== 'COMPLIANCE' && session.role !== 'ADMIN')) {
    return new NextResponse('Unauthorized: Access restricted to elevated roles.', { status: 403 });
  }

  // Fetch complete compliance logs
  const logs = await db.complianceLog.findMany({
    include: {
      user: true,
      loan: true
    },
    orderBy: { verifiedAt: 'desc' }
  });

  // Build CSV payload
  let csvContent = 'LogID,VerifiedAt,RuleName,Status,IdentityName,Details\n';

  for (const log of logs) {
    const logId = log.id;
    const verifiedAt = new Date(log.verifiedAt).toISOString();
    const ruleName = `"${log.ruleName.replace(/"/g, '""')}"`;
    const status = log.status;
    const identityName = `"${(log.user?.name || log.loan?.id || 'System').replace(/"/g, '""')}"`;
    const details = `"${(log.details || '').replace(/"/g, '""')}"`;

    csvContent += `${logId},${verifiedAt},${ruleName},${status},${identityName},${details}\n`;
  }

  // Set response headers to prompt browser file download
  const headers = new Headers();
  headers.set('Content-Type', 'text/csv');
  headers.set('Content-Disposition', 'attachment; filename=apex_compliance_audit_ledger.csv');
  headers.set('Cache-Control', 'no-store, max-age=0');

  return new NextResponse(csvContent, {
    status: 200,
    headers
  });
}
