import { NextResponse } from "next/server"

export async function GET() {
  try {
    // Fetch data from BMKG API
    const response = await fetch("https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json", {
      next: { revalidate: 300 }, // Cache for 5 minutes
    })

    if (!response.ok) {
      throw new Error("Failed to fetch earthquake data")
    }

    const data = await response.json()

    // Extract the latest earthquake data
    const latestEarthquake = data.Infogempa.gempa

    return NextResponse.json(latestEarthquake)
  } catch (error) {
    console.error("[v0] Error fetching latest earthquake:", error)
    return NextResponse.json({ error: "Failed to fetch earthquake data" }, { status: 500 })
  }
}
