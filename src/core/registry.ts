import { Tool } from "../types/index"

export class Registry {
  private tools = new Map<string, Tool>()

  register(tool: Tool) {
    this.tools.set(tool.name, tool)
  }

  get(name: string) {
    return this.tools.get(name)
  }

  getAll() {
    return [...this.tools.values()]
  }
}