import { NextResponse } from "next/server"

export async function GET() {
  const jsCode = `
(function() {
  // Create widget container
  const container = document.getElementById('earthquake-widget');
  if (!container) {
    console.error('Element with id "earthquake-widget" not found');
    return;
  }

  // Set container styles
  container.style.fontFamily = 'system-ui, -apple-system, sans-serif';
  container.style.maxWidth = '400px';
  container.style.margin = '0 auto';

  // Create iframe
  const iframe = document.createElement('iframe');
  iframe.src = '${process.env.NEXT_PUBLIC_SITE_URL || "https://your-domain.com"}/embed/widget';
  iframe.style.width = '100%';
  iframe.style.height = '400px';
  iframe.style.border = 'none';
  iframe.style.borderRadius = '8px';
  iframe.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
  
  // Add iframe to container
  container.appendChild(iframe);

  // Add attribution
  const attribution = document.createElement('div');
  attribution.innerHTML = '<p style="text-align: center; font-size: 12px; color: #666; margin-top: 8px;">Data gempa dari <strong>BMKG Indonesia</strong></p>';
  container.appendChild(attribution);
})();
`

  return new NextResponse(jsCode, {
    headers: {
      "Content-Type": "application/javascript",
      "Cache-Control": "public, max-age=3600", // Cache for 1 hour
    },
  })
}
