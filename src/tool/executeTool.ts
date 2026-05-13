import { Registry } from "../core/registry"
import { MCPError } from "../utils/errors"
import { validateInput } from "./validateInput"

export async function executeTool(
  registry: Registry,
  name: string,
  input?: unknown
) {
  const tool = registry.get(name)

  if (!tool) {
    throw new MCPError(
      `Tool "${name}" not found`
    )
  }

  const validatedInput =
    validateInput(
      tool.schema,
      input
    )

  return await tool.handler(
    validatedInput
  )
}