"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, MapPin, Clock, Layers } from "lucide-react"

interface EarthquakeData {
  Tanggal: string
  Jam: string
  DateTime: string
  Coordinates: string
  Lintang: string
  Bujur: string
  Magnitude: string
  Kedalaman: string
  Wilayah: string
  Potensi: string
}

export default function EmbedWidget() {
  const [latestEarthquake, setLatestEarthquake] = useState<EarthquakeData | null>(null)
  const [recentEarthquakes, setRecentEarthquakes] = useState<EarthquakeData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())

  const fetchEarthquakeData = async () => {
    try {
      setError(null)
      const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin
      console.log("[v0] Widget fetching from:", baseUrl)
      console.log("[v0] Environment NEXT_PUBLIC_SITE_URL:", process.env.NEXT_PUBLIC_SITE_URL)

      const [latestRes, recentRes] = await Promise.all([
        fetch(`${baseUrl}/api/earthquake/latest`),
        fetch(`${baseUrl}/api/earthquake/recent`),
      ])

      console.log("[v0] Widget API responses:", {
        latest: latestRes.status,
        recent: recentRes.status,
      })

      if (!latestRes.ok || !recentRes.ok) {
        throw new Error(`API Error: Latest ${latestRes.status}, Recent ${recentRes.status}`)
      }

      if (latestRes.ok) {
        const latestData = await latestRes.json()
        console.log("[v0] Widget latest data full:", latestData)
        
        // Try multiple possible data structures
        let earthquakeData = null;
        if (latestData.Infogempa?.gempa) {
          earthquakeData = latestData.Infogempa.gempa
        } else if (latestData.gempa) {
          earthquakeData = latestData.gempa
        } else if (latestData.Tanggal) {
          // Direct earthquake object
          earthquakeData = latestData
        } else if (Array.isArray(latestData) && latestData.length > 0) {
          earthquakeData = latestData[0]
        }
        
        console.log("[v0] Widget processed latest:", earthquakeData)
        setLatestEarthquake(earthquakeData)
      }

      if (recentRes.ok) {
        const recentData = await recentRes.json()
        console.log("[v0] Widget recent data full:", recentData)
        
        // Try multiple possible data structures
        let earthquakesArray = [];
        if (recentData.Infogempa?.gempa && Array.isArray(recentData.Infogempa.gempa)) {
          earthquakesArray = recentData.Infogempa.gempa.slice(0, 3)
        } else if (Array.isArray(recentData.gempa)) {
          earthquakesArray = recentData.gempa.slice(0, 3)
        } else if (Array.isArray(recentData)) {
          earthquakesArray = recentData.slice(0, 3)
        } else if (recentData.Tanggal) {
          // Single earthquake object
          earthquakesArray = [recentData]
        }
        
        console.log("[v0] Widget processed recent:", earthquakesArray)
        setRecentEarthquakes(earthquakesArray)
      }

      setLastUpdate(new Date())
    } catch (error) {
      console.error("[v0] Widget error fetching earthquake data:", error)
      setError(error instanceof Error ? error.message : "Gagal memuat data gempa")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEarthquakeData()
    const interval = setInterval(fetchEarthquakeData, 5 * 60 * 1000) // Update every 5 minutes
    return () => clearInterval(interval)
  }, [])

  const getMagnitudeColor = (magnitude: string) => {
    const mag = parseFloat(magnitude)
    if (mag >= 7) return "destructive"
    if (mag >= 6) return "destructive"
    if (mag >= 5) return "secondary"
    return "outline"
  }

  if (error) {
    return (
      <div className="p-4 max-w-md mx-auto">
        <Card className="border-red-200">
          <CardContent className="p-6 text-center">
            <AlertTriangle className="w-8 h-8 text-red-500 mx-auto mb-2" />
            <p className="text-red-800 font-medium mb-2">Gagal Memuat Data</p>
            <p className="text-sm text-gray-600 mb-4">{error}</p>
            <button
              onClick={() => {
                setError(null)
                setLoading(true)
                fetchEarthquakeData()
              }}
              className="px-4 py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition-colors"
            >
              Coba Lagi
            </button>
            <div className="mt-4 text-center">
              <p className="text-xs text-gray-500">
                Data dari <span className="font-semibold">BMKG Indonesia</span>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="p-4 max-w-md mx-auto">
        <Card>
          <CardContent className="p-6">
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            </div>
            <div className="text-center mt-4">
              <p className="text-sm text-gray-500">Memuat data gempa...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-4 max-w-md mx-auto space-y-4 font-sans">
      {/* Latest Earthquake */}
      {latestEarthquake ? (
        <Card className="border-red-200 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2 text-red-800">
              <AlertTriangle className="w-5 h-5" />
              Gempa Terbaru
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <Badge variant={getMagnitudeColor(latestEarthquake.Magnitude)} className="text-sm font-semibold">
                M {latestEarthquake.Magnitude}
              </Badge>
              <div className="text-sm text-gray-600 flex items-center gap-1">
                <Clock className="w-4 h-4" />
                <span className="whitespace-nowrap">
                  {latestEarthquake.Tanggal} {latestEarthquake.Jam}
                </span>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                <span className="text-gray-900 break-words">{latestEarthquake.Wilayah}</span>
              </div>
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-gray-600" />
                <span className="text-gray-600">Kedalaman: {latestEarthquake.Kedalaman}</span>
              </div>
              {latestEarthquake.Coordinates && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gray-600" />
                  <span className="text-gray-600 text-xs">{latestEarthquake.Coordinates}</span>
                </div>
              )}
              {latestEarthquake.Potensi && (
                <div className="bg-orange-50 border border-orange-200 p-2 rounded text-orange-800 text-xs">
                  <strong>Peringatan:</strong> {latestEarthquake.Potensi}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-gray-200">
          <CardContent className="p-6 text-center">
            <AlertTriangle className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-600">Tidak ada data gempa terbaru</p>
            <p className="text-xs text-gray-500 mt-1">Periksa koneksi atau coba refresh</p>
          </CardContent>
        </Card>
      )}

      {/* Recent Earthquakes */}
      {recentEarthquakes.length > 0 ? (
        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-gray-800 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Gempa Terkini ({recentEarthquakes.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentEarthquakes.map((earthquake, index) => (
              <div
                key={index}
                className="flex items-center justify-between py-2 px-2 border border-gray-100 rounded hover:bg-gray-50 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <Badge variant={getMagnitudeColor(earthquake.Magnitude)} className="text-xs">
                      M {earthquake.Magnitude}
                    </Badge>
                    <span className="text-xs text-gray-500 whitespace-nowrap">
                      {earthquake.Tanggal} {earthquake.Jam}
                    </span>
                  </div>
                  <p className="text-sm text-gray-900 break-words line-clamp-2">{earthquake.Wilayah}</p>
                  <p className="text-xs text-gray-600">Kedalaman: {earthquake.Kedalaman}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-gray-800">Gempa Terkini</CardTitle>
          </CardHeader>
          <CardContent className="text-center py-6">
            <p className="text-gray-600 text-sm">Tidak ada data gempa terkini</p>
            <p className="text-xs text-gray-500 mt-1">Data akan dimuat otomatis</p>
          </CardContent>
        </Card>
      )}

      {/* Attribution */}
      <div className="text-center">
        <p className="text-xs text-gray-500">
          Data real-time dari <span className="font-semibold text-blue-600">BMKG Indonesia</span>
        </p>
        <p className="text-xs text-gray-400">
          Diperbarui: {lastUpdate.toLocaleTimeString("id-ID")} WIB
        </p>
        <div className="mt-1">
          <div className={`inline-block w-2 h-2 rounded-full ${error ? 'bg-red-500' : 'bg-green-500'} animate-pulse`}></div>
          <span className="text-xs text-gray-500 ml-1">
            {error ? 'Offline' : 'Live'}
          </span>
        </div>
      </div>
    </div>
  )
}