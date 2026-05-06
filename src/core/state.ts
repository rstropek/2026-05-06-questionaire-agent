import type { AgentInputItem } from "@openai/agents";

export type ConversationState = {
	history: AgentInputItem[];
	activeAgentName: string;
};

export function createEmptyState(
	activeAgentName = "Triage",
): ConversationState {
	return {
		history: [],
		activeAgentName,
	};
}
