"use strict";
/**
 * APR Command
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAprCommand = createAprCommand;
const commander_1 = require("commander");
const calculations_1 = require("../lib/calculations");
function createAprCommand() {
    const cmd = new commander_1.Command('apr')
        .description('Calculate APR tiers based on credit profile')
        .requiredOption('--credit-score <score>', 'Credit score', parseInt)
        .option('--prime-rate <rate>', 'Current prime rate', parseFloat, 8.5)
        .option('--format <type>', 'Output format (json|table)', 'table')
        .action((options) => {
        const result = (0, calculations_1.calculateApr)(options.creditScore, options.primeRate);
        if (options.format === 'json') {
            console.log(JSON.stringify(result, null, 2));
            return;
        }
        // Table format
        console.log('\n╔══════════════════════════════════════════════════════════╗');
        console.log('║                  APR ASSIGNMENT                          ║');
        console.log('╠══════════════════════════════════════════════════════════╣');
        console.log(`║  Credit Tier:          ${result.tier.padEnd(33)}║`);
        console.log(`║  Prime Rate:           ${result.primeRate}%`.padEnd(59) + '║');
        console.log('╠══════════════════════════════════════════════════════════╣');
        console.log('║  RATES                                                   ║');
        console.log(`║  • Purchase APR:       ${result.purchaseApr}%`.padEnd(59) + '║');
        console.log(`║  • Cash Advance APR:   ${result.cashAdvanceApr}%`.padEnd(59) + '║');
        console.log(`║  • Balance Transfer:   ${result.balanceTransferApr}%`.padEnd(59) + '║');
        console.log(`║  • Penalty APR:        ${result.penaltyApr}%`.padEnd(59) + '║');
        console.log('╠══════════════════════════════════════════════════════════╣');
        console.log('║  FACTORS                                                 ║');
        result.factors.forEach(f => {
            console.log(`║  • ${f}`.padEnd(59) + '║');
        });
        console.log('╚══════════════════════════════════════════════════════════╝\n');
    });
    return cmd;
}
//# sourceMappingURL=apr.js.map