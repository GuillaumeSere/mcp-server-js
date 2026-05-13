import { createMCP } from "../src/index"
import { z } from "zod"

const app = createMCP({
  debug: true
})

// Simple tool without validation
app.tool({
  name: "greet",
  handler: async ({
    name
  }: {
    name: string
  }) => {
    return `Hello, ${name}! Welcome to MCP.`
  }
})

// Tool with schema validation
const calcSchema = z.object({
  operation: z
    .enum(["add", "subtract"])
    .describe("Operation to perform"),
  a: z.number().describe("First number"),
  b: z.number().describe("Second number")
})

app.tool({
  name: "calculate",
  schema: calcSchema,
  handler: async ({ operation, a, b }) => {
    if (operation === "add") {
      return { result: a + b }
    } else if (operation === "subtract") {
      return { result: a - b }
    }
    throw new Error("Unknown operation")
  }
})

app.start()

console.log("\n🚀 Basic MCP Server Example\n")

// Test greet tool
const greeting = await app.execute("greet", {
  name: "World"
})
console.log("✓ greet:", greeting)

// Test calculate tool
const add = await app.execute("calculate", {
  operation: "add",
  a: 5,
  b: 3
})
console.log("✓ add(5, 3):", add)

const subtract = await app.execute("calculate", {
  operation: "subtract",
  a: 10,
  b: 4
})
console.log("✓ subtract(10, 4):", subtract)