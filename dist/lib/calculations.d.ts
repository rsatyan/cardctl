/**
 * Credit Card Calculations
 */
import { CardApplicant, CreditLimitResult, AprResult, BalanceTransferAnalysis, CliEligibility } from '../types';
export declare function getCreditTier(score: number): string;
export declare function calculateCreditLimit(applicant: CardApplicant): CreditLimitResult;
export declare function calculateApr(creditScore: number, primeRate?: number): AprResult;
export declare function analyzeBalanceTransfer(balance: number, currentApr: number, promoApr: number, promoMonths: number, transferFeePct: number, monthlyPayment?: number): BalanceTransferAnalysis;
export declare function checkCliEligibility(currentLimit: number, accountAge: number, // months
paymentHistory: 'excellent' | 'good' | 'fair' | 'poor', currentUtilization: number, creditScore: number, lastIncrease?: number): CliEligibility;
//# sourceMappingURL=calculations.d.ts.map