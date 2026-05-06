import type {
	Agent,
	AgentOutputType,
	MCPServerStdio,
	UnknownContext,
} from "@openai/agents";
import boxen from "boxen";
import chalk from "chalk";

const banner = boxen(chalk.bold.cyan("Survey Builder Multi-Agent Demo"), {
	borderColor: "cyan",
	padding: 1,
});

const KNOWN_AGENTS = [
	"triage",
	"coach",
	"designer",
	"review",
	"library",
] as const;

type KnownAgentName = (typeof KNOWN_AGENTS)[number];

type CliOptions = {
	agentName: KnownAgentName;
	prompt?: string;
};

type RuntimeResources = {
	surveyFilesystemServer?: MCPServerStdio;
};

const AGENT_RESOURCE_REQUIREMENTS: Record<
	KnownAgentName,
	{ filesystemMcp: boolean }
> = {
	triage: { filesystemMcp: true },
	coach: { filesystemMcp: false },
	designer: { filesystemMcp: false },
	review: { filesystemMcp: false },
	library: { filesystemMcp: true },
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

async function runOneShot<TOutput extends AgentOutputType>(
	makeAgent: () =>
		| Agent<UnknownContext, TOutput>
		| Promise<Agent<UnknownContext, TOutput>>,
	prompt: string,
): Promise<void> {
	const [
		{ processTurn },
		{ createEmptyState },
		{ printTraceUrl, renderTurnOutput },
	] = await Promise.all([
		import("./core/processTurn.js"),
		import("./core/state.js"),
		import("./ui/render.js"),
	]);
	const agent = await makeAgent();
	const state = createEmptyState<TOutput>(agent.name);
	const result = await processTurn(state, agent, prompt);

	renderTurnOutput(result.reply, result.finalOutput, state.activeAgentName);
	printTraceUrl(result.traceUrl);
}

async function runSelectedOneShot(options: CliOptions): Promise<void> {
	const prompt = options.prompt ?? "";

	await withRuntimeResources(options.agentName, async (resources) => {
		switch (options.agentName) {
			case "triage": {
				await runOneShot(
					() => createTriageAgentGraph(getSurveyFilesystemServer(resources)),
					prompt,
				);
				return;
			}
			case "coach": {
				const { createQuestionCoach } = await import(
					"./agents/questionCoach.js"
				);
				await runOneShot(createQuestionCoach, prompt);
				return;
			}
			case "designer": {
				const { createQuestionCoach } = await import(
					"./agents/questionCoach.js"
				);
				const { createSurveyDesigner } = await import(
					"./agents/surveyDesigner.js"
				);
				await runOneShot(
					() => createSurveyDesigner(createQuestionCoach()),
					prompt,
				);
				return;
			}
			case "review": {
				const { createReviewAgent } = await import("./agents/reviewAgent.js");
				await runOneShot(createReviewAgent, prompt);
				return;
			}
			case "library": {
				const { createLibraryAgent } = await import("./agents/libraryAgent.js");
				await runOneShot(
					() => createLibraryAgent(getSurveyFilesystemServer(resources)),
					prompt,
				);
				return;
			}
		}
	});
}

async function runSelectedRepl(agentName: KnownAgentName): Promise<void> {
	const { runRepl } = await import("./ui/repl.js");

	await withRuntimeResources(agentName, async (resources) => {
		switch (agentName) {
			case "triage": {
				const agent = await createTriageAgentGraph(
					getSurveyFilesystemServer(resources),
				);
				await runRepl(() => agent);
				return;
			}
			case "coach": {
				const { createQuestionCoach } = await import(
					"./agents/questionCoach.js"
				);
				await runRepl(createQuestionCoach);
				return;
			}
			case "designer": {
				const { createQuestionCoach } = await import(
					"./agents/questionCoach.js"
				);
				const { createSurveyDesigner } = await import(
					"./agents/surveyDesigner.js"
				);
				await runRepl(() => createSurveyDesigner(createQuestionCoach()));
				return;
			}
			case "review": {
				const { createReviewAgent } = await import("./agents/reviewAgent.js");
				await runRepl(createReviewAgent);
				return;
			}
			case "library": {
				const { createLibraryAgent } = await import("./agents/libraryAgent.js");
				await runRepl(() =>
					createLibraryAgent(getSurveyFilesystemServer(resources)),
				);
				return;
			}
		}
	});
}

async function createRuntimeResources(
	agentName: KnownAgentName,
): Promise<RuntimeResources> {
	const requirements = AGENT_RESOURCE_REQUIREMENTS[agentName];

	if (!requirements.filesystemMcp) {
		return {};
	}

	const { createSurveyFilesystemServer } = await import("./mcp/filesystem.js");
	const surveyFilesystemServer = createSurveyFilesystemServer();
	await surveyFilesystemServer.connect();

	return { surveyFilesystemServer };
}

async function closeRuntimeResources(
	resources: RuntimeResources,
): Promise<void> {
	await resources.surveyFilesystemServer?.close();
}

async function withRuntimeResources<T>(
	agentName: KnownAgentName,
	fn: (resources: RuntimeResources) => Promise<T>,
): Promise<T> {
	const resources = await createRuntimeResources(agentName);

	try {
		return await fn(resources);
	} finally {
		await closeRuntimeResources(resources);
	}
}

function getSurveyFilesystemServer(
	resources: RuntimeResources,
): MCPServerStdio {
	if (!resources.surveyFilesystemServer) {
		throw new Error("Survey filesystem MCP server is not connected.");
	}

	return resources.surveyFilesystemServer;
}

async function createTriageAgentGraph(fsServer: MCPServerStdio) {
	const [
		{ createQuestionCoach },
		{ createSurveyDesigner },
		{ createReviewAgent },
		{ createLibraryAgent },
		{ createTriageAgent },
	] = await Promise.all([
		import("./agents/questionCoach.js"),
		import("./agents/surveyDesigner.js"),
		import("./agents/reviewAgent.js"),
		import("./agents/libraryAgent.js"),
		import("./agents/triage.js"),
	]);
	const coach = createQuestionCoach();
	const library = createLibraryAgent(fsServer);
	const designer = createSurveyDesigner(coach, library);
	const review = createReviewAgent();

	return createTriageAgent(coach, designer, review, library);
}

async function main(): Promise<void> {
	const options = parseCliOptions(process.argv.slice(2));

	if (options.prompt) {
		await runSelectedOneShot(options);
		return;
	}

	console.log(banner);
	await runSelectedRepl(options.agentName);
}

try {
	await main();
} catch (error) {
	const message = error instanceof Error ? error.message : String(error);

	console.error(chalk.red(message));
	process.exitCode = 1;
}
