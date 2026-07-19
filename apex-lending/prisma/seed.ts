import { PrismaClient, Role, LoanStatus, InvestmentStatus, PaymentStatus, PaymentType, DocumentCategory, DocumentStatus, KycStatus, RiskGrade, RiskTolerance, TransactionType, TransactionStatus, ComplianceStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Clearing database tables...');
  await prisma.auditLog.deleteMany();
  await prisma.complianceLog.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.portfolio.deleteMany();
  await prisma.riskProfile.deleteMany();
  await prisma.kyc.deleteMany();
  await prisma.document.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.investment.deleteMany();
  await prisma.loan.deleteMany();
  await prisma.user.deleteMany();

  console.log('Seeding compliance & audit users...');
  
  // Create Admins
  const admin = await prisma.user.create({
    data: {
      email: 'admin@apexlending.com',
      name: 'Elena Rostova',
      role: Role.ADMIN,
      status: 'ACTIVE',
      passwordHash: '$2b$12$K1r6fS5NfXU0K9Y3y4Z2eOeXw1C5W7wN9Y3y4Z2eOeXw1C5W7wN9Y', // bcrypt mock hash
      kyc: {
        create: {
          documentType: 'PASSPORT',
          documentNumber: 'US-ADM-88321',
          status: KycStatus.APPROVED,
          reviewedAt: new Date(),
          notes: 'Pre-vetted operational administrator.'
        }
      },
      riskProfile: {
        create: {
          score: 85,
          grade: RiskGrade.A,
          annualIncome: 185000,
          employmentStatus: 'Employed Full-Time',
          creditScore: 810,
          debtToIncomeRatio: 0.12
        }
      }
    }
  });

  const complianceOfficer = await prisma.user.create({
    data: {
      email: 'compliance@apexlending.com',
      name: 'Marcus Vance',
      role: Role.COMPLIANCE,
      status: 'ACTIVE',
      passwordHash: '$2b$12$K1r6fS5NfXU0K9Y3y4Z2eOeXw1C5W7wN9Y3y4Z2eOeXw1C5W7wN9Y',
      kyc: {
        create: {
          documentType: 'PASSPORT',
          documentNumber: 'US-CMP-77621',
          status: KycStatus.APPROVED,
          reviewedAt: new Date(),
          notes: 'Chief compliance integrity reviewer.'
        }
      }
    }
  });

  // Create Borrowers
  console.log('Seeding borrower users & profiles...');
  const borrower1 = await prisma.user.create({
    data: {
      email: 'john.borrower@gmail.com',
      name: 'John Miller',
      role: Role.BORROWER,
      status: 'ACTIVE',
      passwordHash: '$2b$12$K1r6fS5NfXU0K9Y3y4Z2eOeXw1C5W7wN9Y3y4Z2eOeXw1C5W7wN9Y',
      kyc: {
        create: {
          documentType: 'DRIVERS_LICENSE',
          documentNumber: 'DL-99881122',
          status: KycStatus.APPROVED,
          reviewedAt: new Date(),
          reviewerId: admin.id,
          notes: 'Drivers license uploaded, matches address and photo matches selfie.'
        }
      },
      riskProfile: {
        create: {
          score: 62,
          grade: RiskGrade.C,
          annualIncome: 75000,
          employmentStatus: 'Salaried Professional',
          creditScore: 680,
          debtToIncomeRatio: 0.28
        }
      }
    }
  });

  const borrower2 = await prisma.user.create({
    data: {
      email: 'sarah.loans@yahoo.com',
      name: 'Sarah Jenkins',
      role: Role.BORROWER,
      status: 'ACTIVE',
      passwordHash: '$2b$12$K1r6fS5NfXU0K9Y3y4Z2eOeXw1C5W7wN9Y3y4Z2eOeXw1C5W7wN9Y',
      kyc: {
        create: {
          documentType: 'STATE_ID',
          documentNumber: 'ID-44229911',
          status: KycStatus.PENDING,
          notes: 'Awaiting secondary address check.'
        }
      },
      riskProfile: {
        create: {
          score: 41,
          grade: RiskGrade.E,
          annualIncome: 42000,
          employmentStatus: 'Freelancer',
          creditScore: 590,
          debtToIncomeRatio: 0.45
        }
      }
    }
  });

  // Create Lenders
  console.log('Seeding lender users & portfolios...');
  const lender1 = await prisma.user.create({
    data: {
      email: 'investor.bob@outlook.com',
      name: 'Robert Sterling',
      role: Role.LENDER,
      status: 'ACTIVE',
      passwordHash: '$2b$12$K1r6fS5NfXU0K9Y3y4Z2eOeXw1C5W7wN9Y3y4Z2eOeXw1C5W7wN9Y',
      kyc: {
        create: {
          documentType: 'PASSPORT',
          documentNumber: 'US-LND-11002',
          status: KycStatus.APPROVED,
          reviewedAt: new Date(),
          reviewerId: admin.id,
          notes: 'High Net Worth Individual accredited validation done.'
        }
      },
      portfolio: {
        create: {
          balance: 145000.0,
          investedAmount: 50000.0,
          interestEarned: 2450.0,
          riskTolerance: RiskTolerance.MEDIUM,
          autoInvest: true
        }
      }
    }
  });

  const lender2 = await prisma.user.create({
    data: {
      email: 'alice.capital@fund.com',
      name: 'Alice Henderson',
      role: Role.LENDER,
      status: 'ACTIVE',
      passwordHash: '$2b$12$K1r6fS5NfXU0K9Y3y4Z2eOeXw1C5W7wN9Y3y4Z2eOeXw1C5W7wN9Y',
      kyc: {
        create: {
          documentType: 'PASSPORT',
          documentNumber: 'US-LND-22114',
          status: KycStatus.APPROVED,
          reviewedAt: new Date(),
          notes: 'Institutional partner compliance approved.'
        }
      },
      portfolio: {
        create: {
          balance: 500000.0,
          investedAmount: 120000.0,
          interestEarned: 9810.0,
          riskTolerance: RiskTolerance.HIGH,
          autoInvest: false
        }
      }
    }
  });

  // Create Loans
  console.log('Seeding enterprise loans...');
  const activeLoan1 = await prisma.loan.create({
    data: {
      borrowerId: borrower1.id,
      amount: 25000.0,
      interestRate: 0.085,
      termMonths: 36,
      status: LoanStatus.ACTIVE,
      purpose: 'Debt Consolidation',
      description: 'Consolidating higher interest revolving credit cards into a fixed standard term loan.',
      riskGrade: RiskGrade.B,
      complianceLogs: {
        create: {
          ruleName: 'Debt-to-Income Audit Check',
          status: ComplianceStatus.PASSED,
          details: 'DTI calculated at 28.0% which matches policy requirements under 45%.'
        }
      }
    }
  });

  const fundingLoan2 = await prisma.loan.create({
    data: {
      borrowerId: borrower2.id,
      amount: 15000.0,
      interestRate: 0.145,
      termMonths: 24,
      status: LoanStatus.APPROVED,
      purpose: 'Home Improvement',
      description: 'Remodeling the backyard patio area and upgrading electrical capacity.',
      riskGrade: RiskGrade.D,
      complianceLogs: {
        create: {
          ruleName: 'AML Sanction Screening',
          status: ComplianceStatus.PASSED,
          details: 'Zero positive hits in international target financial watchlists.'
        }
      }
    }
  });

  const appliedLoan3 = await prisma.loan.create({
    data: {
      borrowerId: borrower1.id,
      amount: 8000.0,
      interestRate: 0.062,
      termMonths: 12,
      status: LoanStatus.APPLIED,
      purpose: 'Professional Certification',
      description: 'Financing advanced cloud architecture training and cybersecurity validation courses.',
      riskGrade: RiskGrade.A
    }
  });

  // Investments
  console.log('Seeding investment records...');
  const inv1 = await prisma.investment.create({
    data: {
      lenderId: lender1.id,
      loanId: activeLoan1.id,
      amount: 10000.0,
      status: InvestmentStatus.ACTIVE,
    }
  });

  const inv2 = await prisma.investment.create({
    data: {
      lenderId: lender2.id,
      loanId: activeLoan1.id,
      amount: 15000.0,
      status: InvestmentStatus.ACTIVE,
    }
  });

  // Payments Schedule
  console.log('Seeding loan repayment schedules...');
  await prisma.payment.createMany({
    data: [
      {
        loanId: activeLoan1.id,
        investmentId: inv1.id,
        amount: 315.68,
        dueDate: new Date('2026-06-15'),
        paidDate: new Date('2026-06-14'),
        status: PaymentStatus.PAID,
        type: PaymentType.PRINCIPAL
      },
      {
        loanId: activeLoan1.id,
        investmentId: inv2.id,
        amount: 473.52,
        dueDate: new Date('2026-06-15'),
        paidDate: new Date('2026-06-14'),
        status: PaymentStatus.PAID,
        type: PaymentType.PRINCIPAL
      },
      {
        loanId: activeLoan1.id,
        investmentId: inv1.id,
        amount: 315.68,
        dueDate: new Date('2026-07-15'),
        paidDate: null,
        status: PaymentStatus.OVERDUE,
        type: PaymentType.PRINCIPAL
      },
      {
        loanId: activeLoan1.id,
        investmentId: inv2.id,
        amount: 473.52,
        dueDate: new Date('2026-07-15'),
        paidDate: null,
        status: PaymentStatus.OVERDUE,
        type: PaymentType.PRINCIPAL
      },
      {
        loanId: activeLoan1.id,
        investmentId: inv1.id,
        amount: 315.68,
        dueDate: new Date('2026-08-15'),
        paidDate: null,
        status: PaymentStatus.SCHEDULED,
        type: PaymentType.PRINCIPAL
      },
      {
        loanId: activeLoan1.id,
        investmentId: inv2.id,
        amount: 473.52,
        dueDate: new Date('2026-08-15'),
        paidDate: null,
        status: PaymentStatus.SCHEDULED,
        type: PaymentType.PRINCIPAL
      }
    ]
  });

  // Seed Transactions
  console.log('Seeding transactional ledgers...');
  await prisma.transaction.createMany({
    data: [
      {
        userId: lender1.id,
        amount: 150000.0,
        type: TransactionType.DEPOSIT,
        status: TransactionStatus.COMPLETED,
        reference: 'WIRE-US-992211'
      },
      {
        userId: lender1.id,
        amount: -10000.0,
        type: TransactionType.INVESTMENT,
        status: TransactionStatus.COMPLETED,
        reference: `INV-LN-${activeLoan1.id.substring(0,6)}`
      },
      {
        userId: borrower1.id,
        amount: 25000.0,
        type: TransactionType.DEPOSIT,
        status: TransactionStatus.COMPLETED,
        reference: `LOAN-DISB-${activeLoan1.id.substring(0,6)}`
      },
      {
        userId: borrower1.id,
        amount: -789.20,
        type: TransactionType.PAYMENT_MADE,
        status: TransactionStatus.COMPLETED,
        reference: 'ACH-DEBIT-P01'
      }
    ]
  });

  // Seed documents
  console.log('Seeding corporate document repository...');
  await prisma.document.createMany({
    data: [
      {
        userId: borrower1.id,
        loanId: activeLoan1.id,
        name: 'W2_Income_Statement_2025.pdf',
        fileType: 'application/pdf',
        url: '/uploads/documents/borrowers/W2_Income_Statement_2025.pdf',
        category: DocumentCategory.INCOME_PROOF,
        status: DocumentStatus.APPROVED,
        hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
      },
      {
        userId: borrower2.id,
        loanId: fundingLoan2.id,
        name: 'Selfie_Verification.jpeg',
        fileType: 'image/jpeg',
        url: '/uploads/documents/borrowers/Selfie_Verification.jpeg',
        category: DocumentCategory.KYC,
        status: DocumentStatus.PENDING,
        hash: 'b6e82846fc47c413c9e5e3a891789c19b0aa37e8c39b231920cae88d6e3c3328'
      }
    ]
  });

  // Seed compliance logs
  console.log('Seeding regulatory audit entries...');
  await prisma.complianceLog.create({
    data: {
      userId: borrower1.id,
      ruleName: 'OFAC List Validation Check',
      status: ComplianceStatus.PASSED,
      details: 'OFAC Sanction Database checked on 2026-07-19. Match probability below threshold (0%).'
    }
  });

  // Seed Audit Logs
  await prisma.auditLog.createMany({
    data: [
      {
        userId: admin.id,
        action: 'USER_LOGIN',
        ipAddress: '192.168.1.50',
        details: 'Admin verified successfully with secondary MFA challenge bypass.'
      },
      {
        userId: complianceOfficer.id,
        action: 'COMPLIANCE_REVIEW',
        ipAddress: '192.168.1.100',
        details: 'Compliance Officer initiated complete platform KYC audit review.'
      }
    ]
  });

  console.log('Database seeding successfully finalized.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
