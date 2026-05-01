import type { ChatCompletionTool } from "openai/resources";
import { z } from "zod";

export const WriteDocumentSchema = z.object({
	file_name: z
		.string()
		.regex(
			/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/,
			"Use only letters, numbers, dashes, and the file extension.",
		)
		// The describe is the readable documentation, essential for the LLM's reasoning
		.describe(
			"The name of the file with the extension (e.g., report.md, data.csv)",
		),

	content: z
		.string()
		.describe("The full text content to be saved inside the file."),
});

// Convert the Zod schema to JSON Schema (required by OpenAI/OpenRouter)
const jsonSchemaParameters = z.toJSONSchema(WriteDocumentSchema);

// Assemble the final array of contracts to send to the API
export const contracts: ChatCompletionTool[] = [
	{
		type: "function",
		function: {
			name: "write_document",
			description:
				"Write a text file with the given name and content. The file will be created in the current working directory.",
			parameters: jsonSchemaParameters,
		},
	},
];

export type WriteDocumentArgs = z.infer<typeof WriteDocumentSchema>;
