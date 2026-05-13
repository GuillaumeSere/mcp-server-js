import { Registry } from "./registry"
import { createTool } from "../tool/createTool"
import { executeTool } from "../tool/executeTool"
import { ToolDefinition } from "../types/index"
import { logger } from "../utils/logger"

export class MCPServer {
  private registry = new Registry()
  private options: { debug: boolean }

  constructor(
    options = {
      debug: false
    }
  ) {
    this.options = options
  }

  tool<TInput, TOutput>(
    toolConfig: ToolDefinition<TInput, TOutput>
  ) {
    const tool =
      createTool(toolConfig)

    this.registry.register(tool)

    if (this.options.debug) {
      logger(
        `Registered tool: ${tool.name}`
      )
    }

    return this
  }

  async execute(
    name: string,
    input?: unknown
  ) {
    return executeTool(
      this.registry,
      name,
      input
    )
  }

  start() {
    logger("MCP Server started")

    return this
  }

  listTools() {
    return this.registry.getAll()
  }
}
