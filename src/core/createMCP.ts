import { MCPServer } from "./MCPServer"
import { MCPOptions } from "../types/index"

export function createMCP(
  options?: MCPOptions
) {
  return new MCPServer(options ? { debug: options.debug ?? false } : undefined)
}