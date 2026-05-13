import { createMCP } from "../src/index"
import { z } from "zod"

// Test utilities
interface TestResult {
  name: string
  passed: boolean
  error?: string
}

const results: TestResult[] = []

async function test(
  name: string,
  fn: () => Promise<void>
) {
  try {
    await fn()
    results.push({ name, passed: true })
    console.log(`✓ ${name}`)
  } catch (error) {
    results.push({
      name,
      passed: false,
      error:
        error instanceof Error
          ? error.message
          : String(error)
    })
    console.log(`✗ ${name}`)
    if (error instanceof Error) {
      console.log(`  Error: ${error.message}`)
    }
  }
}

function assert(
  condition: boolean,
  message: string
) {
  if (!condition) {
    throw new Error(message)
  }
}

// Run tests
console.log("🧪 MCP Server Test Suite\n")

// Test 1: Create server
let app: ReturnType<typeof createMCP>

await test(
  "Create MCP server",
  async () => {
    app = createMCP({ debug: false })
    assert(app !== null, "Server should be created")
  }
)

// Test 2: Register tool without validation
await test(
  "Register tool without schema",
  async () => {
    app.tool({
      name: "simple",
      handler: async () => "works"
    })

    const result = await app.execute(
      "simple"
    )
    assert(
      result === "works",
      "Tool should execute"
    )
  }
)

// Test 3: Register tool with validation
await test(
  "Register tool with schema",
  async () => {
    const schema = z.object({
      value: z.number()
    })

    app.tool({
      name: "validated",
      schema,
      handler: async ({ value }) => ({
        doubled: value * 2
      })
    })

    const result = await app.execute(
      "validated",
      { value: 5 }
    )
    assert(
      result.doubled === 10,
      "Validation should work"
    )
  }
)

// Test 4: Tool execution with correct input
await test(
  "Execute tool with correct input",
  async () => {
    app.tool({
      name: "add",
      schema: z.object({
        a: z.number(),
        b: z.number()
      }),
      handler: async ({ a, b }) => ({
        result: a + b
      })
    })

    const result = await app.execute("add", {
      a: 3,
      b: 7
    })
    assert(
      result.result === 10,
      "Addition should work"
    )
  }
)

// Test 5: Tool not found error
await test(
  "Handle tool not found",
  async () => {
    try {
      await app.execute("nonexistent")
      throw new Error(
        "Should have thrown error"
      )
    } catch (error) {
      assert(
        error instanceof Error &&
          error.message.includes("not found"),
        "Should throw tool not found error"
      )
    }
  }
)

// Test 6: Validation error
await test(
  "Handle validation error",
  async () => {
    app.tool({
      name: "strict",
      schema: z.object({
        count: z
          .number()
          .min(1)
          .max(10)
      }),
      handler: async ({ count }) => ({
        count
      })
    })

    try {
      await app.execute("strict", { count: 100 })
      throw new Error(
        "Should have thrown validation error"
      )
    } catch (error) {
      assert(
        error instanceof Error,
        "Should throw validation error"
      )
    }
  }
)

// Test 7: List tools
await test(
  "List all tools",
  async () => {
    const tools = app.listTools()
    assert(
      tools.length > 0,
      "Should have registered tools"
    )
    assert(
      tools.some((t) => t.name === "simple"),
      "Should contain simple tool"
    )
    assert(
      tools.some((t) => t.name === "add"),
      "Should contain add tool"
    )
  }
)

// Test 8: Chaining
await test(
  "Chain tool registration",
  async () => {
    const server = createMCP()
    server
      .tool({
        name: "multiply",
        handler: async ({ a, b }: any) =>
          a * b
      })
      .tool({
        name: "square",
        handler: async ({ n }: any) => n * n
      })
      .start()

    const tools = server.listTools()
    assert(
      tools.length === 2,
      "Should have 2 tools"
    )
  }
)

// Test 9: Async handler
await test(
  "Async tool handler",
  async () => {
    app.tool({
      name: "async-task",
      handler: async () => {
        return new Promise((resolve) => {
          setTimeout(() => {
            resolve("delayed result")
          }, 10)
        })
      }
    })

    const result = await app.execute(
      "async-task"
    )
    assert(
      result === "delayed result",
      "Async handler should work"
    )
  }
)

// Test 10: Sync handler (promise not required)
await test(
  "Sync tool handler",
  async () => {
    app.tool({
      name: "sync-task",
      handler: () => {
        return "sync result"
      }
    })

    const result = await app.execute(
      "sync-task"
    )
    assert(
      result === "sync result",
      "Sync handler should work"
    )
  }
)

// Print summary
console.log("\n📊 Test Summary\n")

const passed = results.filter((r) =>
  r.passed
).length
const failed = results.filter(
  (r) => !r.passed
).length
const total = results.length

console.log(
  `Passed: ${passed}/${total} ✓`
)
console.log(
  `Failed: ${failed}/${total} ✗`
)
console.log()

if (failed > 0) {
  console.log("Failed tests:")
  results
    .filter((r) => !r.passed)
    .forEach((r) => {
      console.log(
        `  - ${r.name}: ${r.error}`
      )
    })
  process.exit(1)
} else {
  console.log("✅ All tests passed!")
  process.exit(0)
}
