#!/usr/bin/env node
"use strict";
/**
 * cardctl - Credit Card Decisioning CLI
 * Part of the LendCtl Suite
 */
Object.defineProperty(exports, "__esModule", { value: true });
const commander_1 = require("commander");
const limit_1 = require("./commands/limit");
const apr_1 = require("./commands/apr");
const transfer_1 = require("./commands/transfer");
const cli_1 = require("./commands/cli");
const program = new commander_1.Command();
program
    .name('cardctl')
    .description('Credit card decisioning and calculations - part of the LendCtl Suite')
    .version('0.1.0');
program.addCommand((0, limit_1.createLimitCommand)());
program.addCommand((0, apr_1.createAprCommand)());
program.addCommand((0, transfer_1.createTransferCommand)());
program.addCommand((0, cli_1.createCliCommand)());
program.parse(process.argv);
//# sourceMappingURL=index.js.map