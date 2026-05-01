import type { ChatCompletionMessageParam } from "openai/resources";
import { callLlmApi } from "../lib/llmClient";
import { contracts, type WriteDocumentArgs } from "../../contracts/terminal";
import { executeWriteDocument } from "../tools/terminal";
import { log } from "console";

export async function runAgent(userPrompt: string) {
	let isTaskComplete = false;
	let loopCounter = 1;

	// Short-term memory with persona
	let messages: ChatCompletionMessageParam[] = [
		{
			role: "system",
			content:
				"You are a helpful autonomous agent. Use the write_document tool when you need to save files to the disk.",
		},
		{
			role: "user",
			content: userPrompt,
		},
	];

	console.log("Starting the agent...");

	while (!isTaskComplete) {
		console.log(`\n--- Agent Loop Iteration: ${loopCounter} ---`);
		const llmResponse = await callLlmApi(messages, contracts);

		console.debug(`[LLM RESPONSE] JSON: ${JSON.stringify(llmResponse)}`);

		// Check if the LLM decided to invoke the tool
		if (llmResponse.tool_calls && llmResponse.tool_calls.length > 0) {
			const tool = llmResponse.tool_calls[0];

			// TODO: better validation here
			if (!(tool.type === "function")) return;

			const args: WriteDocumentArgs = JSON.parse(
				tool?.function.arguments,
			);

			console.debug(
				`[ACTION] The LLM requested to use: ${tool.function.name}`,
			);

			let executionResult = "";

			// Node.js executes the real action based on the function name
			if (tool?.function?.name === "write_document") {
				executionResult = executeWriteDocument(args);
			}

			console.debug(`[OBSERVATION] Execution result: ${executionResult}`);

			// Save the action in the history and return the observation for the LLM to read
			messages.push(llmResponse);
			messages.push({
				role: "tool",
				tool_call_id: tool.id,
				content: executionResult,
			});

			loopCounter++;
		} else {
			// If there are no tool_calls, the LLM has reached the Final Response
			console.debug(`\n[FINAL RESPONSE]: ${llmResponse.content}`);
			console.log(`\nTotal iterations until completion: ${loopCounter}`);
			isTaskComplete = true;
		}
	}
}
