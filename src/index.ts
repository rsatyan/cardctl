#!/usr/bin/env node

/**
 * cardctl - Credit Card Decisioning CLI
 * Part of the LendCtl Suite
 */

import { Command } from 'commander';
import { createLimitCommand } from './commands/limit';
import { createAprCommand } from './commands/apr';
import { createTransferCommand } from './commands/transfer';
import { createCliCommand } from './commands/cli';

const program = new Command();

program
  .name('cardctl')
  .description('Credit card decisioning and calculations - part of the LendCtl Suite')
  .version('0.1.0');

program.addCommand(createLimitCommand());
program.addCommand(createAprCommand());
program.addCommand(createTransferCommand());
program.addCommand(createCliCommand());

program.parse(process.argv);
