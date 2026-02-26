"use strict";
/**
 * Balance Transfer Command
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTransferCommand = createTransferCommand;
const commander_1 = require("commander");
const calculations_1 = require("../lib/calculations");
function createTransferCommand() {
    const cmd = new commander_1.Command('transfer')
        .description('Analyze balance transfer opportunity')
        .requiredOption('--balance <amount>', 'Current balance to transfer', parseFloat)
        .requiredOption('--current-apr <rate>', 'Current APR (%)', parseFloat)
        .option('--promo-apr <rate>', 'Promotional APR (%)', parseFloat, 0)
        .option('--promo-months <months>', 'Promotional period (months)', parseInt, 18)
        .option('--fee <percent>', 'Transfer fee (%)', parseFloat, 3)
        .option('--payment <amount>', 'Monthly payment (auto-calculated if omitted)', parseFloat)
        .option('--format <type>', 'Output format (json|table)', 'table')
        .action((options) => {
        const result = (0, calculations_1.analyzeBalanceTransfer)(options.balance, options.currentApr, options.promoApr, options.promoMonths, options.fee, options.payment);
        if (options.format === 'json') {
            console.log(JSON.stringify(result, null, 2));
            return;
        }
        // Table format
        console.log('\n╔══════════════════════════════════════════════════════════╗');
        console.log('║            BALANCE TRANSFER ANALYSIS                     ║');
        console.log('╠══════════════════════════════════════════════════════════╣');
        console.log(`║  Current Balance:      $${result.currentBalance.toLocaleString()}`.padEnd(59) + '║');
        console.log(`║  Current APR:          ${result.currentApr}%`.padEnd(59) + '║');
        console.log(`║  Promo APR:            ${result.promoApr}%`.padEnd(59) + '║');
        console.log(`║  Promo Period:         ${result.promoMonths} months`.padEnd(59) + '║');
        console.log('╠══════════════════════════════════════════════════════════╣');
        console.log('║  COSTS & SAVINGS                                         ║');
        console.log(`║  • Transfer Fee:       $${result.transferFeeAmount.toFixed(2)} (${result.transferFee}%)`.padEnd(59) + '║');
        console.log(`║  • Monthly Savings:    $${result.monthlySavings.toFixed(2)}`.padEnd(59) + '║');
        console.log(`║  • Total Savings:      $${result.totalSavings.toFixed(2)}`.padEnd(59) + '║');
        console.log(`║  • Break-Even Month:   ${result.breakEvenMonth || 'N/A'}`.padEnd(59) + '║');
        console.log('╠══════════════════════════════════════════════════════════╣');
        console.log('║  RECOMMENDATION                                          ║');
        console.log(`║  ${result.recommendation}`.padEnd(59) + '║');
        // Show first 6 months of amortization
        if (result.amortization.length > 0) {
            console.log('╠══════════════════════════════════════════════════════════╣');
            console.log('║  PAYMENT SCHEDULE (First 6 months)                       ║');
            console.log('║  Month | Payment  | Principal | Interest | Balance      ║');
            console.log('║  ------+----------+-----------+----------+------------- ║');
            result.amortization.slice(0, 6).forEach(p => {
                const row = `║  ${p.month.toString().padStart(5)} | $${p.payment.toFixed(2).padStart(7)} | $${p.principal.toFixed(2).padStart(8)} | $${p.interest.toFixed(2).padStart(7)} | $${p.balance.toFixed(2).padStart(10)}`;
                console.log(row.padEnd(59) + '║');
            });
            if (result.amortization.length > 6) {
                console.log(`║  ... ${result.amortization.length - 6} more months`.padEnd(59) + '║');
            }
        }
        console.log('╚══════════════════════════════════════════════════════════╝\n');
    });
    return cmd;
}
//# sourceMappingURL=transfer.js.map