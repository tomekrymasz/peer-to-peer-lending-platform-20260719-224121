import React from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Button } from '../../components/ui';
import { loginUser, logoutUser } from './actions';
import { getSession } from '../../lib/auth';

export default async function LoginPage({
  searchParams
}: {
  searchParams: { logout?: string; error?: string }
}) {
  const session = await getSession();

  // If client requested logout via url parameter
  if (searchParams.logout === '1') {
    await logoutUser();
  }

  return (
    <div className="max-w-md mx-auto my-20 px-4">
      {session ? (
        <Card>
          <CardHeader>
            <CardTitle>Session Active</CardTitle>
            <CardDescription>You are logged in as {session.name}.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-slate-400">
              Go to your personalized dashboard to inspect active assets or apply for funding options.
            </p>
            <div className="flex flex-col gap-2">
              <Link href="/dashboard">
                <Button className="w-full">Open Dashboard</Button>
              </Link>
              <Link href="/login?logout=1">
                <Button variant="secondary" className="w-full text-rose-400 hover:text-rose-300">
                  Sign Out of Account
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Sign In to Apex</CardTitle>
            <CardDescription>Enter credentials to access your financial portfolio.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={loginUser} className="space-y-4">
              {searchParams.error && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg font-medium">
                  {searchParams.error}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Email Address</label>
                <input 
                  name="email" 
                  type="email" 
                  placeholder="name@company.com"
                  defaultValue="admin@apexlending.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Password</label>
                  <Link href="/login" className="text-xs text-emerald-400 hover:underline">Forgot password?</Link>
                </div>
                <input 
                  name="password" 
                  type="password" 
                  placeholder="••••••••••••"
                  defaultValue="password"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  required
                />
              </div>

              <Button type="submit" className="w-full py-2.5">Sign In</Button>
            </form>

            <div className="relative my-6 text-center">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-800" /></div>
              <span className="relative bg-slate-900 px-3 text-xs text-slate-500 uppercase tracking-widest font-semibold">Demo Accounts</span>
            </div>

            <div className="space-y-2 text-xs text-slate-400 bg-slate-950/40 border border-slate-800/60 p-4 rounded-lg font-mono">
              <p>🔑 <span className="font-bold text-slate-300">Admin:</span> admin@apexlending.com / password</p>
              <p>🔑 <span className="font-bold text-slate-300">Borrower:</span> john.borrower@gmail.com / password</p>
              <p>🔑 <span className="font-bold text-slate-300">Lender:</span> investor.bob@outlook.com / password</p>
              <p>🔑 <span className="font-bold text-slate-300">Compliance:</span> compliance@apexlending.com / password</p>
            </div>

            <p className="text-center text-xs text-slate-400 mt-6">
              New to Apex? <Link href="/signup" className="text-emerald-400 hover:underline">Create a free account</Link>
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
