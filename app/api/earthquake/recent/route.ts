import { NextResponse } from "next/server"

export async function GET() {
  try {
    // Fetch recent earthquakes data from BMKG
    const response = await fetch("https://data.bmkg.go.id/DataMKG/TEWS/gempadirasakan.json", {
      next: { revalidate: 300 }, // Cache for 5 minutes
    })

    if (!response.ok) {
      throw new Error("Failed to fetch recent earthquakes data")
    }

    const data = await response.json()

    // Extract recent earthquakes (limit to 10)
    const recentEarthquakes = data.Infogempa.gempa.slice(0, 10)

    return NextResponse.json(recentEarthquakes)
  } catch (error) {
    console.error("[v0] Error fetching recent earthquakes:", error)
    return NextResponse.json({ error: "Failed to fetch recent earthquakes data" }, { status: 500 })
  }
}
