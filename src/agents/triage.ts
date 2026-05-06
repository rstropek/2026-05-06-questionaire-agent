import { Agent } from "@openai/agents";

import { config } from "../config.js";

export function createTriageAgent(): Agent {
	return new Agent({
		name: "Triage",
		instructions: [
			"You are a survey-building assistant for developers.",
			"Help users formulate survey ideas, think through audiences, and improve question quality.",
			"You currently have no specialist agents or handoffs available, so answer directly.",
			"When useful, mention that specialist agents for coaching, survey design, review, and library management will arrive in later increments.",
			"Keep responses practical, concise, and in English.",
		].join("\n"),
		model: config.TRIAGE_MODEL,
		modelSettings: {
			reasoning: {
				effort: config.REASONING_EFFORT,
			},
		},
	});
}
