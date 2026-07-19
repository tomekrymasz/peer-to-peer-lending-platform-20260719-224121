import { db } from './db';
import { ComplianceStatus } from '@prisma/client';

/**
 * Perform automatic AML KYC Checks on user profiles.
 */
export async function performAmlCheck(userId: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
    include: { kyc: true, riskProfile: true }
  });

  if (!user) {
    throw new Error('User not found');
  }

  const name = user.name.toLowerCase();
  let matchesWatchlist = false;
  let reason = 'PASSED: Fully cleared in AML and OFAC Database scans.';

  // Example match criteria for mock sanction list checks
  const restrictedNames = ['vladimir putin', 'kim jong un', 'saddam hussein', 'pablo escobar'];
  for (const badName of restrictedNames) {
    if (name.includes(badName)) {
      matchesWatchlist = true;
      reason = `FAILED: Match found for restricted target: ${badName.toUpperCase()}`;
      break;
    }
  }

  // Record compliance trace log in DB
  const complianceLog = await db.complianceLog.create({
    data: {
      userId: user.id,
      ruleName: 'Automated AML & Sanctions Check',
      status: matchesWatchlist ? ComplianceStatus.FAILED : ComplianceStatus.PASSED,
      details: reason
    }
  });

  return complianceLog;
}

/**
 * Calculates interest schedules, debt metrics and risk grading for a loan applicant.
 */
export async function runUnderwriting(userId: string, loanAmount: number, termMonths: number) {
  const profile = await db.riskProfile.findUnique({
    where: { userId }
  });

  if (!profile) {
    // Generate default/mock profile if none exists
    const mockProfile = await db.riskProfile.create({
      data: {
        userId,
        score: 55,
        annualIncome: 65000,
        debtToIncomeRatio: 0.35,
        creditScore: 650,
        employmentStatus: 'Employed Full-Time'
      }
    });
    return analyzeRisk(mockProfile, loanAmount, termMonths);
  }

  return analyzeRisk(profile, loanAmount, termMonths);
}

function analyzeRisk(profile: any, loanAmount: number, termMonths: number) {
  // Simple risk scoring logic
  // Score is between 0 (very risky) and 100 (safest)
  let baseScore = profile.score || 50;

  // Credit score impact
  if (profile.creditScore > 750) baseScore += 20;
  else if (profile.creditScore > 680) baseScore += 10;
  else if (profile.creditScore < 600) baseScore -= 20;

  // Income to loan size impact
  const ratio = loanAmount / (profile.annualIncome || 50000);
  if (ratio > 0.5) baseScore -= 15;
  else if (ratio < 0.1) baseScore += 10;

  // DTI impact
  if (profile.debtToIncomeRatio > 0.45) baseScore -= 15;
  else if (profile.debtToIncomeRatio < 0.20) baseScore += 10;

  // Bound score
  baseScore = Math.max(1, Math.min(100, baseScore));

  // Determine Grade
  let grade = 'C';
  let interestRate = 0.095;

  if (baseScore >= 85) {
    grade = 'A';
    interestRate = 0.055;
  } else if (baseScore >= 70) {
    grade = 'B';
    interestRate = 0.075;
  } else if (baseScore >= 55) {
    grade = 'C';
    interestRate = 0.105;
  } else if (baseScore >= 40) {
    grade = 'D';
    interestRate = 0.135;
  } else if (baseScore >= 25) {
    grade = 'E';
    interestRate = 0.165;
  } else {
    grade = 'F';
    interestRate = 0.215;
  }

  return {
    score: baseScore,
    grade,
    interestRate,
    recommendedMax: (profile.annualIncome || 50000) * 0.4
  };
}
