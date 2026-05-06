import {
	type Agent,
	type AgentInputItem,
	type AgentOutputType,
	getCurrentTrace,
	run,
	type UnknownContext,
	withTrace,
} from "@openai/agents";

import { config } from "../config.js";
import type { ConversationState } from "./state.js";

export type ProcessTurnResult = {
	reply: string;
	finalOutput: unknown;
	traceUrl?: string;
};

export async function processTurn<TOutput extends AgentOutputType>(
	state: ConversationState<TOutput>,
	agent: Agent<UnknownContext, TOutput>,
	userMessage: string,
): Promise<ProcessTurnResult> {
	const startingAgent = state.activeAgent ?? agent;
	const input: AgentInputItem[] = [
		...state.history,
		{ role: "user", content: userMessage },
	];

	const result = await withTrace("Survey Builder turn", async () => {
		const trace = getCurrentTrace();
		const runResult = await run(startingAgent, input);
		const traceUrl =
			config.TRACE_ENABLED && trace
				? `https://platform.openai.com/traces/trace?trace_id=${trace.traceId}`
				: undefined;

		return { runResult, traceUrl };
	});

	state.history = result.runResult.history;
	const activeAgent = result.runResult.lastAgent ?? startingAgent;
	state.activeAgent = activeAgent;
	state.activeAgentName = activeAgent.name;

	const finalOutput = result.runResult.finalOutput;
	const reply = typeof finalOutput === "string" ? finalOutput : "";

	return {
		reply,
		finalOutput,
		...(result.traceUrl ? { traceUrl: result.traceUrl } : {}),
	};
}
