"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, LayerGroup, Marker } from "leaflet";
import "leaflet/dist/leaflet.css";
import { t } from "@/lib/i18n";
import { escapeHtml } from "@/lib/text";
import { cn } from "@/lib/utils";
import type { Category, Status } from "@/lib/types";

export type MapMarker = {
  lat: number;
  lng: number;
  reference: string;
  label: string;
  area: string;
  hotspot?: boolean;
  status?: Status;
  category?: Category;
};

type Props = {
  lat: number;
  lng: number;
  recenterToken?: number;
  markers?: MapMarker[];
  draggable?: boolean;
  onMove?: (lat: number, lng: number) => void;
  fit?: boolean;
  className?: string;
  label: string;
};

const statusColor: Record<Status, string> = {
  received: "#b45309",
  under_review: "#c2410c",
  assigned: "#0369a1",
  in_progress: "#0f766e",
  resolved: "#0e6b52",
  rejected: "#9f1239",
};

export function MapView({
  lat,
  lng,
  recenterToken = 0,
  markers = [],
  draggable = false,
  onMove,
  fit = false,
  className,
  label,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const groupRef = useRef<LayerGroup | null>(null);
  const pinRef = useRef<Marker | null>(null);
  const pointRef = useRef({ lat, lng });
  const onMoveRef = useRef(onMove);
  const [ready, setReady] = useState(0);
  pointRef.current = { lat, lng };
  onMoveRef.current = onMove;

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    let map: LeafletMap | null = null;
    let cancelled = false;

    (async () => {
      const mod = await import("leaflet");
      if (cancelled || !element) return;
      const L = mod.default;
      if ((element as HTMLElement & { _leaflet_id?: number })._leaflet_id) return;
      map = L.map(element, { scrollWheelZoom: false, zoomControl: true }).setView(
        [pointRef.current.lat, pointRef.current.lng],
        draggable ? 13 : 12,
      );
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);
      groupRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
      if (draggable) {
        const icon = L.divIcon({
          className: "cw-pin-wrap",
          html: '<span class="cw-pin"></span>',
          iconSize: [18, 18],
          iconAnchor: [9, 18],
        });
        const pin = L.marker([pointRef.current.lat, pointRef.current.lng], {
          icon,
          draggable: true,
        }).addTo(map);
        pin.on("dragend", () => {
          const next = pin.getLatLng();
          onMoveRef.current?.(next.lat, next.lng);
        });
        map.on("click", (event) => {
          pin.setLatLng(event.latlng);
          onMoveRef.current?.(event.latlng.lat, event.latlng.lng);
        });
        pinRef.current = pin;
      }
      setReady((value) => value + 1);
    })();

    return () => {
      cancelled = true;
      map?.remove();
      mapRef.current = null;
      groupRef.current = null;
      pinRef.current = null;
    };
  }, [draggable]);

  useEffect(() => {
    const map = mapRef.current;
    const pin = pinRef.current;
    if (!map || !pin || !draggable) return;
    const point = pointRef.current;
    pin.setLatLng([point.lat, point.lng]);
    map.setView([point.lat, point.lng], recenterToken === 0 ? 13 : 16);
  }, [recenterToken, draggable, ready]);

  useEffect(() => {
    const map = mapRef.current;
    const group = groupRef.current;
    if (!map || !group || draggable) return;
    let cancelled = false;
    (async () => {
      const mod = await import("leaflet");
      if (cancelled) return;
      const L = mod.default;
      group.clearLayers();
      const points: [number, number][] = [];
      for (const marker of markers) {
        const color = marker.hotspot
          ? "#b8612d"
          : marker.status
            ? statusColor[marker.status]
            : "#0e6b52";
        const circle = L.circleMarker([marker.lat, marker.lng], {
          radius: marker.hotspot ? 11 : 8,
          color: "#ffffff",
          weight: 2,
          fillColor: color,
          fillOpacity: 0.95,
        });
        const popup = `<strong><a href="/track/${escapeHtml(marker.reference)}">${escapeHtml(marker.reference)}</a></strong><br>${escapeHtml(marker.label)}<br>${escapeHtml(marker.area)}`;
        circle.bindPopup(popup);
        circle.addTo(group);
        points.push([marker.lat, marker.lng]);
      }
      if (fit && points.length > 1) {
        map.fitBounds(points, { padding: [24, 24], maxZoom: 14 });
      } else if (points.length === 1) {
        map.setView(points[0], 15);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [markers, fit, draggable, ready]);

  return (
    <div className={cn("relative z-0 overflow-hidden rounded-xl ring-1 ring-foreground/10", className)}>
      <div ref={containerRef} className="h-full w-full" role="region" aria-label={label} />
      <noscript>
        <p className="p-3 text-sm">{t("dashboard.mapLabel")}</p>
      </noscript>
    </div>
  );
}
