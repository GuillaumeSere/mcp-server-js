import { z } from "zod"
import { MCPError } from "../utils/errors"

export function validateInput(
  schema: z.ZodSchema | undefined,
  input: unknown
) {
  if (!schema) return input

  const result =
    schema.safeParse(input)

  if (!result.success) {
    throw new MCPError(
      result.error.message
    )
  }

  return result.data
}