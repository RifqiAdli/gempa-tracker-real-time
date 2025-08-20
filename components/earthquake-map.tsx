"use client"

import { useEffect, useRef, useState, useCallback } from "react"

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

interface EarthquakeMapProps {
  earthquakeData?: EarthquakeData | null
  recentEarthquakes?: EarthquakeData[]
  className?: string
}

interface UserLocation {
  lat: number
  lng: number
  accuracy?: number
}

interface NearestEarthquake {
  earthquake: EarthquakeData
  distance: number
  riskLevel: 'safe' | 'low' | 'medium' | 'high'
  riskColor: string
  riskText: string
}

export default function EarthquakeMap({ earthquakeData, recentEarthquakes = [], className }: EarthquakeMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)
  const LeafletRef = useRef<any>(null)
  const markersGroupRef = useRef<any>(null)
  const userMarkerRef = useRef<any>(null)
  
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null)
  const [locationError, setLocationError] = useState<string | null>(null)
  const [locationLoading, setLocationLoading] = useState(false)
  const [nearestEarthquake, setNearestEarthquake] = useState<NearestEarthquake | null>(null)

  // Calculate distance between two coordinates (Haversine formula)
  const calculateDistance = useCallback((lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371 // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLon = (lon2 - lon1) * Math.PI / 180
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
    return R * c
  }, [])

  // Determine risk level based on distance and magnitude
  const getRiskLevel = useCallback((distance: number, magnitude: number): NearestEarthquake['riskLevel'] => {
    const mag = parseFloat(magnitude.toString())
    
    if (distance > 500) return 'safe'
    if (distance > 200 && mag < 5.0) return 'safe'
    if (distance > 100 && mag < 6.0) return 'low'
    if (distance > 50 && mag < 7.0) return 'low'
    if (distance > 100 || mag < 6.0) return 'medium'
    return 'high'
  }, [])

  // Get risk color and text
  const getRiskInfo = useCallback((riskLevel: NearestEarthquake['riskLevel']) => {
    switch (riskLevel) {
      case 'safe':
        return { color: '#10b981', text: 'AMAN' }
      case 'low':
        return { color: '#f59e0b', text: 'RISIKO RENDAH' }
      case 'medium':
        return { color: '#f97316', text: 'RISIKO SEDANG' }
      case 'high':
        return { color: '#ef4444', text: 'RISIKO TINGGI' }
    }
  }, [])

  // Get user location
  const getUserLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation tidak didukung browser ini")
      return
    }

    setLocationLoading(true)
    setLocationError(null)

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy
        }
        setUserLocation(location)
        setLocationLoading(false)
      },
      (error) => {
        let errorMessage = "Gagal mendapatkan lokasi"
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Izin lokasi ditolak. Silakan aktifkan lokasi di browser."
            break
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Informasi lokasi tidak tersedia."
            break
          case error.TIMEOUT:
            errorMessage = "Permintaan lokasi timeout."
            break
        }
        setLocationError(errorMessage)
        setLocationLoading(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }
    )
  }, [])

  // Parse coordinate helper
  const parseCoordinate = useCallback((coord: string, type: "lat" | "lng"): number | null => {
    if (!coord) return null
    
    let cleanCoord = coord.toString().trim()
    cleanCoord = cleanCoord.replace(/[°'"NSEW\s]/g, "")
    
    if (coord.includes("S") || coord.includes("W")) {
      cleanCoord = "-" + cleanCoord
    }
    
    const parsed = Number.parseFloat(cleanCoord)
    return isNaN(parsed) ? null : parsed
  }, [])

  // Find nearest earthquake to user location
  useEffect(() => {
    if (!userLocation) {
      setNearestEarthquake(null)
      return
    }

    const allEarthquakes = [
      ...(earthquakeData ? [earthquakeData] : []),
      ...recentEarthquakes
    ]

    if (allEarthquakes.length === 0) {
      setNearestEarthquake(null)
      return
    }

    let nearest: NearestEarthquake | null = null
    let minDistance = Infinity

    allEarthquakes.forEach((earthquake) => {
      const lat = parseCoordinate(earthquake.Lintang, "lat")
      const lng = parseCoordinate(earthquake.Bujur, "lng")

      if (lat !== null && lng !== null) {
        const distance = calculateDistance(userLocation.lat, userLocation.lng, lat, lng)
        
        if (distance < minDistance) {
          const magnitude = parseFloat(earthquake.Magnitude.toString())
          const riskLevel = getRiskLevel(distance, magnitude)
          const { color, text } = getRiskInfo(riskLevel)

          nearest = {
            earthquake,
            distance,
            riskLevel,
            riskColor: color,
            riskText: text
          }
          minDistance = distance
        }
      }
    })

    setNearestEarthquake(nearest)
  }, [userLocation, earthquakeData, recentEarthquakes, calculateDistance, getRiskLevel, getRiskInfo, parseCoordinate])

  useEffect(() => {
    if (typeof window === "undefined") return

    const initMap = async () => {
      const L = (await import("leaflet")).default
      LeafletRef.current = L

      delete (L.Icon.Default.prototype as any)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
        iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
        shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
      })

      if (mapRef.current && !mapInstanceRef.current) {
        const map = L.map(mapRef.current).setView([-2.5, 118], 5)

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 18,
        }).addTo(map)

        const markersGroup = L.layerGroup().addTo(map)
        markersGroupRef.current = markersGroup

        mapInstanceRef.current = map
      }
    }

    initMap()

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
        markersGroupRef.current = null
        userMarkerRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (!mapInstanceRef.current || !LeafletRef.current || !markersGroupRef.current) return

    const L = LeafletRef.current

    markersGroupRef.current.clearLayers()

    // Add recent earthquakes markers first
    recentEarthquakes.forEach((earthquake) => {
      const lat = parseCoordinate(earthquake.Lintang, "lat")
      const lng = parseCoordinate(earthquake.Bujur, "lng")

      if (lat !== null && lng !== null && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        const orangeIcon = L.divIcon({
          className: "custom-marker-recent",
          html: `<div style="background-color: #f97316; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3); position: relative; z-index: 100;"></div>`,
          iconSize: [16, 16],
          iconAnchor: [8, 8],
        })

        const marker = L.marker([lat, lng], { 
          icon: orangeIcon,
          zIndexOffset: 100
        })

        marker.bindPopup(`
          <div class="p-3 min-w-[200px]">
            <h3 class="font-bold text-sm text-orange-600 mb-2">📍 Gempa Terkini</h3>
            <div class="space-y-1 text-xs">
              <p><strong>Magnitude:</strong> ${earthquake.Magnitude}</p>
              <p><strong>Lokasi:</strong> ${earthquake.Wilayah}</p>
              <p><strong>Kedalaman:</strong> ${earthquake.Kedalaman}</p>
              <p><strong>Waktu:</strong> ${earthquake.Tanggal} ${earthquake.Jam}</p>
              <p><strong>Koordinat:</strong> ${lat.toFixed(3)}, ${lng.toFixed(3)}</p>
            </div>
          </div>
        `)

        markersGroupRef.current.addLayer(marker)
      }
    })

    // Add latest earthquake marker
    if (earthquakeData) {
      const lat = parseCoordinate(earthquakeData.Lintang, "lat")
      const lng = parseCoordinate(earthquakeData.Bujur, "lng")

      if (lat !== null && lng !== null && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        const redIcon = L.divIcon({
          className: "custom-marker-latest",
          html: `
            <div style="
              background-color: #ef4444; 
              width: 20px; 
              height: 20px; 
              border-radius: 50%; 
              border: 2px solid white; 
              box-shadow: 0 2px 4px rgba(0,0,0,0.3); 
              position: relative;
              z-index: 200;
            "></div>
            <style>
              @keyframes pulse {
                0% { transform: scale(1); opacity: 1; }
                50% { transform: scale(1.2); opacity: 0.7; }
                100% { transform: scale(1); opacity: 1; }
              }
              .custom-marker-latest div {
                animation: pulse 2s infinite;
              }
            </style>
          `,
          iconSize: [20, 20],
          iconAnchor: [10, 10],
        })

        const marker = L.marker([lat, lng], { 
          icon: redIcon,
          zIndexOffset: 200
        })

        marker.bindPopup(`
          <div class="p-3 min-w-[200px]">
            <h3 class="font-bold text-sm text-red-600 mb-2">🚨 Gempa Terbaru</h3>
            <div class="space-y-1 text-xs">
              <p><strong>Magnitude:</strong> ${earthquakeData.Magnitude}</p>
              <p><strong>Lokasi:</strong> ${earthquakeData.Wilayah}</p>
              <p><strong>Kedalaman:</strong> ${earthquakeData.Kedalaman}</p>
              <p><strong>Waktu:</strong> ${earthquakeData.Tanggal} ${earthquakeData.Jam}</p>
              <p><strong>Koordinat:</strong> ${lat.toFixed(3)}, ${lng.toFixed(3)}</p>
            </div>
          </div>
        `)

        markersGroupRef.current.addLayer(marker)

        setTimeout(() => {
          if (mapInstanceRef.current) {
            mapInstanceRef.current.setView([lat, lng], 7, { animate: true })
          }
        }, 100)
      }
    }
  }, [earthquakeData, recentEarthquakes, parseCoordinate])

  // Add user location marker
  useEffect(() => {
    if (!mapInstanceRef.current || !LeafletRef.current || !userLocation) return

    const L = LeafletRef.current

    // Remove existing user marker
    if (userMarkerRef.current) {
      mapInstanceRef.current.removeLayer(userMarkerRef.current)
    }

    // Create user location icon
    const userIcon = L.divIcon({
      className: "user-location-marker",
      html: `
        <div style="
          background-color: #3b82f6; 
          width: 18px; 
          height: 18px; 
          border-radius: 50%; 
          border: 3px solid white; 
          box-shadow: 0 2px 6px rgba(0,0,0,0.4);
          position: relative;
          z-index: 300;
        "></div>
        <div style="
          position: absolute;
          top: -10px;
          left: -10px;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background-color: rgba(59, 130, 246, 0.2);
          border: 2px solid rgba(59, 130, 246, 0.4);
          animation: userPulse 3s infinite;
        "></div>
        <style>
          @keyframes userPulse {
            0% { transform: scale(1); opacity: 1; }
            70% { transform: scale(1.5); opacity: 0.3; }
            100% { transform: scale(1); opacity: 1; }
          }
        </style>
      `,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    })

    const userMarker = L.marker([userLocation.lat, userLocation.lng], { 
      icon: userIcon,
      zIndexOffset: 300
    })

    userMarker.bindPopup(`
      <div class="p-3 min-w-[200px]">
        <h3 class="font-bold text-sm text-blue-600 mb-2">📍 Lokasi Anda</h3>
        <div class="space-y-1 text-xs">
          <p><strong>Koordinat:</strong> ${userLocation.lat.toFixed(6)}, ${userLocation.lng.toFixed(6)}</p>
          ${userLocation.accuracy ? `<p><strong>Akurasi:</strong> ±${Math.round(userLocation.accuracy)}m</p>` : ''}
          ${nearestEarthquake ? `
            <hr class="my-2">
            <p><strong>Gempa Terdekat:</strong> ${nearestEarthquake.distance.toFixed(1)} km</p>
            <p><strong>Status:</strong> <span style="color: ${nearestEarthquake.riskColor}; font-weight: bold;">${nearestEarthquake.riskText}</span></p>
          ` : ''}
        </div>
      </div>
    `)

    mapInstanceRef.current.addLayer(userMarker)
    userMarkerRef.current = userMarker
  }, [userLocation, nearestEarthquake])

  return (
    <div className={className}>
      {/* Location Controls */}
      <div className="mb-4 p-4 bg-gray-50 rounded-lg border">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-800">🎯 Lokasi Saya</h3>
          <button
            onClick={getUserLocation}
            disabled={locationLoading}
            className="px-3 py-1.5 bg-blue-500 text-white rounded-md text-sm font-medium hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {locationLoading ? "🔄 Mencari..." : "📍 Dapatkan Lokasi"}
          </button>
        </div>

        {locationError && (
          <div className="p-3 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm rounded">
            ⚠️ {locationError}
          </div>
        )}

        {userLocation && (
          <div className="space-y-2">
            <div className="text-sm text-gray-600">
              📍 Koordinat: {userLocation.lat.toFixed(6)}, {userLocation.lng.toFixed(6)}
            </div>
            
            {nearestEarthquake && (
              <div className="p-3 rounded-md border-l-4" style={{ 
                backgroundColor: `${nearestEarthquake.riskColor}15`,
                borderLeftColor: nearestEarthquake.riskColor 
              }}>
                <div className="font-medium text-sm" style={{ color: nearestEarthquake.riskColor }}>
                  {nearestEarthquake.riskLevel === 'safe' ? '✅' : 
                   nearestEarthquake.riskLevel === 'low' ? '⚡' : 
                   nearestEarthquake.riskLevel === 'medium' ? '⚠️' : '🚨'} 
                  Status: {nearestEarthquake.riskText}
                </div>
                <div className="text-xs text-gray-600 mt-1">
                  Gempa terdekat: {nearestEarthquake.distance.toFixed(1)} km ({nearestEarthquake.earthquake.Magnitude}M)
                </div>
                <div className="text-xs text-gray-500">
                  {nearestEarthquake.earthquake.Wilayah} • {nearestEarthquake.earthquake.Tanggal}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div ref={mapRef} className="w-full h-full min-h-[300px] rounded-lg overflow-hidden border" />
      
      {/* Map Legend */}
      <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground bg-muted/30 p-2 rounded">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-500 rounded-full border-2 border-white shadow-sm animate-pulse"></div>
          <span className="font-medium">Gempa Terbaru</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-orange-500 rounded-full border-2 border-white shadow-sm"></div>
          <span className="font-medium">Gempa Terkini</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-blue-500 rounded-full border-2 border-white shadow-sm"></div>
          <span className="font-medium">Lokasi Anda</span>
        </div>
      </div>

      {/* Risk Level Legend */}
      <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
        <div className="flex items-center gap-1 p-1.5 rounded" style={{ backgroundColor: '#10b98115' }}>
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span className="text-green-700 font-medium">Aman</span>
        </div>
        <div className="flex items-center gap-1 p-1.5 rounded" style={{ backgroundColor: '#f59e0b15' }}>
          <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
          <span className="text-yellow-700 font-medium">Risiko Rendah</span>
        </div>
        <div className="flex items-center gap-1 p-1.5 rounded" style={{ backgroundColor: '#f9731615' }}>
          <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
          <span className="text-orange-700 font-medium">Risiko Sedang</span>
        </div>
        <div className="flex items-center gap-1 p-1.5 rounded" style={{ backgroundColor: '#ef444415' }}>
          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
          <span className="text-red-700 font-medium">Risiko Tinggi</span>
        </div>
      </div>
    </div>
  )
}