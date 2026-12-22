"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

/* Next.js bundling hides import.meta.url, so MapLibre cannot find its worker. */
maplibregl.setWorkerUrl("/maplibre-gl-worker.mjs");

export interface LeadFeatureCollection {
  type: "FeatureCollection";
  features: Array<{
    type: "Feature";
    geometry: { type: "Point"; coordinates: [number, number] | number[] };
    properties: {
      id: string;
      name: string;
      city: string | null;
      status: string;
      score: number | null;
    };
  }>;
}

/* Free OSM raster style — no API key required (spec §9: MapLibre + OSM). */
const OSM_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution: "© OpenStreetMap contributors",
    },
  },
  layers: [{ id: "osm", type: "raster", source: "osm" }],
};

/* Popup content built with safe DOM methods only (no innerHTML). */
function buildPopupContent(
  props: { id: string; name: string; city: string | null; score: number | null },
  onOpen: () => void
) {
  const el = document.createElement("div");
  el.style.cursor = "pointer";
  const title = document.createElement("strong");
  title.textContent = props.name;
  el.appendChild(title);
  if (props.city) {
    const city = document.createElement("div");
    city.textContent = props.city;
    el.appendChild(city);
  }
  if (props.score != null) {
    const score = document.createElement("div");
    score.textContent = `Score: ${props.score}/100`;
    el.appendChild(score);
  }
  el.onclick = onOpen;
  return el;
}

export function LeadsMap({ data }: { data: LeadFeatureCollection }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!containerRef.current) return;

    const first = data.features[0]?.geometry.coordinates;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: OSM_STYLE,
      center: first ? [first[0], first[1]] : [9.19, 45.46], // default: Milano
      zoom: first ? 9 : 5,
      attributionControl: { compact: true },
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }));

    map.on("load", () => {
      map.addSource("leads", {
        type: "geojson",
        data: data as GeoJSON.FeatureCollection,
        cluster: true,
        clusterMaxZoom: 13,
        clusterRadius: 48,
      });

      map.addLayer({
        id: "clusters",
        type: "circle",
        source: "leads",
        filter: ["has", "point_count"],
        paint: {
          "circle-color": "#7c3aed",
          "circle-opacity": 0.85,
          "circle-radius": ["step", ["get", "point_count"], 16, 10, 20, 50, 26],
        },
      });
      map.addLayer({
        id: "cluster-count",
        type: "symbol",
        source: "leads",
        filter: ["has", "point_count"],
        layout: {
          "text-field": "{point_count_abbreviated}",
          "text-size": 12,
        },
        paint: { "text-color": "#ffffff" },
      });
      map.addLayer({
        id: "lead-point",
        type: "circle",
        source: "leads",
        filter: ["!", ["has", "point_count"]],
        paint: {
          "circle-color": [
            "case",
            ["==", ["get", "status"], "qualified"],
            "#16a34a",
            "#8b5cf6",
          ],
          "circle-radius": 7,
          "circle-stroke-width": 2,
          "circle-stroke-color": "#ffffff",
        },
      });

      map.on("click", "clusters", async (e) => {
        const features = map.queryRenderedFeatures(e.point, { layers: ["clusters"] });
        if (!features[0]?.properties) return;
        const clusterId = features[0].properties.cluster_id as number;
        const source = map.getSource("leads") as maplibregl.GeoJSONSource;
        const zoom = await source.getClusterExpansionZoom(clusterId);
        map.easeTo({
          center: (features[0].geometry as GeoJSON.Point).coordinates as [number, number],
          zoom,
        });
      });

      map.on("click", "lead-point", (e) => {
        const f = e.features?.[0];
        if (!f) return;
        const props = f.properties as {
          id: string;
          name: string;
          city: string | null;
          score: number | null;
        };
        const content = buildPopupContent(props, () =>
          router.push(`/app/leads/${props.id}`)
        );
        new maplibregl.Popup({ offset: 12 })
          .setLngLat((f.geometry as GeoJSON.Point).coordinates as [number, number])
          .setDOMContent(content)
          .addTo(map);
      });

      for (const layer of ["clusters", "lead-point"]) {
        map.on("mouseenter", layer, () => (map.getCanvas().style.cursor = "pointer"));
        map.on("mouseleave", layer, () => (map.getCanvas().style.cursor = ""));
      }
    });

    return () => map.remove();
  }, [data, router]);

  return <div ref={containerRef} className="h-96 w-full rounded-xl2" />;
}
