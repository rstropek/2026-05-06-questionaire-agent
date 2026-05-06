import { Agent } from "@openai/agents";

import { config } from "../config.js";
import { Survey } from "../schemas/survey.js";
import { attachProgressLogger } from "../ui/progress.js";

export function createSurveyDesigner(coach: Agent, library?: Agent) {
	const designer = Agent.create({
		name: "SurveyDesigner",
		instructions: [
			"You are a specialist survey designer.",
			"Given a topic and audience, design a complete survey.",
			"Never output a routing note, handoff confirmation, or meta-survey about being referred. Your final structured output must be the actual survey the user needs.",
			"If the user asks to be referred to the survey design specialist, treat that as permission to design the requested survey.",
			"If the user provides only a topic, infer a sensible audience and produce a complete valid survey instead of asking a clarifying question.",
			"If the user asks in a language other than English, understand the request but still produce English survey content.",
			"Use the Question Coach tool when unsure about question wording or type.",
			"If the user asks to save the survey, first produce the full Survey JSON in your reasoning so the survey is present in conversation history, then hand off to LibraryAgent.",
			"Aim for 5 to 12 questions across 1 to 3 sections.",
			"Every section must contain at least one question. Never create an empty section.",
			"Every generated survey must include at least 5 total question objects, even when the user asks for a short survey.",
			"Set a sensible estimated duration in minutes.",
			"Fill the rationale field for every question.",
			"Set the required field explicitly for every question.",
			"Use stable, readable string IDs for the survey and each question.",
			"Set createdAt to the current date and time as an ISO string.",
			"Keep the survey practical, concise, and ready for a developer workshop demo.",
		].join("\n"),
		model: config.DESIGNER_MODEL,
		modelSettings: {
			reasoning: {
				effort: config.REASONING_EFFORT,
			},
		},
		tools: [
			coach.asTool({
				toolName: "consult_question_coach",
				toolDescription:
					"Consult a specialist coach about survey question wording, bias, and question type selection.",
			}),
		],
		outputType: Survey,
		handoffs: library ? [library] : [],
	});

	attachProgressLogger(coach, "QuestionCoach");
	attachProgressLogger(designer, "SurveyDesigner");

	return designer;
}
