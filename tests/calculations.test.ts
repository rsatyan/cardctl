import {
  getCreditTier,
  calculateCreditLimit,
  calculateApr,
  analyzeBalanceTransfer,
  checkCliEligibility,
} from '../src/lib/calculations';
import { CardApplicant } from '../src/types';

describe('getCreditTier', () => {
  it('should return superprime for 750+', () => {
    expect(getCreditTier(750)).toBe('superprime');
    expect(getCreditTier(800)).toBe('superprime');
  });

  it('should return prime for 700-749', () => {
    expect(getCreditTier(700)).toBe('prime');
    expect(getCreditTier(749)).toBe('prime');
  });

  it('should return nearprime for 650-699', () => {
    expect(getCreditTier(650)).toBe('nearprime');
    expect(getCreditTier(699)).toBe('nearprime');
  });

  it('should return subprime for 580-649', () => {
    expect(getCreditTier(580)).toBe('subprime');
    expect(getCreditTier(649)).toBe('subprime');
  });

  it('should return deep_subprime for <580', () => {
    expect(getCreditTier(579)).toBe('deep_subprime');
    expect(getCreditTier(500)).toBe('deep_subprime');
  });
});

describe('calculateCreditLimit', () => {
  const baseApplicant: CardApplicant = {
    annualIncome: 75000,
    creditScore: 720,
    existingCreditLimits: 10000,
    monthlyDebt: 500,
    employmentMonths: 24,
  };

  it('should calculate limit based on income and tier', () => {
    const result = calculateCreditLimit(baseApplicant);
    expect(result.recommendedMin).toBeGreaterThan(0);
    expect(result.recommendedMax).toBeGreaterThan(result.recommendedMin);
    expect(result.tier).toBe('prime');
  });

  it('should give higher limits to superprime', () => {
    const superprime = { ...baseApplicant, creditScore: 780 };
    const subprime = { ...baseApplicant, creditScore: 620 };
    
    const superResult = calculateCreditLimit(superprime);
    const subResult = calculateCreditLimit(subprime);
    
    expect(superResult.recommendedMax).toBeGreaterThan(subResult.recommendedMax);
  });

  it('should reduce limit for high DTI', () => {
    const highDti = { ...baseApplicant, monthlyDebt: 3000 };
    const lowDti = { ...baseApplicant, monthlyDebt: 500 };
    
    const highResult = calculateCreditLimit(highDti);
    const lowResult = calculateCreditLimit(lowDti);
    
    expect(highResult.recommendedMax).toBeLessThan(lowResult.recommendedMax);
    expect(highResult.warnings.length).toBeGreaterThan(0);
  });

  it('should reduce limit for short employment', () => {
    const shortEmployment = { ...baseApplicant, employmentMonths: 6 };
    const result = calculateCreditLimit(shortEmployment);
    expect(result.warnings).toContain('Employment < 12 months - limit reduced');
  });

  it('should reduce limit for recent bankruptcy', () => {
    const bankruptcy = { ...baseApplicant, bankruptcyYears: 3 };
    const result = calculateCreditLimit(bankruptcy);
    expect(result.warnings.some(w => w.includes('bankruptcy'))).toBe(true);
  });

  it('should respect existing credit limits', () => {
    const highExisting = { ...baseApplicant, existingCreditLimits: 50000 };
    const result = calculateCreditLimit(highExisting);
    expect(result.factors.some(f => f.includes('existing credit'))).toBe(true);
  });
});

describe('calculateApr', () => {
  it('should return lower APR for higher scores', () => {
    const excellent = calculateApr(780, 8.5);
    const fair = calculateApr(660, 8.5);
    expect(excellent.purchaseApr).toBeLessThan(fair.purchaseApr);
  });

  it('should include all APR types', () => {
    const result = calculateApr(720, 8.5);
    expect(result.purchaseApr).toBeGreaterThan(0);
    expect(result.cashAdvanceApr).toBeGreaterThan(result.purchaseApr);
    expect(result.balanceTransferApr).toBeGreaterThan(0);
    expect(result.penaltyApr).toBe(29.99);
  });

  it('should adjust for prime rate', () => {
    const lowPrime = calculateApr(720, 7.0);
    const highPrime = calculateApr(720, 9.0);
    expect(highPrime.purchaseApr).toBeGreaterThan(lowPrime.purchaseApr);
  });

  it('should identify correct tier', () => {
    expect(calculateApr(780, 8.5).tier).toBe('superprime');
    expect(calculateApr(720, 8.5).tier).toBe('prime');
    expect(calculateApr(660, 8.5).tier).toBe('nearprime');
  });
});

describe('analyzeBalanceTransfer', () => {
  it('should calculate savings for 0% promo', () => {
    const result = analyzeBalanceTransfer(5000, 22, 0, 18, 3);
    expect(result.totalSavings).toBeGreaterThan(0);
    expect(result.transferFeeAmount).toBe(150);
  });

  it('should find break-even month', () => {
    const result = analyzeBalanceTransfer(5000, 22, 0, 18, 3);
    expect(result.breakEvenMonth).toBeGreaterThan(0);
    expect(result.breakEvenMonth).toBeLessThanOrEqual(18);
  });

  it('should generate amortization schedule', () => {
    const result = analyzeBalanceTransfer(5000, 22, 0, 12, 3);
    expect(result.amortization.length).toBeGreaterThan(0);
    expect(result.amortization[0].month).toBe(1);
  });

  it('should not recommend transfer when fee exceeds savings', () => {
    // Short promo period with high fee - result should be marginal or not recommended
    const result = analyzeBalanceTransfer(1000, 12, 0, 3, 5);
    expect(result.recommendation).toMatch(/Not recommended|Marginal benefit/);
  });

  it('should calculate correct fee amount', () => {
    const result = analyzeBalanceTransfer(10000, 20, 0, 12, 3);
    expect(result.transferFeeAmount).toBe(300);
  });
});

describe('checkCliEligibility', () => {
  it('should approve eligible account', () => {
    const result = checkCliEligibility(5000, 12, 'excellent', 45, 720);
    expect(result.eligible).toBe(true);
    expect(result.recommendedIncrease).toBeGreaterThan(0);
  });

  it('should reject account too young', () => {
    const result = checkCliEligibility(5000, 3, 'excellent', 45, 720);
    expect(result.eligible).toBe(false);
    expect(result.blockers.some(b => b.includes('Account age'))).toBe(true);
  });

  it('should reject poor payment history', () => {
    const result = checkCliEligibility(5000, 12, 'poor', 45, 720);
    expect(result.eligible).toBe(false);
    expect(result.blockers).toContain('Payment history is poor');
  });

  it('should reject recent CLI', () => {
    const result = checkCliEligibility(5000, 12, 'excellent', 45, 720, 3);
    expect(result.eligible).toBe(false);
    expect(result.blockers.some(b => b.includes('Recent CLI'))).toBe(true);
  });

  it('should give higher increase for excellent history', () => {
    const excellent = checkCliEligibility(5000, 24, 'excellent', 50, 750);
    const fair = checkCliEligibility(5000, 24, 'fair', 50, 750);
    expect(excellent.recommendedIncrease).toBeGreaterThan(fair.recommendedIncrease);
  });

  it('should consider high utilization', () => {
    const result = checkCliEligibility(5000, 12, 'good', 75, 720);
    expect(result.factors.some(f => f.includes('High utilization'))).toBe(true);
  });

  it('should calculate new limit correctly', () => {
    const result = checkCliEligibility(5000, 12, 'excellent', 45, 720);
    expect(result.newLimit).toBe(5000 + result.recommendedIncrease);
  });
});
