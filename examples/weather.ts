import { createMCP } from "../src/index"
import { z } from "zod"

// Define the weather schema
const weatherSchema = z.object({
  city: z
    .string()
    .describe("City name")
})

const app = createMCP({
  debug: true
})

// Add weather tool with validation
app.tool({
  name: "weather",
  schema: weatherSchema,
  handler: async ({ city }: { city: string }) => {
    // Simulate weather data
    const weatherData: {
      [key: string]: {
        temp: number
        condition: string
        humidity: number
      }
    } = {
      Bangkok: {
        temp: 32,
        condition: "Sunny",
        humidity: 75
      },
      London: {
        temp: 15,
        condition: "Rainy",
        humidity: 85
      },
      New_York: {
        temp: 20,
        condition: "Partly Cloudy",
        humidity: 65
      },
      Tokyo: {
        temp: 18,
        condition: "Cloudy",
        humidity: 70
      }
    }

    const cityKey = city.replace(" ", "_")
    const data =
      weatherData[cityKey] ||
      weatherData["Bangkok"]

    return {
      city,
      ...data,
      timestamp: new Date().toISOString()
    }
  }
})

app.start()

// Test the weather tool
console.log(
  "\n📍 Testing weather tool...\n"
)

const cities = [
  "Bangkok",
  "London",
  "New_York",
  "Tokyo"
]

for (const city of cities) {
  const result = await app.execute(
    "weather",
    { city }
  )
  console.log(`Weather for ${city}:`)
  console.log(JSON.stringify(result, null, 2))
  console.log()
}