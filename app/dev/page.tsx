"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Copy, ExternalLink, Code, Zap } from "lucide-react"

export default function DeveloperPage() {
  const [copiedWidget, setCopiedWidget] = useState<string | null>(null)

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== "undefined" ? window.location.origin : "")

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text)
    setCopiedWidget(type)
    setTimeout(() => setCopiedWidget(null), 2000)
  }

  const embedCode = `<iframe 
  src="${baseUrl}/embed/widget" 
  width="100%" 
  height="400" 
  frameborder="0"
  style="border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
</iframe>`

  const jsWidgetCode = `<div id="earthquake-widget"></div>
<script>
  (function() {
    const script = document.createElement('script');
    script.src = '${baseUrl}/embed/widget.js';
    script.async = true;
    document.head.appendChild(script);
  })();
</script>`

  const apiExample = `// Mengambil data gempa terbaru
fetch('${baseUrl}/api/earthquake/latest')
  .then(response => response.json())
  .then(data => {
    console.log('Gempa terbaru:', data);
    // Data source: BMKG (Badan Meteorologi, Klimatologi, dan Geofisika)
  });

// Mengambil data gempa yang dirasakan
fetch('${baseUrl}/api/earthquake/recent')
  .then(response => response.json())
  .then(data => {
    console.log('Gempa terkini:', data);
    // Data source: BMKG (Badan Meteorologi, Klimatologi, dan Geofisika)
  });`

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 p-4">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-2">
            <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
              <Code className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Developer API</h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Integrasikan data gempa bumi real-time dari BMKG ke dalam website atau aplikasi Anda
          </p>
          <Badge variant="secondary" className="bg-red-100 text-red-800">
            Data Source: BMKG Indonesia
          </Badge>
        </div>

        {/* API Endpoints */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-red-600" />
              API Endpoints
            </CardTitle>
            <CardDescription>Akses data gempa bumi real-time melalui REST API kami</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2">Gempa Terbaru</h3>
                <code className="text-sm text-red-600 bg-white px-2 py-1 rounded">GET /api/earthquake/latest</code>
                <p className="text-sm text-gray-600 mt-2">
                  Mengambil data gempa bumi terbaru yang terjadi di Indonesia
                </p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2">Gempa yang Dirasakan</h3>
                <code className="text-sm text-red-600 bg-white px-2 py-1 rounded">GET /api/earthquake/recent</code>
                <p className="text-sm text-gray-600 mt-2">Mengambil 10 data gempa yang dirasakan masyarakat terbaru</p>
              </div>
            </div>

            <div className="bg-gray-900 rounded-lg p-4 relative">
              <Button
                size="sm"
                variant="ghost"
                className="absolute top-2 right-2 text-gray-400 hover:text-white"
                onClick={() => copyToClipboard(apiExample, "api")}
              >
                {copiedWidget === "api" ? "Copied!" : <Copy className="w-4 h-4" />}
              </Button>
              <pre className="text-green-400 text-sm overflow-x-auto">
                <code>{apiExample}</code>
              </pre>
            </div>
          </CardContent>
        </Card>

        {/* Embed Widgets */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* iframe Widget */}
          <Card>
            <CardHeader>
              <CardTitle>iframe Widget</CardTitle>
              <CardDescription>Embed widget gempa menggunakan iframe (paling mudah)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-gray-900 rounded-lg p-4 relative">
                <Button
                  size="sm"
                  variant="ghost"
                  className="absolute top-2 right-2 text-gray-400 hover:text-white"
                  onClick={() => copyToClipboard(embedCode, "iframe")}
                >
                  {copiedWidget === "iframe" ? "Copied!" : <Copy className="w-4 h-4" />}
                </Button>
                <pre className="text-green-400 text-sm overflow-x-auto">
                  <code>{embedCode}</code>
                </pre>
              </div>
              <Button
                variant="outline"
                className="w-full bg-transparent"
                onClick={() => window.open("/embed/widget", "_blank")}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Preview Widget
              </Button>
            </CardContent>
          </Card>

          {/* JavaScript Widget */}
          <Card>
            <CardHeader>
              <CardTitle>JavaScript Widget</CardTitle>
              <CardDescription>Widget yang lebih fleksibel dengan JavaScript</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-gray-900 rounded-lg p-4 relative">
                <Button
                  size="sm"
                  variant="ghost"
                  className="absolute top-2 right-2 text-gray-400 hover:text-white"
                  onClick={() => copyToClipboard(jsWidgetCode, "js")}
                >
                  {copiedWidget === "js" ? "Copied!" : <Copy className="w-4 h-4" />}
                </Button>
                <pre className="text-green-400 text-sm overflow-x-auto">
                  <code>{jsWidgetCode}</code>
                </pre>
              </div>
              <div className="text-sm text-gray-600 space-y-2">
                <p>• Responsif dan dapat dikustomisasi</p>
                <p>• Update otomatis setiap 5 menit</p>
                <p>• Ringan dan cepat loading</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Terms & Attribution */}
        <Card className="border-red-200">
          <CardHeader>
            <CardTitle className="text-red-800">Syarat Penggunaan & Atribusi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-red-50 p-4 rounded-lg">
              <h3 className="font-semibold text-red-800 mb-2">Wajib Mencantumkan Sumber:</h3>
              <p className="text-red-700 text-sm">
                "Data gempa bumi dari BMKG (Badan Meteorologi, Klimatologi, dan Geofisika) Indonesia"
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Diperbolehkan:</h4>
                <ul className="space-y-1">
                  <li>• Penggunaan untuk website/aplikasi</li>
                  <li>• Modifikasi tampilan widget</li>
                  <li>• Penggunaan komersial</li>
                  <li>• Caching data (maksimal 5 menit)</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Tidak Diperbolehkan:</h4>
                <ul className="space-y-1">
                  <li>• Menghapus atribusi BMKG</li>
                  <li>• Menjual data secara terpisah</li>
                  <li>• Mengklaim sebagai data sendiri</li>
                  <li>• Rate limiting berlebihan</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-gray-500 py-8">
          <p>Data gempa bumi disediakan oleh BMKG Indonesia • API dikembangkan untuk kepentingan publik</p>
        </div>
      </div>
    </div>
  )
}
