import { getSession } from '../../lib/auth';
import { redirect } from 'next/navigation';

export default async function DashboardPage() {
  const session = await getSession();

  if (!session) {
    redirect('/login?error=Session+expired.+Please+log+in+again.');
  }

  // Redirect to their tailored role landing zones
  switch (session.role) {
    case 'ADMIN':
      redirect('/admin');
    case 'COMPLIANCE':
      redirect('/compliance');
    case 'LENDER':
      redirect('/lender');
    case 'BORROWER':
    default:
      redirect('/borrower');
  }
}
