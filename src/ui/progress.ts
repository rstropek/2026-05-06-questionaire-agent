import type { Agent, AgentOutputType, UnknownContext } from "@openai/agents";
import chalk from "chalk";

export function attachProgressLogger<TOutput extends AgentOutputType>(
	agent: Agent<UnknownContext, TOutput>,
	label: string,
): void {
	agent.on("agent_start", () => {
		console.error(chalk.dim(`→ ${label}: started`));
	});

	agent.on("agent_tool_start", (_context, tool) => {
		console.error(chalk.dim(`→ ${label}: calling tool "${tool.name}"`));
	});

	agent.on("agent_tool_end", (_context, tool) => {
		console.error(chalk.dim(`← ${label}: tool "${tool.name}" returned`));
	});

	agent.on("agent_handoff", (_context, nextAgent) => {
		console.error(chalk.dim(`→ ${label}: handing off to ${nextAgent.name}`));
	});

	agent.on("agent_end", () => {
		console.error(chalk.dim(`← ${label}: completed`));
	});
}
