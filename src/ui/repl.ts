import { createInterface } from "node:readline/promises";

import type { Agent, AgentOutputType, UnknownContext } from "@openai/agents";
import chalk from "chalk";

import { processTurn } from "../core/processTurn.js";
import { createEmptyState } from "../core/state.js";
import { printTraceUrl, renderTurnOutput } from "./render.js";
import { withSpinner } from "./spinner.js";

export async function runRepl<TOutput extends AgentOutputType>(
	makeAgent: () => Agent<UnknownContext, TOutput>,
): Promise<void> {
	const agent = makeAgent();
	const state = createEmptyState<TOutput>(agent.name);
	const rl = createInterface({
		input: process.stdin,
		output: process.stdout,
		terminal: true,
	});

	try {
		console.log(chalk.dim("Type /help for commands or /exit to quit."));

		while (true) {
			console.log(chalk.cyan(`[${state.activeAgentName}]`));
			const input = await rl.question("› ");
			const message = input.trim();

			if (message.length === 0) {
				continue;
			}

			if (message === "/exit") {
				break;
			}

			if (message === "/help") {
				console.log(chalk.dim("Commands: /help, /exit"));
				continue;
			}

			const result = await withSpinner("Thinking", () =>
				processTurn(state, agent, message),
			);
			renderTurnOutput(result.reply, result.finalOutput, state.activeAgentName);
			printTraceUrl(result.traceUrl);
		}
	} catch (error) {
		if (error instanceof Error && error.name === "AbortError") {
			return;
		}

		throw error;
	} finally {
		rl.close();
	}
}
