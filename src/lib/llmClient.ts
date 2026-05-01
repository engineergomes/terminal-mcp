import OpenAI from "openai";
import type { ChatCompletionTool } from "openai/resources";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions/completions.js";

const openai = new OpenAI({
	baseURL: "https://openrouter.ai/api/v1",
	apiKey: process.env.LLM_API_KEY,
});

export async function callLlmApi(
	messages: ChatCompletionMessageParam[],
	contract: ChatCompletionTool[],
) {
	const response = await openai.chat.completions.create({
		model: "openai/gpt-oss-120b:free",
		messages: messages,
		tools: contract,
		tool_choice: "auto",
	});

	return response.choices[0].message;
}
