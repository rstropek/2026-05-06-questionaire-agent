import { z } from "zod";

export const QuestionType = z.enum([
	"single_choice",
	"multiple_choice",
	"likert_5",
	"likert_7",
	"open_text",
	"ranking",
	"nps",
]);

export const Question = z.object({
	id: z.string().describe("Stable readable question identifier."),
	text: z.string().describe("The survey question shown to respondents."),
	type: QuestionType.describe("The survey question type."),
	required: z.boolean().default(true),
	options: z
		.array(z.string())
		.optional()
		.describe("Answer options for choice-style questions."),
	rationale: z.string().describe("Why this question is included."),
});

export const Section = z.object({
	title: z.string().describe("Section heading."),
	questions: z
		.array(Question)
		.min(1)
		.describe("One or more questions in this section. Must never be empty."),
});

export const Survey = z.object({
	id: z.string().describe("Stable readable survey identifier."),
	title: z.string().describe("Survey title."),
	description: z.string().describe("Short summary of the survey purpose."),
	topic: z.string().describe("Survey topic."),
	estimatedDurationMinutes: z
		.number()
		.describe("Estimated completion time in minutes."),
	sections: z
		.array(Section)
		.min(1)
		.describe("One or more non-empty survey sections."),
	createdAt: z.iso
		.datetime()
		.describe("Survey creation timestamp in ISO format."),
	version: z.number().default(1),
});

export type QuestionType = z.infer<typeof QuestionType>;
export type Question = z.infer<typeof Question>;
export type Section = z.infer<typeof Section>;
export type Survey = z.infer<typeof Survey>;
