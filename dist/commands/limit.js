"use strict";
/**
 * Credit Limit Command
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.createLimitCommand = createLimitCommand;
const commander_1 = require("commander");
const calculations_1 = require("../lib/calculations");
function createLimitCommand() {
    const cmd = new commander_1.Command('limit')
        .description('Calculate recommended credit limit')
        .requiredOption('--income <amount>', 'Annual income', parseFloat)
        .requiredOption('--credit-score <score>', 'Credit score', parseInt)
        .option('--existing-limits <amount>', 'Total existing credit limits', parseFloat, 0)
        .option('--monthly-debt <amount>', 'Monthly debt payments', parseFloat, 0)
        .option('--employment-months <months>', 'Months at current employer', parseInt, 24)
        .option('--bankruptcy-years <years>', 'Years since bankruptcy (if any)', parseInt)
        .option('--format <type>', 'Output format (json|table)', 'table')
        .action((options) => {
        const applicant = {
            annualIncome: options.income,
            creditScore: options.creditScore,
            existingCreditLimits: options.existingLimits,
            monthlyDebt: options.monthlyDebt,
            employmentMonths: options.employmentMonths,
            bankruptcyYears: options.bankruptcyYears,
        };
        const result = (0, calculations_1.calculateCreditLimit)(applicant);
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
//# sourceMappingURL=limit.js.map