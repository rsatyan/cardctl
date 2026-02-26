/**
 * Credit Card Types
 */
export interface CardApplicant {
    annualIncome: number;
    creditScore: number;
    existingCreditLimits: number;
    monthlyDebt: number;
    employmentMonths: number;
    bankruptcyYears?: number;
    accountAge?: number;
    paymentHistory?: 'excellent' | 'good' | 'fair' | 'poor';
    currentUtilization?: number;
}
export interface CreditLimitResult {
    recommendedMin: number;
    recommendedMax: number;
    tier: string;
    factors: string[];
    warnings: string[];
    maxAllowedByIncome: number;
    maxAllowedByPolicy: number;
}
export interface AprResult {
    purchaseApr: number;
    cashAdvanceApr: number;
    balanceTransferApr: number;
    penaltyApr: number;
    tier: string;
    primeRate: number;
    margin: number;
    factors: string[];
}
export interface BalanceTransferAnalysis {
    currentBalance: number;
    currentApr: number;
    promoApr: number;
    promoMonths: number;
    transferFee: number;
    transferFeeAmount: number;
    monthlySavings: number;
    totalSavings: number;
    breakEvenMonth: number;
    recommendation: string;
    amortization: TransferPayment[];
}
export interface TransferPayment {
    month: number;
    payment: number;
    principal: number;
    interest: number;
    balance: number;
    savings: number;
}
export interface CliEligibility {
    eligible: boolean;
    recommendedIncrease: number;
    newLimit: number;
    factors: string[];
    blockers: string[];
    nextReviewDate?: string;
}
export interface CardProduct {
    name: string;
    minScore: number;
    maxScore: number;
    baseApr: number;
    annualFee: number;
    rewards: string;
    signupBonus?: string;
}
//# sourceMappingURL=types.d.ts.map