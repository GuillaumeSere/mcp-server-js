import { MCPServer } from "../core/MCPServer"

/**
 * Connect MCP server to stdio (stdin/stdout)
 * Useful for communication with parent processes
 */
export function attachStdio(server: MCPServer) {
  process.stdin.setEncoding("utf-8")

  process.stdin.on("data", async (chunk: string) => {
    try {
      const message = JSON.parse(chunk.toString().trim())

      if (message.type === "execute") {
        const result = await server.execute(
          message.tool,
          message.input
        )
        process.stdout.write(
          JSON.stringify({
            type: "result",
            data: result
          }) + "\n"
        )
      } else if (message.type === "list") {
        const tools = server.listTools()
        process.stdout.write(
          JSON.stringify({
            type: "tools",
            tools: tools
          }) + "\n"
        )
      }
    } catch (error) {
      process.stdout.write(
        JSON.stringify({
          type: "error",
          message:
            error instanceof Error
              ? error.message
              : "Unknown error"
        }) + "\n"
      )
    }
  })

  process.stdin.on("end", () => {
    process.exit(0)
  })

  return server
}
