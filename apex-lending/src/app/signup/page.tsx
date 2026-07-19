import React from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Button } from '../../components/ui';
import { signupUser } from './actions';

export default function SignupPage({
  searchParams
}: {
  searchParams: { error?: string }
}) {
  return (
    <div className="max-w-md mx-auto my-16 px-4">
      <Card>
        <CardHeader>
          <CardTitle>Create Free Account</CardTitle>
          <CardDescription>Register your legal profile to start investing or applying for funding.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={signupUser} className="space-y-4">
            {searchParams.error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg font-medium">
                {searchParams.error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Full Legal Name</label>
              <input 
                name="name" 
                type="text" 
                placeholder="Jane Doe"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Email Address</label>
              <input 
                name="email" 
                type="email" 
                placeholder="jane@company.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Account Role Class</label>
              <select 
                name="role"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                required
              >
                <option value="BORROWER">Borrower - I want to apply for credit and loans</option>
                <option value="LENDER">Lender - I want to build a portfolio of yield assets</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Secure Password</label>
              <input 
                name="password" 
                type="password" 
                placeholder="••••••••••••"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                required
              />
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed">
              By creating an account you agree to undergo standard automated regulatory anti-money laundering (AML) verification checks.
            </p>

            <Button type="submit" className="w-full py-2.5">Create Legal Account</Button>
          </form>

          <p className="text-center text-xs text-slate-400 mt-6">
            Already registered? <Link href="/login" className="text-emerald-400 hover:underline">Sign In</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
