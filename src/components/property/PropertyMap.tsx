import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default marker icons (Leaflet's default uses asset paths that break in bundlers)
const icon = L.divIcon({
  className: "",
  html: `<div style="width:28px;height:28px;border-radius:9999px;background:linear-gradient(135deg,oklch(0.65 0.22 270),oklch(0.78 0.18 200));box-shadow:0 0 0 4px rgba(99,102,241,0.25),0 8px 24px rgba(0,0,0,0.35);display:grid;place-items:center;color:white;font-size:12px;font-weight:700;">📍</div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

export function PropertyMap({
  lat,
  lng,
  title,
  height = 320,
}: {
  lat: number;
  lng: number;
  title?: string;
  height?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const map = L.map(ref.current, {
      center: [lat, lng],
      zoom: 14,
      scrollWheelZoom: false,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution: "© OpenStreetMap © CARTO",
      maxZoom: 19,
    }).addTo(map);

    L.marker([lat, lng], { icon }).addTo(map).bindPopup(title ?? "");

    return () => {
      map.remove();
    };
  }, [lat, lng, title]);

  return (
    <div
      ref={ref}
      style={{ height }}
      className="w-full rounded-2xl overflow-hidden border border-border/60"
    />
  );
}
