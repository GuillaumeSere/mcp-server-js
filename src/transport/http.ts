import { MCPServer } from "../core/MCPServer"
import { createServer, IncomingMessage, ServerResponse } from "http"

export interface HttpServerOptions {
  port?: number
  host?: string
}

/**
 * Create HTTP server for MCP
 * Provides REST endpoints for tool execution
 */
export function createHttpServer(
  server: MCPServer,
  options: HttpServerOptions = {}
) {
  const port = options.port || 3000
  const host = options.host || "localhost"

  const httpServer = createServer(
    async (req: IncomingMessage, res: ServerResponse) => {
      // Enable CORS
      res.setHeader("Access-Control-Allow-Origin", "*")
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
      res.setHeader(
        "Access-Control-Allow-Headers",
        "Content-Type"
      )

      if (req.method === "OPTIONS") {
        res.writeHead(200)
        res.end()
        return
      }

      const url = new URL(
        req.url || "/",
        `http://${req.headers.host}`
      )
      const pathname = url.pathname

      try {
        if (pathname === "/tools" && req.method === "GET") {
          const tools = server.listTools()
          res.writeHead(200, {
            "Content-Type": "application/json"
          })
          res.end(JSON.stringify({ tools }))
        } else if (
          pathname === "/execute" &&
          req.method === "POST"
        ) {
          let body = ""
          req.on("data", (chunk) => {
            body += chunk.toString()
          })
          req.on("end", async () => {
            try {
              const { tool, input } = JSON.parse(body)
              const result = await server.execute(
                tool,
                input
              )
              res.writeHead(200, {
                "Content-Type": "application/json"
              })
              res.end(
                JSON.stringify({
                  success: true,
                  result
                })
              )
            } catch (error) {
              res.writeHead(400, {
                "Content-Type": "application/json"
              })
              res.end(
                JSON.stringify({
                  success: false,
                  error:
                    error instanceof Error
                      ? error.message
                      : "Unknown error"
                })
              )
            }
          })
        } else {
          res.writeHead(404, {
            "Content-Type": "application/json"
          })
          res.end(JSON.stringify({ error: "Not found" }))
        }
      } catch (error) {
        res.writeHead(500, {
          "Content-Type": "application/json"
        })
        res.end(
          JSON.stringify({
            error:
              error instanceof Error
                ? error.message
                : "Internal server error"
          })
        )
      }
    }
  )

  return {
    listen: () =>
      new Promise<void>((resolve) => {
        httpServer.listen(port, host, () => {
          console.log(
            `[MCP HTTP] Server listening on http://${host}:${port}`
          )
          resolve()
        })
      }),
    close: () =>
      new Promise<void>((resolve) => {
        httpServer.close(() => resolve())
      })
  }
}
