/**
 * Credit Limit Command
 */

import { Command } from 'commander';
import { calculateCreditLimit } from '../lib/calculations';
import { CardApplicant } from '../types';

export function createLimitCommand(): Command {
  const cmd = new Command('limit')
    .description('Calculate recommended credit limit')
    .requiredOption('--income <amount>', 'Annual income', parseFloat)
    .requiredOption('--credit-score <score>', 'Credit score', parseInt)
    .option('--existing-limits <amount>', 'Total existing credit limits', parseFloat, 0)
    .option('--monthly-debt <amount>', 'Monthly debt payments', parseFloat, 0)
    .option('--employment-months <months>', 'Months at current employer', parseInt, 24)
    .option('--bankruptcy-years <years>', 'Years since bankruptcy (if any)', parseInt)
    .option('--format <type>', 'Output format (json|table)', 'table')
    .action((options) => {
      const applicant: CardApplicant = {
        annualIncome: options.income,
        creditScore: options.creditScore,
        existingCreditLimits: options.existingLimits,
        monthlyDebt: options.monthlyDebt,
        employmentMonths: options.employmentMonths,
        bankruptcyYears: options.bankruptcyYears,
      };

      const result = calculateCreditLimit(applicant);

      if (options.format === 'json') {
        console.log(JSON.stringify(result, null, 2));
        return;
      }

      // Table format
      console.log('\n╔══════════════════════════════════════════════════════════╗');
      console.log('║           CREDIT LIMIT RECOMMENDATION                    ║');
      console.log('╠══════════════════════════════════════════════════════════╣');
      console.log(`║  Credit Tier:          ${result.tier.padEnd(33)}║`);
      console.log(`║  Recommended Range:    $${result.recommendedMin.toLocaleString()} - $${result.recommendedMax.toLocaleString()}`.padEnd(59) + '║');
      console.log('╠══════════════════════════════════════════════════════════╣');
      console.log('║  FACTORS                                                 ║');
      result.factors.forEach(f => {
        console.log(`║  • ${f}`.padEnd(59) + '║');
      });
      
      if (result.warnings.length > 0) {
        console.log('╠══════════════════════════════════════════════════════════╣');
        console.log('║  ⚠️  WARNINGS                                            ║');
        result.warnings.forEach(w => {
          console.log(`║  • ${w}`.padEnd(59) + '║');
        });
      }
      
      console.log('╠══════════════════════════════════════════════════════════╣');
      console.log(`║  Max by Income (75%):  $${result.maxAllowedByIncome.toLocaleString()}`.padEnd(59) + '║');
      console.log(`║  Max by Policy:        $${result.maxAllowedByPolicy.toLocaleString()}`.padEnd(59) + '║');
      console.log('╚══════════════════════════════════════════════════════════╝\n');
    });

  return cmd;
}
