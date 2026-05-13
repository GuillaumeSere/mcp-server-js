import { ToolDefinition } from "../types/index"

export function createTool<TInput, TOutput>(
  tool: ToolDefinition<TInput, TOutput>
) {
  return tool
}
