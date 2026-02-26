"use strict";
/**
 * Credit Line Increase (CLI) Command
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCliCommand = createCliCommand;
const commander_1 = require("commander");
const calculations_1 = require("../lib/calculations");
function createCliCommand() {
    const cmd = new commander_1.Command('cli')
        .description('Check eligibility for credit line increase')
        .requiredOption('--current-limit <amount>', 'Current credit limit', parseFloat)
        .requiredOption('--account-age <months>', 'Account age in months', parseInt)
        .requiredOption('--payment-history <quality>', 'Payment history (excellent|good|fair|poor)')
        .requiredOption('--utilization <percent>', 'Current utilization %', parseFloat)
        .requiredOption('--credit-score <score>', 'Current credit score', parseInt)
        .option('--last-increase <months>', 'Months since last increase', parseInt)
        .option('--format <type>', 'Output format (json|table)', 'table')
        .action((options) => {
        const result = (0, calculations_1.checkCliEligibility)(options.currentLimit, options.accountAge, options.paymentHistory, options.utilization, options.creditScore, options.lastIncrease);
        if (options.format === 'json') {
            console.log(JSON.stringify(result, null, 2));
            return;
        }
        // Table format
        console.log('\n╔══════════════════════════════════════════════════════════╗');
        console.log('║         CREDIT LINE INCREASE ELIGIBILITY                 ║');
        console.log('╠══════════════════════════════════════════════════════════╣');
        const status = result.eligible ? '✅ ELIGIBLE' : '❌ NOT ELIGIBLE';
        console.log(`║  Status:               ${status}`.padEnd(59) + '║');
        console.log(`║  Current Limit:        $${options.currentLimit.toLocaleString()}`.padEnd(59) + '║');
        if (result.eligible) {
            console.log(`║  Recommended Increase: $${result.recommendedIncrease.toLocaleString()}`.padEnd(59) + '║');
            console.log(`║  New Limit:            $${result.newLimit.toLocaleString()}`.padEnd(59) + '║');
        }
        if (result.factors.length > 0) {
            console.log('╠══════════════════════════════════════════════════════════╣');
            console.log('║  POSITIVE FACTORS                                        ║');
            result.factors.forEach(f => {
                console.log(`║  ✓ ${f}`.padEnd(59) + '║');
            });
        }
        if (result.blockers.length > 0) {
            console.log('╠══════════════════════════════════════════════════════════╣');
            console.log('║  ⚠️  BLOCKERS                                             ║');
            result.blockers.forEach(b => {
                console.log(`║  ✗ ${b}`.padEnd(59) + '║');
            });
        }
        if (result.nextReviewDate) {
            console.log('╠══════════════════════════════════════════════════════════╣');
            console.log(`║  Next Review Date:     ${result.nextReviewDate}`.padEnd(59) + '║');
        }
        console.log('╚══════════════════════════════════════════════════════════╝\n');
    });
    return cmd;
}
//# sourceMappingURL=cli.js.map