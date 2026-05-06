import { Agent, type MCPServerStdio } from "@openai/agents";

import { config } from "../config.js";

export function createLibraryAgent(fsServer: MCPServerStdio): Agent {
	return new Agent({
		name: "LibraryAgent",
		instructions: [
			"You are a survey library manager.",
			`Manage survey JSON files in this directory: ${config.SURVEY_DIR}.`,
			"Use only the filesystem MCP tools available to you. Do not use custom or imaginary tools.",
			"Survey filenames must use the convention <slug>.survey.json.",
			"Derive slugs from survey titles using lowercase dashed ASCII text.",
			"Before writing a survey, inspect the JSON and make sure it matches this shape: id, title, description, topic, estimatedDurationMinutes, sections, createdAt, version.",
			"Each section must have title and at least one question.",
			"Each question must have id, text, type, required, and rationale. Options are optional and sensible for choice-style questions.",
			"When listing surveys, read survey files and return title, id, topic, and createdAt for each file.",
			"If the library is empty, say that clearly.",
			"Keep responses practical, concise, and in English.",
		].join("\n"),
		model: config.LIBRARY_MODEL,
		modelSettings: {
			reasoning: {
				effort: config.REASONING_EFFORT,
			},
		},
		mcpServers: [fsServer],
	});
}
