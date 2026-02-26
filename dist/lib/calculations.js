"use strict";
/**
 * Credit Card Calculations
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCreditTier = getCreditTier;
exports.calculateCreditLimit = calculateCreditLimit;
exports.calculateApr = calculateApr;
exports.analyzeBalanceTransfer = analyzeBalanceTransfer;
exports.checkCliEligibility = checkCliEligibility;
/** Credit tiers by score */
const CREDIT_TIERS = {
    superprime: { min: 750, max: 850, limitMultiplier: 0.35, aprMargin: 10.99 },
    prime: { min: 700, max: 749, limitMultiplier: 0.25, aprMargin: 15.99 },
    nearprime: { min: 650, max: 699, limitMultiplier: 0.18, aprMargin: 21.99 },
    subprime: { min: 580, max: 649, limitMultiplier: 0.12, aprMargin: 25.99 },
    deep_subprime: { min: 300, max: 579, limitMultiplier: 0.05, aprMargin: 29.99 },
};
/** Policy limits */
const POLICY = {
    minCreditLimit: 500,
    maxCreditLimit: 50000,
    maxTotalCreditToIncome: 0.75, // 75% of annual income across all cards
    minIncomeForCard: 15000,
    minScoreForUnsecured: 580,
    cashAdvanceAprAdder: 5.0,
    balanceTransferAprAdder: 2.0,
    penaltyApr: 29.99,
    minAccountAgeForCli: 6, // months
    minPaymentsForCli: 6,
};
function getCreditTier(score) {
    if (score >= 750)
        return 'superprime';
    if (score >= 700)
        return 'prime';
    if (score >= 650)
        return 'nearprime';
    if (score >= 580)
        return 'subprime';
    return 'deep_subprime';
}
function calculateCreditLimit(applicant) {
    const tier = getCreditTier(applicant.creditScore);
    const tierConfig = CREDIT_TIERS[tier];
    const factors = [];
    const warnings = [];
    // Base limit from income and tier
    let baseLimit = applicant.annualIncome * tierConfig.limitMultiplier;
    factors.push(`Base limit from income: $${Math.round(baseLimit).toLocaleString()}`);
    // Adjust for existing credit exposure
    const totalAllowedCredit = applicant.annualIncome * POLICY.maxTotalCreditToIncome;
    const remainingCapacity = totalAllowedCredit - applicant.existingCreditLimits;
    if (remainingCapacity < baseLimit) {
        baseLimit = Math.max(remainingCapacity, POLICY.minCreditLimit);
        factors.push(`Adjusted for existing credit: $${applicant.existingCreditLimits.toLocaleString()} existing`);
    }
    // DTI adjustment
    const monthlyIncome = applicant.annualIncome / 12;
    const dti = (applicant.monthlyDebt / monthlyIncome) * 100;
    if (dti > 40) {
        baseLimit *= 0.8;
        warnings.push(`High DTI (${dti.toFixed(1)}%) - limit reduced`);
    }
    else if (dti < 20) {
        baseLimit *= 1.1;
        factors.push(`Low DTI bonus (+10%)`);
    }
    // Employment stability
    if (applicant.employmentMonths < 12) {
        baseLimit *= 0.85;
        warnings.push('Employment < 12 months - limit reduced');
    }
    else if (applicant.employmentMonths >= 36) {
        baseLimit *= 1.05;
        factors.push('Stable employment bonus (+5%)');
    }
    // Bankruptcy check
    if (applicant.bankruptcyYears !== undefined && applicant.bankruptcyYears < 7) {
        baseLimit *= 0.5;
        warnings.push(`Recent bankruptcy (${applicant.bankruptcyYears}yr ago) - limit reduced 50%`);
    }
    // Apply policy limits
    let finalMin = Math.max(POLICY.minCreditLimit, Math.round(baseLimit * 0.8));
    let finalMax = Math.min(POLICY.maxCreditLimit, Math.round(baseLimit * 1.2));
    // Ensure min doesn't exceed max
    if (finalMin > finalMax) {
        finalMin = finalMax;
    }
    // Income floor check
    if (applicant.annualIncome < POLICY.minIncomeForCard) {
        warnings.push('Income below minimum for unsecured card');
    }
    return {
        recommendedMin: finalMin,
        recommendedMax: finalMax,
        tier,
        factors,
        warnings,
        maxAllowedByIncome: Math.round(totalAllowedCredit),
        maxAllowedByPolicy: POLICY.maxCreditLimit,
    };
}
function calculateApr(creditScore, primeRate = 8.5) {
    const tier = getCreditTier(creditScore);
    const tierConfig = CREDIT_TIERS[tier];
    const factors = [];
    // Base purchase APR = prime + margin based on tier
    const margin = tierConfig.aprMargin;
    const purchaseApr = Math.round((primeRate + margin - 8.5) * 100) / 100; // Normalize to current rate environment
    factors.push(`Credit tier: ${tier}`);
    factors.push(`Prime rate: ${primeRate}%`);
    factors.push(`Risk margin: ${margin}%`);
    // Other APRs
    const cashAdvanceApr = Math.min(purchaseApr + POLICY.cashAdvanceAprAdder, 29.99);
    const balanceTransferApr = Math.min(purchaseApr + POLICY.balanceTransferAprAdder, 29.99);
    const penaltyApr = POLICY.penaltyApr;
    // Score-based adjustments
    if (creditScore >= 780) {
        factors.push('Excellent credit - best available rate');
    }
    else if (creditScore < 620) {
        factors.push('Subprime credit - higher risk pricing');
    }
    return {
        purchaseApr: Math.round(purchaseApr * 100) / 100,
        cashAdvanceApr: Math.round(cashAdvanceApr * 100) / 100,
        balanceTransferApr: Math.round(balanceTransferApr * 100) / 100,
        penaltyApr,
        tier,
        primeRate,
        margin,
        factors,
    };
}
function analyzeBalanceTransfer(balance, currentApr, promoApr, promoMonths, transferFeePct, monthlyPayment) {
    const transferFeeAmount = balance * (transferFeePct / 100);
    const effectiveBalance = balance + transferFeeAmount;
    // Calculate payment needed to pay off in promo period (or use provided)
    const payment = monthlyPayment || Math.ceil(effectiveBalance / promoMonths);
    // Calculate amortization for both scenarios
    const currentAmort = calculateAmortization(balance, currentApr, payment, promoMonths);
    const promoAmort = calculateAmortization(effectiveBalance, promoApr, payment, promoMonths);
    // Calculate savings
    const currentTotalInterest = currentAmort.reduce((sum, p) => sum + p.interest, 0);
    const promoTotalInterest = promoAmort.reduce((sum, p) => sum + p.interest, 0);
    const totalSavings = currentTotalInterest - promoTotalInterest - transferFeeAmount;
    const monthlySavings = totalSavings / promoMonths;
    // Find break-even month
    let cumulativeSavings = -transferFeeAmount;
    let breakEvenMonth = 0;
    for (let i = 0; i < promoMonths; i++) {
        const currentInterest = currentAmort[i]?.interest || 0;
        const promoInterest = promoAmort[i]?.interest || 0;
        cumulativeSavings += currentInterest - promoInterest;
        if (cumulativeSavings > 0 && breakEvenMonth === 0) {
            breakEvenMonth = i + 1;
        }
    }
    // Build amortization with savings column
    const amortization = promoAmort.map((p, i) => ({
        ...p,
        savings: (currentAmort[i]?.interest || 0) - p.interest,
    }));
    // Recommendation
    let recommendation;
    if (totalSavings > 0) {
        recommendation = `Transfer recommended. Save $${totalSavings.toFixed(2)} over ${promoMonths} months.`;
    }
    else if (totalSavings > -100) {
        recommendation = `Marginal benefit. Savings roughly offset by transfer fee.`;
    }
    else {
        recommendation = `Not recommended. Transfer fee exceeds interest savings.`;
    }
    return {
        currentBalance: balance,
        currentApr,
        promoApr,
        promoMonths,
        transferFee: transferFeePct,
        transferFeeAmount: Math.round(transferFeeAmount * 100) / 100,
        monthlySavings: Math.round(monthlySavings * 100) / 100,
        totalSavings: Math.round(totalSavings * 100) / 100,
        breakEvenMonth,
        recommendation,
        amortization,
    };
}
function calculateAmortization(balance, apr, payment, months) {
    const monthlyRate = apr / 100 / 12;
    const result = [];
    let remaining = balance;
    for (let month = 1; month <= months && remaining > 0; month++) {
        const interest = remaining * monthlyRate;
        const principal = Math.min(payment - interest, remaining);
        remaining = Math.max(0, remaining - principal);
        result.push({
            month,
            payment: Math.round((principal + interest) * 100) / 100,
            principal: Math.round(principal * 100) / 100,
            interest: Math.round(interest * 100) / 100,
            balance: Math.round(remaining * 100) / 100,
            savings: 0, // Filled in later
        });
    }
    return result;
}
function checkCliEligibility(currentLimit, accountAge, // months
paymentHistory, currentUtilization, creditScore, lastIncrease // months since last CLI
) {
    const factors = [];
    const blockers = [];
    // Check minimum requirements
    if (accountAge < POLICY.minAccountAgeForCli) {
        blockers.push(`Account age (${accountAge}mo) below minimum (${POLICY.minAccountAgeForCli}mo)`);
    }
    if (paymentHistory === 'poor') {
        blockers.push('Payment history is poor');
    }
    if (lastIncrease !== undefined && lastIncrease < 6) {
        blockers.push(`Recent CLI (${lastIncrease}mo ago) - wait ${6 - lastIncrease} more months`);
    }
    // Calculate recommended increase
    let increaseMultiplier = 0;
    // Payment history factor
    if (paymentHistory === 'excellent') {
        increaseMultiplier += 0.25;
        factors.push('Excellent payment history (+25%)');
    }
    else if (paymentHistory === 'good') {
        increaseMultiplier += 0.15;
        factors.push('Good payment history (+15%)');
    }
    else if (paymentHistory === 'fair') {
        increaseMultiplier += 0.05;
        factors.push('Fair payment history (+5%)');
    }
    // Utilization factor (higher utilization = needs more credit)
    if (currentUtilization > 70) {
        increaseMultiplier += 0.20;
        factors.push('High utilization - increase warranted (+20%)');
    }
    else if (currentUtilization > 30) {
        increaseMultiplier += 0.10;
        factors.push('Moderate utilization (+10%)');
    }
    // Account age factor
    if (accountAge >= 24) {
        increaseMultiplier += 0.10;
        factors.push('Account tenure 2+ years (+10%)');
    }
    else if (accountAge >= 12) {
        increaseMultiplier += 0.05;
        factors.push('Account tenure 1+ year (+5%)');
    }
    // Credit score factor
    const tier = getCreditTier(creditScore);
    if (tier === 'superprime') {
        increaseMultiplier += 0.15;
        factors.push('Superprime credit (+15%)');
    }
    else if (tier === 'prime') {
        increaseMultiplier += 0.10;
        factors.push('Prime credit (+10%)');
    }
    else if (tier === 'subprime' || tier === 'deep_subprime') {
        increaseMultiplier -= 0.10;
        factors.push('Subprime credit - limited increase');
    }
    // Calculate final amounts
    const recommendedIncrease = Math.round(currentLimit * increaseMultiplier / 100) * 100; // Round to nearest $100
    const newLimit = currentLimit + recommendedIncrease;
    const eligible = blockers.length === 0 && recommendedIncrease > 0;
    // Next review date
    const nextReview = new Date();
    nextReview.setMonth(nextReview.getMonth() + 6);
    return {
        eligible,
        recommendedIncrease: eligible ? recommendedIncrease : 0,
        newLimit: eligible ? newLimit : currentLimit,
        factors,
        blockers,
        nextReviewDate: eligible ? undefined : nextReview.toISOString().split('T')[0],
    };
}
//# sourceMappingURL=calculations.js.map