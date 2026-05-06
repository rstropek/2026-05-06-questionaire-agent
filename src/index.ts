import boxen from "boxen";
import chalk from "chalk";

const banner = boxen(chalk.bold.cyan("Survey Builder Multi-Agent Demo"), {
	borderColor: "cyan",
	padding: 1,
});

function parsePromptArgument(args: string[]): string | undefined {
	const promptIndex = args.indexOf("--prompt");

	if (promptIndex >= 0) {
		const value = args[promptIndex + 1];

		if (!value) {
			throw new Error("Missing value for --prompt.");
		}

		return value;
	}

	const inlinePrompt = args.find((arg) => arg.startsWith("--prompt="));

	if (inlinePrompt) {
		const value = inlinePrompt.slice("--prompt=".length);

		if (!value) {
			throw new Error("Missing value for --prompt.");
		}

		return value;
	}

	return undefined;
}

async function runOneShot(prompt: string): Promise<void> {
	const [
		{ createTriageAgent },
		{ processTurn },
		{ createEmptyState },
		{ printTraceUrl },
	] = await Promise.all([
		import("./agents/triage.js"),
		import("./core/processTurn.js"),
		import("./core/state.js"),
		import("./ui/render.js"),
	]);
	const agent = createTriageAgent();
	const state = createEmptyState(agent.name);
	const result = await processTurn(state, agent, prompt);

	console.log(result.reply);
	printTraceUrl(result.traceUrl);
}

async function main(): Promise<void> {
	const prompt = parsePromptArgument(process.argv.slice(2));

	if (prompt) {
		await runOneShot(prompt);
		return;
	}

	console.log(banner);
	const [{ createTriageAgent }, { runRepl }] = await Promise.all([
		import("./agents/triage.js"),
		import("./ui/repl.js"),
	]);
	await runRepl(createTriageAgent);
}

try {
	await main();
} catch (error) {
	const message = error instanceof Error ? error.message : String(error);

	console.error(chalk.red(message));
	process.exitCode = 1;
}
