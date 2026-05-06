import {
	Agent,
	type AgentOutputType,
	type UnknownContext,
} from "@openai/agents";

import { config } from "../config.js";

export function createTriageAgent<
	TCoachOutput extends AgentOutputType,
	TDesignerOutput extends AgentOutputType,
	TReviewOutput extends AgentOutputType,
	TLibraryOutput extends AgentOutputType,
>(
	coach: Agent<UnknownContext, TCoachOutput>,
	designer: Agent<UnknownContext, TDesignerOutput>,
	review: Agent<UnknownContext, TReviewOutput>,
	library: Agent<UnknownContext, TLibraryOutput>,
) {
	return Agent.create({
		name: "Triage",
		instructions: [
			"You are a survey-building assistant for developers.",
			"Route users to the best specialist via handoff instead of solving specialist work yourself.",
			"Use QuestionCoach for help with single survey questions, wording, bias, and question type advice.",
			"Use SurveyDesigner for generating complete surveys from a topic or audience.",
			"Use ReviewAgent for reviewing existing survey JSON or survey drafts for quality issues.",
			"Use LibraryAgent for listing, loading, saving, or managing survey files.",
			"For compound requests, choose the specialist that should own the next step. If a user asks to design and save a survey, hand off to SurveyDesigner because it can continue to LibraryAgent.",
			"If the request is only general orientation, answer briefly and offer the relevant specialist.",
			"Keep responses practical, concise, and in English.",
		].join("\n"),
		model: config.TRIAGE_MODEL,
		modelSettings: {
			reasoning: {
				effort: config.REASONING_EFFORT,
			},
		},
		handoffs: [coach, designer, review, library] as const,
	});
}
