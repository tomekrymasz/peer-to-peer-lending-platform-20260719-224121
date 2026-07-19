import React from 'react';
import { getSession } from '../lib/auth';
import Link from 'next/link';

export async function Navbar() {
  const session = await getSession();

  return (
    <nav className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center space-x-8">
            <Link href="/" className="flex items-center space-x-2">
              <span className="text-xl font-black bg-gradient-to-r from-emerald-400 via-teal-400 to-indigo-500 bg-clip-text text-transparent tracking-tight">
                APEX LENDING
              </span>
              <span className="text-[10px] uppercase font-bold text-slate-500 border border-slate-800 rounded px-1.5 py-0.5 bg-slate-900/60">
                PROD
              </span>
            </Link>

            <div className="hidden md:flex space-x-6 text-sm font-medium text-slate-300">
              <Link href="/loans" className="hover:text-emerald-400 transition-colors">
                Investment Listings
              </Link>
              {session && (
                <>
                  <Link href="/dashboard" className="hover:text-emerald-400 transition-colors font-bold">
                    Go to Dashboard
                  </Link>
                  <Link href="/compliance" className="hover:text-emerald-400 transition-colors">
                    Compliance Ledger
                  </Link>
                  <Link href="/documents" className="hover:text-emerald-400 transition-colors">
                    Document Safe
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {session ? (
              <div className="flex items-center space-x-4">
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-semibold text-slate-200">{session.name}</p>
                  <p className="text-[10px] text-emerald-400 font-mono tracking-wider">{session.role}</p>
                </div>
                <div className="h-8 w-8 rounded-full bg-emerald-600 flex items-center justify-center font-bold text-white text-sm">
                  {session.name.charAt(0)}
                </div>
                <Link 
                  href="/login?logout=1" 
                  className="text-xs bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-rose-400 border border-slate-800 px-3 py-1.5 rounded-lg font-medium transition-colors"
                >
                  Sign Out
                </Link>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link href="/login" className="text-sm font-medium text-slate-300 hover:text-white px-3 py-2">
                  Sign In
                </Link>
                <Link 
                  href="/signup" 
                  className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs px-4 py-2 rounded-lg transition-colors shadow-lg shadow-emerald-500/20"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-slate-900 bg-slate-950 py-12 text-slate-500 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
        <div>
          <p className="font-semibold text-slate-400">© 2026 Apex Lending Corp. All Rights Reserved.</p>
          <p className="mt-1">Regulated Fintech Lending and Investment Security Platform. NMLS ID: 99881122.</p>
        </div>
        <div className="flex space-x-6">
          <Link href="/compliance" className="hover:text-slate-300 transition-colors">Compliance Rules</Link>
          <a href="#" className="hover:text-slate-300 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-slate-300 transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-slate-300 transition-colors">Risk Disclosures</a>
        </div>
      </div>
    </footer>
  );
}
