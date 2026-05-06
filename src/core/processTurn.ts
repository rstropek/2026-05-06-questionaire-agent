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
	state: ConversationState,
	agent: Agent<UnknownContext, TOutput>,
	userMessage: string,
): Promise<ProcessTurnResult> {
	const input: AgentInputItem[] = [
		...state.history,
		{ role: "user", content: userMessage },
	];

	const result = await withTrace("Survey Builder turn", async () => {
		const trace = getCurrentTrace();
		const runResult = await run(agent, input);
		const traceUrl =
			config.TRACE_ENABLED && trace
				? `https://platform.openai.com/traces/trace?trace_id=${trace.traceId}`
				: undefined;

		return { runResult, traceUrl };
	});

	state.history = result.runResult.history;
	state.activeAgentName = result.runResult.lastAgent?.name ?? agent.name;

	const finalOutput = result.runResult.finalOutput;
	const reply = typeof finalOutput === "string" ? finalOutput : "";

	return {
		reply,
		finalOutput,
		...(result.traceUrl ? { traceUrl: result.traceUrl } : {}),
	};
}
