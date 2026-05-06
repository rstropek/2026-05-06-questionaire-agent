import boxen from "boxen";
import chalk from "chalk";

const banner = boxen(chalk.bold.cyan("Survey Builder Multi-Agent Demo"), {
	borderColor: "cyan",
	padding: 1,
});

const KNOWN_AGENTS = ["triage", "coach"] as const;

type KnownAgentName = (typeof KNOWN_AGENTS)[number];

type CliOptions = {
	agentName: KnownAgentName;
	prompt?: string;
};

function parseStringOption(args: string[], name: string): string | undefined {
	const optionIndex = args.indexOf(name);

	if (optionIndex >= 0) {
		const value = args[optionIndex + 1];

		if (!value) {
			throw new Error(`Missing value for ${name}.`);
		}

		return value;
	}

	const inlineOption = args.find((arg) => arg.startsWith(`${name}=`));

	if (inlineOption) {
		const value = inlineOption.slice(`${name}=`.length);

		if (!value) {
			throw new Error(`Missing value for ${name}.`);
		}

		return value;
	}

	return undefined;
}

function parseKnownAgentName(value: string | undefined): KnownAgentName {
	if (!value) {
		return "triage";
	}

	if (KNOWN_AGENTS.includes(value as KnownAgentName)) {
		return value as KnownAgentName;
	}

	throw new Error(
		`Unknown agent "${value}". Known agents: ${KNOWN_AGENTS.join(", ")}.`,
	);
}

function parseCliOptions(args: string[]): CliOptions {
	const prompt = parseStringOption(args, "--prompt");
	const agentName = parseKnownAgentName(parseStringOption(args, "--agent"));

	return {
		agentName,
		...(prompt ? { prompt } : {}),
	};
}

async function makeAgent(agentName: KnownAgentName) {
	switch (agentName) {
		case "triage": {
			const { createTriageAgent } = await import("./agents/triage.js");
			return createTriageAgent();
		}
		case "coach": {
			const { createQuestionCoach } = await import("./agents/questionCoach.js");
			return createQuestionCoach();
		}
	}
}

async function runOneShot(options: CliOptions): Promise<void> {
	const [{ processTurn }, { createEmptyState }, { printTraceUrl }, agent] =
		await Promise.all([
			import("./core/processTurn.js"),
			import("./core/state.js"),
			import("./ui/render.js"),
			makeAgent(options.agentName),
		]);
	const state = createEmptyState(agent.name);
	const result = await processTurn(state, agent, options.prompt ?? "");

	console.log(result.reply);
	printTraceUrl(result.traceUrl);
}

async function main(): Promise<void> {
	const options = parseCliOptions(process.argv.slice(2));

	if (options.prompt) {
		await runOneShot(options);
		return;
	}

	console.log(banner);
	const [{ runRepl }, agent] = await Promise.all([
		import("./ui/repl.js"),
		makeAgent(options.agentName),
	]);
	await runRepl(() => agent);
}

try {
	await main();
} catch (error) {
	const message = error instanceof Error ? error.message : String(error);

	console.error(chalk.red(message));
	process.exitCode = 1;
}
