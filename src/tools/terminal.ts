import * as fs from "fs";
import * as path from "path";
import {
	WriteDocumentSchema,
	type WriteDocumentArgs,
} from "../../contracts/terminal";

// Write Document Tool Implementation
export function executeWriteDocument(args: WriteDocumentArgs): string {
	try {
		// check if the parameters are valid according to the Zod schema
		const validatedParams = WriteDocumentSchema.parse(args);

		// save on current working directory
		const filePath = path.join(process.cwd(), validatedParams.file_name);
		fs.writeFileSync(filePath, validatedParams.content, "utf-8");

		// Return a clear success message for the LLM to understand that it worked
		return `Success: The file ${validatedParams.file_name} was created successfully at ${filePath}.`;
	} catch (error) {
		// If there is a permission or path error, the LLM needs to know to try to correct it
		return `Error creating file: ${error instanceof Error ? error.message : "Unknown error"}`;
	}
}
