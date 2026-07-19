import React from 'react';
import Link from 'next/link';
import { Card, CardContent, Button } from '../components/ui';

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden bg-slate-950 text-white">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 relative z-10">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-full text-xs font-bold text-emerald-400">
            <span>✨ RE-ENGINEERING SECURE DEBT MARKETS</span>
          </div>

          <h1 className="text-5xl md:text-6xl font-black tracking-tight leading-tight">
            Institutional Lending <br/>
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-500 bg-clip-text text-transparent">
              Engineered for High-Yields
            </span>
          </h1>

          <p className="text-base md:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Apex Lending bridges sophisticated lenders with qualified, fully underwritten borrower opportunities. 
            Powered by automated KYC, secure smart risk assessment engines, and instant automated ledger accounting.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link href="/signup">
              <Button className="w-full sm:w-auto px-8 py-3.5 text-base font-bold text-slate-950">
                Get Started Today
              </Button>
            </Link>
            <Link href="/loans">
              <Button variant="secondary" className="w-full sm:w-auto px-8 py-3.5 text-base font-bold">
                Browse Active Offerings
              </Button>
            </Link>
          </div>
        </div>

        {/* Dynamic metrics section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24">
          <Card>
            <CardContent className="p-8 text-center space-y-2">
              <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest">Aggregate Financed</p>
              <h3 className="text-4xl font-extrabold text-white font-mono">$184,930,000</h3>
              <p className="text-xs text-slate-400">Inspected and verified against compliance metrics.</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-8 text-center space-y-2">
              <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Average Lender APY</p>
              <h3 className="text-4xl font-extrabold text-emerald-400 font-mono">11.45%</h3>
              <p className="text-xs text-slate-400">Backed by risk profiles and structured underwriting.</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-8 text-center space-y-2">
              <p className="text-[10px] text-amber-400 font-bold uppercase tracking-widest">Compliance Rating</p>
              <h3 className="text-4xl font-extrabold text-white font-mono">SOC2 / SEC</h3>
              <p className="text-xs text-slate-400">Fully audited multi-role ledgers and automated checks.</p>
            </CardContent>
          </Card>
        </div>

        {/* Features highlights */}
        <div className="mt-28 space-y-12">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Our Platform Core Ecosystem</h2>
            <p className="text-slate-400 text-sm max-w-md mx-auto">Enterprise modules coordinating in absolute precision.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-6 space-y-3">
              <div className="h-10 w-10 bg-indigo-500/10 text-indigo-400 rounded-lg flex items-center justify-center font-bold text-lg">🛡️</div>
              <h4 className="font-bold text-slate-200">KYC & Sanctioning</h4>
              <p className="text-xs text-slate-400">Instant AML checks matching against watchlists and restricted names dynamically.</p>
            </div>

            <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-6 space-y-3">
              <div className="h-10 w-10 bg-emerald-500/10 text-emerald-400 rounded-lg flex items-center justify-center font-bold text-lg">📊</div>
              <h4 className="font-bold text-slate-200">Algorithmic Risk Scoring</h4>
              <p className="text-xs text-slate-400">Instant score matching that categorizes loans from Grade A down to Grade F.</p>
            </div>

            <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-6 space-y-3">
              <div className="h-10 w-10 bg-teal-500/10 text-teal-400 rounded-lg flex items-center justify-center font-bold text-lg">⛓️</div>
              <h4 className="font-bold text-slate-200">Multi-Role Dashboards</h4>
              <p className="text-xs text-slate-400">Separate Borrower, Lender, Admin, and Compliance modules with restricted views.</p>
            </div>

            <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-6 space-y-3">
              <div className="h-10 w-10 bg-amber-500/10 text-amber-400 rounded-lg flex items-center justify-center font-bold text-lg">📄</div>
              <h4 className="font-bold text-slate-200">Regulatory Auditing</h4>
              <p className="text-xs text-slate-400">Full audit logging keeping transactional traces transparent for system inspectors.</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
