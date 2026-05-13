export { createMCP } from "./core/createMCP"
export { MCPServer } from "./core/MCPServer"

export type {
  Tool,
  ToolHandler,
  MCPOptions
} from "./types/index"

// Transport exports
export { attachStdio } from "./transport/stdio"
export { createHttpServer } from "./transport/http"
export type { HttpServerOptions } from "./transport/http"
export { createWebSocketServer } from "./transport/websocket"
export type { WebSocketServerOptions } from "./transport/websocket"