export class MCPError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "MCPError"
  }
}