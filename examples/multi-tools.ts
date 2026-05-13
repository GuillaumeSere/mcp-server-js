import { createMCP } from "../src/index"
import { z } from "zod"

const app = createMCP({
  debug: true
})

// Math tool
const addSchema = z.object({
  a: z.number().describe("First number"),
  b: z.number().describe("Second number")
})

app
  .tool({
    name: "add",
    schema: addSchema,
    handler: async ({ a, b }) => {
      return { result: a + b }
    }
  })
  .tool({
    name: "multiply",
    schema: addSchema,
    handler: async ({ a, b }) => {
      return { result: a * b }
    }
  })
  .tool({
    name: "divide",
    schema: addSchema,
    handler: async ({ a, b }) => {
      if (b === 0) {
        throw new Error(
          "Cannot divide by zero"
        )
      }
      return { result: a / b }
    }
  })

// String tool
const stringSchema = z.object({
  text: z.string().describe("Input text")
})

app
  .tool({
    name: "uppercase",
    schema: stringSchema,
    handler: async ({ text }) => {
      return { result: text.toUpperCase() }
    }
  })
  .tool({
    name: "lowercase",
    schema: stringSchema,
    handler: async ({ text }) => {
      return { result: text.toLowerCase() }
    }
  })
  .tool({
    name: "reverse",
    schema: stringSchema,
    handler: async ({ text }) => {
      return {
        result: text
          .split("")
          .reverse()
          .join("")
      }
    }
  })

app.start()

// List all tools
const tools = app.listTools()
console.log(`\n🔧 Registered tools (${tools.length}):\n`)
tools.forEach((tool) => {
  console.log(`  - ${tool.name}`)
})
console.log()

// Test different tools
console.log("📊 Testing math tools...\n")
console.log(
  "add(10, 20):",
  await app.execute("add", { a: 10, b: 20 })
)
console.log(
  "multiply(5, 3):",
  await app.execute("multiply", { a: 5, b: 3 })
)
console.log(
  "divide(100, 4):",
  await app.execute("divide", { a: 100, b: 4 })
)

console.log("\n📝 Testing string tools...\n")
console.log(
  "uppercase('hello'):",
  await app.execute("uppercase", {
    text: "hello"
  })
)
console.log(
  "reverse('MCP'):",
  await app.execute("reverse", { text: "MCP" })
)
