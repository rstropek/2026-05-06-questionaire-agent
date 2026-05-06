import type {
	Agent,
	AgentInputItem,
	AgentOutputType,
	TextOutput,
	UnknownContext,
} from "@openai/agents";

export type ConversationState<TOutput extends AgentOutputType = TextOutput> = {
	history: AgentInputItem[];
	activeAgentName: string;
	activeAgent?: Agent<UnknownContext, TOutput>;
};

export function createEmptyState<TOutput extends AgentOutputType = TextOutput>(
	activeAgentName = "Triage",
): ConversationState<TOutput> {
	return {
		history: [],
		activeAgentName,
	};
}
