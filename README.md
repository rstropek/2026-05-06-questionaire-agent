# Multi-Agent Survey Builder

Workshop demo for building a TypeScript console app with the OpenAI Agents SDK.

## Prerequisites

- Node.js 20+
- An OpenAI API key

## Install

```bash
npm install
```

## Run Modes

Interactive REPL:

```bash
npm run dev
npm run dev -- --agent coach
npm run dev -- --agent designer
npm run dev -- --agent review
npm run dev -- --agent library
```

Non-interactive single-shot prompt:

```bash
npm run dev -- --prompt "Hello, what can you do?"
npm run dev -- --agent coach --prompt "How should I phrase a question about employee satisfaction?"
npm run dev -- --agent designer --prompt "Design a survey on remote work satisfaction"
npm run dev -- --agent review --prompt "Review this survey: { \"title\": \"Customer Feedback\", \"questions\": [\"Do you love our great product?\"] }"
npm run dev -- --agent library --prompt "List all surveys"
```

Scenario evaluation:

```bash
npm run eval
```

The evaluation command is introduced in a later increment.

## Increment Plan

- [x] Increment 0 - Project skeleton
- [x] Increment 1 - Config, core seam, REPL, and dummy Triage Agent
- [x] Increment 2 - Survey and Question Zod schemas
- [x] Increment 3 - Question Coach as a standalone agent
- [x] Increment 4 - Survey Designer with structured output and coach-as-tool
- [x] Increment 5 - Library Agent via MCP Filesystem Server
- [x] Increment 6 - Review Agent and Triage Agent with handoffs
- [ ] Increment 7 - LLM-as-a-judge scenario evaluation
- [ ] Increment 8 - Optional Memory MCP server on Triage

## Logbook

### Increment 0 - Project skeleton

Added the base TypeScript project, Biome formatting and linting, strict TypeScript configuration, environment example, and a minimal console entry point.

Try it:

```bash
npm install
npm run dev
npm run check
```

Expected result: `npm run dev` prints the "Survey Builder Multi-Agent Demo" banner and exits cleanly. `npm run check` formats, type-checks, and lints the project.

### Increment 1 - Config, core seam, REPL, and dummy Triage Agent

Added typed environment configuration, the shared `processTurn` boundary, conversation state, trace URL printing, a readline-based REPL, non-interactive `--prompt` mode, and a dummy Triage agent that answers directly.

Try it:

```bash
cp .env.example .env
# Edit .env and set OPENAI_API_KEY.
npm run dev
npm run dev -- --prompt "Hello, what can you do?"
npm run check
```

Expected result: the REPL starts with the Triage agent, `/help` lists commands, `/exit` quits cleanly, and the single-shot prompt prints one response plus a trace URL when tracing is enabled.

### Increment 2 - Survey and Question Zod schemas

Added the survey data model with Zod schemas for question types, questions, sections, and complete surveys. Added a tracked example fixture at `surveys/.example.survey.json` while keeping the rest of the `surveys` directory ignored.

Try it:

```bash
npx tsx --eval "import fs from 'node:fs'; import { Survey } from './src/schemas/survey.ts'; const data = JSON.parse(fs.readFileSync('surveys/.example.survey.json', 'utf8')); console.log(Survey.parse(data).title);"
npm run dev -- --prompt "Give me three tips for writing a survey about remote work"
npm run check
```

Expected result: the one-off schema parse prints `Remote Work Satisfaction Survey`. The running app still behaves like Increment 1 because no agents use the schema yet.

### Increment 3 - Question Coach as a standalone agent

Added the Question Coach specialist with deterministic function tools for question analysis and question-type recommendation. Added `--agent triage|coach` so the REPL and single-shot mode can run either the default Triage agent or the Coach directly.

Try it:

```bash
npm run dev -- --agent coach
npm run dev -- --agent coach --prompt "How should I phrase a question about employee satisfaction?"
npm run dev -- --agent unknown --prompt "test"
npm run check
```

Expected result: the Coach gives concrete guidance about question wording, bias, and suitable question types. The unknown-agent command fails clearly and lists the known agents.

### Increment 4 - Survey Designer with structured output and coach-as-tool

Added the Survey Designer specialist with Zod structured output, the Question Coach exposed as an agent-as-tool, lifecycle progress logging, and table rendering for complete surveys. Added `--agent designer` for direct access during demos.

Try it:

```bash
npm run dev -- --agent designer --prompt "Design a survey on remote work satisfaction"
npm run dev -- --agent designer
npm run check
```

Expected result: the Designer produces a structured survey rendered as a summary box and question table. Progress lines appear on stderr while the Designer calls the Coach tool, and the trace URL shows the nested agent-as-tool call.

### Increment 5 - Library Agent via MCP Filesystem Server

Added a filesystem MCP server rooted at `SURVEY_DIR`, a Library Agent that uses MCP tools to list, read, and write survey files, and CLI resource management that connects the MCP server before Library runs and closes it afterward.

Try it:

```bash
npm run dev -- --agent library --prompt "List all surveys"
npm run dev -- --agent library
npm run check
```

Expected result: the Library Agent reports the current survey library contents, using MCP filesystem tool calls visible in the trace. In interactive mode, paste a survey JSON and ask the agent to save it using the `<slug>.survey.json` convention.

### Increment 6 - Review Agent and Triage Agent with handoffs

Added the Review Agent with structured review output, review report rendering, Triage handoffs to all specialists, and a chained Designer to Library handoff for design-and-save requests. Triage now connects the filesystem MCP server because it may hand off to Library at any point.

Try it:

```bash
npm run dev -- --agent review --prompt "Review this survey: { \"title\": \"Customer Feedback\", \"questions\": [\"Do you love our great product?\"] }"
npm run dev -- --prompt "Help me with a question about customer satisfaction"
npm run dev -- --prompt "Create a survey on the topic of pizza and save it"
npm run dev
npm run check
```

Expected result: direct Review renders a score and findings table. Default Triage routes requests to the right specialist, updates the prompt label after handoff in the REPL, and traces show handoffs plus MCP calls when Library is involved.
