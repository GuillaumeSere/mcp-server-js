import { z } from "zod"

export type ToolHandler<T = any> = (
  input: T
) => Promise<any> | any

export type ToolDefinition<TInput = any, TOutput = any> = {
  name: string
  schema?: z.ZodSchema<TInput>
  handler: ToolHandler<TInput> | (() => TOutput | Promise<TOutput>)
}

export type Tool = ToolDefinition

export type MCPOptions = {
  debug?: boolean
}
