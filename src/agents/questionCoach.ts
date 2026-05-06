import { Agent, tool } from "@openai/agents";
import { z } from "zod";

import { config } from "../config.js";
import { QuestionType } from "../schemas/survey.js";

const analyzeQuestionParameters = z.object({
	text: z.string(),
});

const questionIssueSeverity = z.enum(["none", "low", "medium", "high"]);

const analyzeQuestionResult = z.object({
	question: z.string(),
	issuesFound: z.array(z.string()),
	severity: questionIssueSeverity,
	suggestedRewrite: z.string(),
});

const recommendQuestionTypeParameters = z.object({
	intent: z.string(),
	audience: z.string(),
});

const recommendQuestionTypeResult = z.object({
	intent: z.string(),
	audience: z.string(),
	suggestedType: QuestionType,
	rationale: z.string(),
});

const analyzeQuestionTool = tool({
	name: "analyze_question",
	description:
		"Analyze a draft survey question for common quality issues and suggest a rewrite.",
	parameters: analyzeQuestionParameters,
	async execute({ text }) {
		const result: z.infer<typeof analyzeQuestionResult> = {
			question: text,
			issuesFound: [],
			severity: "none",
			suggestedRewrite: "",
		};

		return JSON.stringify(result);
	},
});

const recommendQuestionTypeTool = tool({
	name: "recommend_question_type",
	description:
		"Recommend the best survey question type for an intent and audience.",
	parameters: recommendQuestionTypeParameters,
	async execute({ intent, audience }) {
		const result: z.infer<typeof recommendQuestionTypeResult> = {
			intent,
			audience,
			suggestedType: "open_text",
			rationale: "",
		};

		return JSON.stringify(result);
	},
});

export function createQuestionCoach(): Agent {
	return new Agent({
		name: "QuestionCoach",
		instructions: [
			"You are a specialist survey question coach.",
			"Help users formulate one survey question at a time.",
			"Recommend question types from this enum: single_choice, multiple_choice, likert_5, likert_7, open_text, ranking, nps.",
			"Identify common survey-quality problems such as leading questions, double-barreled questions, loaded language, acquiescence bias, and social desirability bias.",
			"Suggest concrete reformulations and explain why they are better.",
			"Use the available tools when they help structure your analysis, but do the real reasoning in your response.",
			"Keep responses practical, concise, and in English.",
		].join("\n"),
		model: config.COACH_MODEL,
		modelSettings: {
			reasoning: {
				effort: config.REASONING_EFFORT,
			},
		},
		tools: [analyzeQuestionTool, recommendQuestionTypeTool],
	});
}
