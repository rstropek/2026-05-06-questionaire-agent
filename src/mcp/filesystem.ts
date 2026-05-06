import fs from "node:fs";

import { MCPServerStdio } from "@openai/agents";

import { config } from "../config.js";

export function createSurveyFilesystemServer(): MCPServerStdio {
	fs.mkdirSync(config.SURVEY_DIR, { recursive: true });

	return new MCPServerStdio({
		name: "Survey Filesystem",
		fullCommand: `npx -y @modelcontextprotocol/server-filesystem ${config.SURVEY_DIR}`,
		cacheToolsList: true,
	});
}
