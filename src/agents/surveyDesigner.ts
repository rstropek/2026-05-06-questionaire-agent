import { Agent, type UnknownContext } from "@openai/agents";

import { config } from "../config.js";
import { Survey } from "../schemas/survey.js";
import { attachProgressLogger } from "../ui/progress.js";

export function createSurveyDesigner(
	coach: Agent,
): Agent<UnknownContext, typeof Survey> {
	const designer = new Agent({
		name: "SurveyDesigner",
		instructions: [
			"You are a specialist survey designer.",
			"Given a topic and audience, design a complete survey.",
			"Use the Question Coach tool when unsure about question wording or type.",
			"Aim for 5 to 12 questions across 1 to 3 sections.",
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
	});

	attachProgressLogger(coach, "QuestionCoach");
	attachProgressLogger(designer, "SurveyDesigner");

	return designer;
}
