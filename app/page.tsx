"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { AlertTriangle, MapPin, Clock, Activity, RefreshCw, Share2, ExternalLink } from "lucide-react"
import dynamic from "next/dynamic"
import { toast } from "@/hooks/use-toast"

const EarthquakeMap = dynamic(() => import("@/components/earthquake-map"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[300px] sm:h-[350px] lg:h-[400px] bg-muted rounded-lg flex items-center justify-center">
      <div className="text-center text-muted-foreground">
        <MapPin className="h-8 w-8 mx-auto mb-2 animate-pulse" />
        <p className="text-sm">Memuat peta...</p>
      </div>
    </div>
  ),
})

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

export default function EarthquakeInfo() {
  const [earthquakeData, setEarthquakeData] = useState<EarthquakeData | null>(null)
  const [recentEarthquakes, setRecentEarthquakes] = useState<EarthquakeData[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const [showRefreshModal, setShowRefreshModal] = useState(false)
  const [hasShownModal, setHasShownModal] = useState(false)

  const fetchEarthquakeData = async () => {
    try {
      setLoading(true)
      console.log("[v0] Starting to fetch earthquake data...")

      // Fetch latest earthquake data
      const latestResponse = await fetch("/api/earthquake/latest")
      console.log("[v0] Latest earthquake API response status:", latestResponse.status)

      if (latestResponse.ok) {
        const latestData = await latestResponse.json()
        console.log("[v0] Latest earthquake data received:", latestData)
        setEarthquakeData(latestData)
      } else {
        console.error("[v0] Failed to fetch latest earthquake data:", latestResponse.statusText)
      }

      // Fetch recent earthquakes
      const recentResponse = await fetch("/api/earthquake/recent")
      console.log("[v0] Recent earthquakes API response status:", recentResponse.status)

      if (recentResponse.ok) {
        const recentData = await recentResponse.json()
        console.log("[v0] Recent earthquakes data received:", recentData)
        console.log("[v0] Number of recent earthquakes:", recentData.length)
        setRecentEarthquakes(recentData)
      } else {
        console.error("[v0] Failed to fetch recent earthquake data:", recentResponse.statusText)
      }

      setLastUpdate(new Date())
      console.log("[v0] Earthquake data fetch completed successfully")
    } catch (error) {
      console.error("[v0] Error fetching earthquake data:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEarthquakeData()

    const hasVisited = localStorage.getItem("earthquake-app-visited")
    if (!hasVisited && !hasShownModal) {
      setTimeout(() => {
        setShowRefreshModal(true)
        setHasShownModal(true)
        localStorage.setItem("earthquake-app-visited", "true")
      }, 2000)
    }

    const interval = setInterval(fetchEarthquakeData, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [hasShownModal])

  const handleRefreshFromModal = () => {
    setShowRefreshModal(false)
    fetchEarthquakeData()
    toast({
      title: "Peta diperbarui!",
      description: "Data gempa dan peta telah dimuat ulang",
    })
  }

  const getMagnitudeColor = (magnitude: string) => {
    const mag = Number.parseFloat(magnitude)
    if (mag >= 7) return "bg-destructive text-destructive-foreground"
    if (mag >= 6) return "bg-primary text-primary-foreground"
    if (mag >= 5) return "bg-secondary text-secondary-foreground"
    return "bg-muted text-muted-foreground"
  }

  const getMagnitudeLabel = (magnitude: string) => {
    const mag = Number.parseFloat(magnitude)
    if (mag >= 7) return "Sangat Kuat"
    if (mag >= 6) return "Kuat"
    if (mag >= 5) return "Sedang"
    return "Lemah"
  }

  const shareEarthquakeData = async (earthquake: EarthquakeData) => {
    const shareText = `🚨 GEMPA BUMI TERBARU 🚨
Magnitude: ${earthquake.Magnitude}
Waktu: ${earthquake.Tanggal} ${earthquake.Jam}
Lokasi: ${earthquake.Wilayah}
Kedalaman: ${earthquake.Kedalaman}
${earthquake.Potensi ? `Potensi: ${earthquake.Potensi}` : ""}

Sumber: BMKG
#GempaBumi #BMKG #InfoGempa`

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Info Gempa BMKG",
          text: shareText,
          url: window.location.href,
        })
        toast({
          title: "Berhasil dibagikan!",
          description: "Data gempa telah dibagikan",
        })
      } catch (error: any) {
        console.log("[v0] Share cancelled")
        if (error.name !== "AbortError") {
          try {
            await navigator.clipboard.writeText(shareText)
            toast({
              title: "Disalin ke clipboard",
              description: "Data gempa telah disalin karena share dibatalkan",
            })
          } catch (clipboardError) {
            toast({
              title: "Share dibatalkan",
              description: "Anda dapat menyalin data secara manual",
              variant: "destructive",
            })
          }
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareText)
        toast({
          title: "Berhasil disalin!",
          description: "Data gempa telah disalin ke clipboard",
        })
      } catch (error) {
        console.error("[v0] Failed to copy:", error)
        const textArea = document.createElement("textarea")
        textArea.value = shareText
        document.body.appendChild(textArea)
        textArea.select()
        try {
          document.execCommand("copy")
          toast({
            title: "Berhasil disalin!",
            description: "Data gempa telah disalin ke clipboard",
          })
        } catch (fallbackError) {
          toast({
            title: "Gagal menyalin",
            description: "Silakan salin data secara manual",
            variant: "destructive",
          })
        }
        document.body.removeChild(textArea)
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <Dialog open={showRefreshModal} onOpenChange={setShowRefreshModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              Selamat Datang di Info Gempa BMKG
            </DialogTitle>
            <DialogDescription className="space-y-3">
              <p>
                Untuk pengalaman terbaik dalam melihat peta gempa dan marker lokasi, kami sarankan untuk memuat ulang
                data terlebih dahulu.
              </p>
              <p className="text-sm text-muted-foreground">
                Ini akan memastikan peta dan semua marker gempa ditampilkan dengan optimal.
              </p>
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 mt-4">
            <Button onClick={handleRefreshFromModal} className="flex-1 gap-2" disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Muat Ulang Peta
            </Button>
            <Button variant="outline" onClick={() => setShowRefreshModal(false)} className="flex-1">
              Lewati
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <header className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-xl">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-primary-foreground/10 rounded-lg">
                <AlertTriangle className="h-10 w-10" />
              </div>
              <div>
                <h1 className="text-3xl font-bold font-[family-name:var(--font-space-grotesk)]">Info Gempa BMKG</h1>
                <p className="text-primary-foreground/90 text-lg">Informasi Gempa Bumi Real-time Indonesia</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={fetchEarthquakeData} disabled={loading} variant="secondary" size="sm" className="gap-2">
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="gap-2"
                onClick={() => window.open("https://data.bmkg.go.id/gempabumi", "_blank")}
              >
                <ExternalLink className="h-4 w-4" />
                BMKG
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {earthquakeData && (
          <Card className="mb-8 border-primary/20 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-card to-muted/20">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-primary font-[family-name:var(--font-space-grotesk)]">
                  <Activity className="h-5 w-5" />
                  Gempa Terbaru
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => shareEarthquakeData(earthquakeData)}
                  className="gap-2"
                >
                  <Share2 className="h-4 w-4" />
                  Share
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Badge className={getMagnitudeColor(earthquakeData.Magnitude)} variant="default">
                      M {earthquakeData.Magnitude} - {getMagnitudeLabel(earthquakeData.Magnitude)}
                    </Badge>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">
                        {earthquakeData.Tanggal} - {earthquakeData.Jam}
                      </span>
                    </div>

                    <div className="flex items-start gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <span className="font-medium">{earthquakeData.Wilayah}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-3 bg-muted/50 rounded-lg">
                      <span className="text-xs text-muted-foreground uppercase tracking-wide">Kedalaman</span>
                      <p className="font-semibold text-lg">{earthquakeData.Kedalaman}</p>
                    </div>
                    <div className="p-3 bg-muted/50 rounded-lg">
                      <span className="text-xs text-muted-foreground uppercase tracking-wide">Koordinat</span>
                      <p className="font-semibold text-sm">{earthquakeData.Coordinates}</p>
                    </div>
                  </div>

                  {earthquakeData.Potensi && (
                    <div className="p-4 bg-secondary/10 rounded-lg border border-secondary/20">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 text-secondary mt-0.5" />
                        <div>
                          <span className="font-medium text-secondary text-sm uppercase tracking-wide">Potensi</span>
                          <p className="text-sm mt-1">{earthquakeData.Potensi}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="w-full min-w-0 max-w-full">
                  <EarthquakeMap earthquakeData={earthquakeData} recentEarthquakes={recentEarthquakes} />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-[family-name:var(--font-space-grotesk)]">Gempa Bumi Terkini</CardTitle>
            <p className="text-sm text-muted-foreground">Terakhir diperbarui: {lastUpdate.toLocaleString("id-ID")}</p>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <RefreshCw className="h-8 w-8 animate-spin text-primary mx-auto mb-2" />
                  <span className="text-muted-foreground">Memuat data gempa terbaru...</span>
                </div>
              </div>
            ) : recentEarthquakes.length > 0 ? (
              <div className="space-y-3">
                {recentEarthquakes.map((earthquake, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/30 transition-all duration-200 hover:shadow-md"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={getMagnitudeColor(earthquake.Magnitude)} variant="secondary">
                          M {earthquake.Magnitude}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {earthquake.Tanggal} - {earthquake.Jam}
                        </span>
                      </div>
                      <p className="font-medium text-foreground">{earthquake.Wilayah}</p>
                      <p className="text-sm text-muted-foreground">Kedalaman: {earthquake.Kedalaman}</p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => shareEarthquakeData(earthquake)} className="ml-2">
                      <Share2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Activity className="h-16 w-16 mx-auto mb-4 opacity-30" />
                <p className="text-lg font-medium">Tidak ada data gempa tersedia</p>
                <p className="text-sm">Coba refresh halaman atau periksa koneksi internet</p>
              </div>
            )}
          </CardContent>
        </Card>

        <footer className="mt-16 text-center">
          <div className="p-6 bg-muted/30 rounded-lg border">
            <p className="text-sm text-muted-foreground mb-2">
              Data bersumber dari{" "}
              <a
                href="https://data.bmkg.go.id/gempabumi"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline font-medium"
              >
                BMKG (Badan Meteorologi, Klimatologi, dan Geofisika)
              </a>
            </p>
            <p className="text-xs text-muted-foreground">
              Website ini menyediakan informasi gempa bumi real-time untuk Indonesia
            </p>
          </div>
        </footer>
      </main>
    </div>
  )
}
