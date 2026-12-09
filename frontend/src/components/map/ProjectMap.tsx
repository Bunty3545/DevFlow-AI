'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getProjectImage } from '../../utils/projectImages';
import { LINEAR_CORRIDORS, LinearCorridor } from '../../data/linearCorridors';
import { SAMPLE_FIELD_SURVEYS } from '../../utils/exifVerifier';

// Custom colored SVG pin markers for risk levels
const createCustomIcon = (color: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" width="32" height="32" stroke="#ffffff" stroke-width="1.5"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>`;
  return L.divIcon({
    html: svg,
    className: 'custom-leaflet-marker',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
  });
};

const createWaypointIcon = (status: 'Completed' | 'In Progress' | 'Delayed') => {
  const color = status === 'Completed' ? '#10B981' : status === 'In Progress' ? '#3B82F6' : '#EF4444';
  const html = `<div style="background-color: ${color}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 6px rgba(0,0,0,0.4);"></div>`;
  return L.divIcon({
    html,
    className: 'custom-waypoint-marker',
    iconSize: [12, 12],
    iconAnchor: [6, 6],
    popupAnchor: [0, -8]
  });
};

const createCameraIcon = (isSpoofed: boolean) => {
  const bg = isSpoofed ? '#EF4444' : '#6366F1';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${bg}" width="28" height="28" stroke="#ffffff" stroke-width="1.5"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4" fill="#ffffff"/></svg>`;
  return L.divIcon({
    html: svg,
    className: 'custom-camera-marker',
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -28]
  });
};

const icons: Record<string, L.DivIcon> = {
  Low: createCustomIcon('#10B981'),
  Medium: createCustomIcon('#F59E0B'),
  High: createCustomIcon('#F97316'),
  Critical: createCustomIcon('#EF4444')
};

interface ProjectMapProps {
  projects: any[];
  selectedCorridorId?: string | null;
  onSelectCorridor?: (corridor: LinearCorridor | null) => void;
  showCorridors?: boolean;
  showPins?: boolean;
  showWaypoints?: boolean;
  showFieldPhotos?: boolean;
  mapLayer?: 'osm' | 'satellite';
}

export default function ProjectMap({
  projects,
  selectedCorridorId,
  onSelectCorridor,
  showCorridors = true,
  showPins = true,
  showWaypoints = true,
  showFieldPhotos = true,
  mapLayer = 'osm'
}: ProjectMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const osmTileLayerRef = useRef<L.TileLayer | null>(null);
  const satTileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const corridorsLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const waypointsLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const photosLayerGroupRef = useRef<L.LayerGroup | null>(null);

  // 1. Initialize Leaflet Map
  useEffect(() => {
    if (!mapRef.current) return;

    if (!leafletMapRef.current) {
      // Default center: Central India (approx. Nagpur / MP)
      const map = L.map(mapRef.current, {
        zoomControl: true,
        attributionControl: true
      }).setView([22.5937, 78.9629], 5);

      // OpenStreetMap Layer
      const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      });

      // Esri Satellite Layer (High-Resolution Aerial Orthomosaic)
      const satLayer = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
        }
      );

      osmTileLayerRef.current = osmLayer;
      satTileLayerRef.current = satLayer;

      // Add default layer
      osmLayer.addTo(map);

      // Initialize Layer Groups
      markersLayerGroupRef.current = L.layerGroup().addTo(map);
      corridorsLayerGroupRef.current = L.layerGroup().addTo(map);
      waypointsLayerGroupRef.current = L.layerGroup().addTo(map);
      photosLayerGroupRef.current = L.layerGroup().addTo(map);

      leafletMapRef.current = map;
    }
  }, []);

  // 2. Switch Base Tile Layer (Standard OSM vs High-Res Satellite)
  useEffect(() => {
    const map = leafletMapRef.current;
    const osmLayer = osmTileLayerRef.current;
    const satLayer = satTileLayerRef.current;
    if (!map || !osmLayer || !satLayer) return;

    if (mapLayer === 'satellite') {
      if (map.hasLayer(osmLayer)) map.removeLayer(osmLayer);
      if (!map.hasLayer(satLayer)) satLayer.addTo(map);
    } else {
      if (map.hasLayer(satLayer)) map.removeLayer(satLayer);
      if (!map.hasLayer(osmLayer)) osmLayer.addTo(map);
    }
  }, [mapLayer]);

  // 3. Render Project Pins
  useEffect(() => {
    const markersGroup = markersLayerGroupRef.current;
    const map = leafletMapRef.current;
    if (!markersGroup || !map) return;

    markersGroup.clearLayers();

    if (!showPins) return;

    projects.forEach((p) => {
      if (!p.latitude || !p.longitude) return;

      const icon = icons[p.riskLevel] || icons['Low'];
      const marker = L.marker([p.latitude, p.longitude], { icon });

      const imageUrl = getProjectImage(p);

      const popupContent = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 11px; width: 250px; color: #0f172a; padding: 2px;">
          <div style="position: relative; height: 120px; border-radius: 8px; overflow: hidden; margin-bottom: 8px; background: #0f172a;">
            <img src="${imageUrl}" alt="${p.name}" style="width: 100%; height: 100%; object-fit: cover; display: block;" onerror="this.src='https://images.unsplash.com/photo-1545459720-aac8509eb02c?auto=format&fit=crop&w=800&q=80'" />
            <div style="position: absolute; bottom: 6px; left: 6px; background: rgba(15,23,42,0.85); color: #ffffff; padding: 3px 8px; border-radius: 5px; font-size: 10px; font-weight: bold; backdrop-filter: blur(4px);">
              📍 ${p.district}, ${p.state}
            </div>
            <div style="position: absolute; top: 6px; right: 6px; background: ${
              p.riskLevel === 'Critical' ? '#ef4444' : p.riskLevel === 'High' ? '#f97316' : '#10b981'
            }; color: #ffffff; padding: 2px 6px; border-radius: 4px; font-size: 9px; font-weight: bold;">
              ${p.riskLevel} (${p.riskScore}/100)
            </div>
          </div>
          
          <div style="font-family: monospace; font-size: 9px; font-weight: bold; color: #64748b; margin-bottom: 2px;">
            ${p.projectId} • ${p.sector}
          </div>
          <h4 style="font-weight: bold; font-size: 12px; margin: 0 0 4px 0; color: #0f172a; line-height: 1.3;">${p.name}</h4>
          
          <div style="background: #f8fafc; border-radius: 6px; padding: 6px 8px; margin: 6px 0; border: 1px solid #e2e8f0; line-height: 1.6;">
            <div><strong>Approved:</strong> ₹${Number(p.approvedCost).toLocaleString('en-IN')} Cr</div>
            <div><strong>Actual Progress:</strong> <span style="color: #2563eb; font-weight: bold;">${p.actualProgress}%</span> (Target: ${p.plannedProgress}%)</div>
            <div><strong>Agency:</strong> ${p.implementingAgency}</div>
          </div>

          <div style="display: flex; gap: 6px; margin-top: 8px;">
            <a href="/monitoring?projectId=${p.projectId}" style="flex: 1; text-align: center; background: #0f172a; color: #ffffff; text-decoration: none; padding: 6px 8px; border-radius: 6px; font-weight: 600; font-size: 10px;">Monitor Live ⏱️</a>
            <a href="/projects/${p.projectId}" style="flex: 1; text-align: center; background: #2563eb; color: #ffffff; text-decoration: none; padding: 6px 8px; border-radius: 6px; font-weight: 600; font-size: 10px;">360 Dossier &rarr;</a>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent);
      markersGroup.addLayer(marker);
    });
  }, [projects, showPins]);

  // 4. Render Linear Corridors (GeoJSON Polylines) and Waypoints
  useEffect(() => {
    const corridorsGroup = corridorsLayerGroupRef.current;
    const waypointsGroup = waypointsLayerGroupRef.current;
    const map = leafletMapRef.current;
    if (!corridorsGroup || !waypointsGroup || !map) return;

    corridorsGroup.clearLayers();
    waypointsGroup.clearLayers();

    if (!showCorridors) return;

    LINEAR_CORRIDORS.forEach((corridor) => {
      const isSelected = selectedCorridorId === corridor.corridorId || selectedCorridorId === corridor.projectId;

      // Outer Halo
      const haloPolyline = L.polyline(corridor.coordinates, {
        color: isSelected ? '#38BDF8' : '#FFFFFF',
        weight: isSelected ? 9 : 7,
        opacity: isSelected ? 0.9 : 0.65,
        lineCap: 'round',
        lineJoin: 'round'
      });
      corridorsGroup.addLayer(haloPolyline);

      // Core Polyline
      const corePolyline = L.polyline(corridor.coordinates, {
        color: corridor.color,
        weight: isSelected ? 6 : 4.5,
        opacity: 0.95,
        dashArray: corridor.riskLevel === 'Critical' ? '8, 6' : undefined,
        lineCap: 'round',
        lineJoin: 'round'
      });

      const percentComplete = Math.round((corridor.completedLengthKm / corridor.totalLengthKm) * 100);
      const popupContent = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 11px; width: 280px; color: #0f172a; padding: 2px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
            <span style="font-family: monospace; font-size: 9px; font-weight: bold; background: #e0e7ff; color: #3730a3; padding: 2px 6px; border-radius: 4px;">
              ${corridor.type}
            </span>
            <span style="font-size: 9px; font-weight: bold; background: ${corridor.color}; color: #ffffff; padding: 2px 6px; border-radius: 4px;">
              ${corridor.riskLevel} (${corridor.riskScore}/100)
            </span>
          </div>

          <h3 style="font-size: 13px; font-weight: bold; margin: 4px 0 6px 0; color: #0f172a; line-height: 1.3;">
            ${corridor.corridorName}
          </h3>

          <p style="font-size: 10px; color: #64748b; line-height: 1.4; margin-bottom: 8px;">
            ${corridor.overview}
          </p>

          <div style="background: #f8fafc; border-radius: 6px; padding: 8px; border: 1px solid #e2e8f0; margin-bottom: 8px; font-size: 10px; line-height: 1.6;">
            <div style="display: flex; justify-content: space-between; font-weight: bold; margin-bottom: 4px;">
              <span>Total Alignment Length:</span>
              <span style="font-family: monospace; color: #2563eb;">${corridor.totalLengthKm} km</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span>Commissioned / Completed:</span>
              <span style="font-family: monospace; color: #10b981; font-weight: bold;">${corridor.completedLengthKm} km (${percentComplete}%)</span>
            </div>
            
            <div style="background: #e2e8f0; height: 6px; border-radius: 3px; overflow: hidden; margin-top: 4px;">
              <div style="background: ${corridor.color}; width: ${percentComplete}%; height: 100%;"></div>
            </div>

            <div style="margin-top: 6px; font-size: 9px; color: #64748b;">
              <strong>Agency:</strong> ${corridor.implementingAgency}
            </div>
          </div>

          <div style="display: flex; gap: 6px;">
            <a href="/projects/${corridor.projectId}" style="flex: 1; text-align: center; background: #2563eb; color: #ffffff; text-decoration: none; padding: 6px 8px; border-radius: 6px; font-weight: 600; font-size: 10px;">
              View Corridor Dossier &rarr;
            </a>
          </div>
        </div>
      `;

      corePolyline.bindPopup(popupContent);

      corePolyline.on('click', () => {
        if (onSelectCorridor) {
          onSelectCorridor(corridor);
        }
      });

      corridorsGroup.addLayer(corePolyline);

      // Waypoints
      if (showWaypoints && corridor.waypoints) {
        corridor.waypoints.forEach((wp) => {
          const wpMarker = L.marker([wp.latitude, wp.longitude], {
            icon: createWaypointIcon(wp.status)
          });

          const wpPopup = `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 11px; width: 200px; color: #0f172a;">
              <div style="font-weight: bold; color: #0f172a; margin-bottom: 2px;">📍 ${wp.name}</div>
              <div style="font-size: 10px; color: #64748b; font-family: monospace;">${wp.chainage}</div>
              <div style="margin-top: 4px; display: inline-block; font-size: 9px; font-weight: bold; padding: 1px 6px; border-radius: 4px; background: ${
                wp.status === 'Completed' ? '#dcfce7; color: #166534;' : wp.status === 'In Progress' ? '#dbeafe; color: #1e40af;' : '#fee2e2; color: #991b1b;'
              }">
                ${wp.status}
              </div>
              ${wp.notes ? `<p style="font-size: 10px; color: #475569; margin-top: 4px;">${wp.notes}</p>` : ''}
            </div>
          `;
          wpMarker.bindPopup(wpPopup);
          waypointsGroup.addLayer(wpMarker);
        });
      }
    });
  }, [showCorridors, showWaypoints, selectedCorridorId, onSelectCorridor]);

  // 5. Render Geo-Verified Field Photos & Drone Surveys
  useEffect(() => {
    const photosGroup = photosLayerGroupRef.current;
    const map = leafletMapRef.current;
    if (!photosGroup || !map) return;

    photosGroup.clearLayers();

    if (!showFieldPhotos) return;

    SAMPLE_FIELD_SURVEYS.forEach((survey) => {
      const marker = L.marker([survey.latitude, survey.longitude], {
        icon: createCameraIcon(survey.isSpoofed)
      });

      const popupContent = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 11px; width: 260px; color: #0f172a; padding: 2px;">
          <div style="position: relative; height: 130px; border-radius: 8px; overflow: hidden; margin-bottom: 6px; background: #0f172a;">
            <img src="${survey.imageUrl}" alt="${survey.title}" style="width: 100%; height: 100%; object-fit: cover; display: block;" onerror="this.src='https://images.unsplash.com/photo-1545459720-aac8509eb02c?auto=format&fit=crop&w=800&q=80'" />
            <div style="position: absolute; top: 6px; right: 6px; background: ${
              survey.isSpoofed ? '#ef4444' : '#10b981'
            }; color: #ffffff; padding: 2px 6px; border-radius: 4px; font-size: 9px; font-weight: bold;">
              ${survey.isSpoofed ? '🚨 FRAUD ALERT' : '✅ GEO-VERIFIED'}
            </div>
            <div style="position: absolute; bottom: 6px; left: 6px; background: rgba(15,23,42,0.85); color: #ffffff; padding: 2px 6px; border-radius: 4px; font-size: 9px; font-weight: bold; backdrop-filter: blur(4px);">
              🚁 ${survey.sourceType}
            </div>
          </div>

          <h4 style="font-weight: bold; font-size: 11px; margin: 0 0 4px 0; color: #0f172a; line-height: 1.3;">${survey.title}</h4>
          
          <div style="background: #f8fafc; border-radius: 6px; padding: 6px 8px; margin: 6px 0; border: 1px solid #e2e8f0; font-size: 10px; line-height: 1.6;">
            <div><strong>Project:</strong> ${survey.projectName}</div>
            <div><strong>Geotag:</strong> <span style="font-family: monospace;">${survey.latitude.toFixed(4)}°N, ${survey.longitude.toFixed(4)}°E</span></div>
            <div><strong>Device:</strong> ${survey.device}</div>
            <div><strong>Captured:</strong> ${new Date(survey.timestamp).toLocaleDateString('en-IN')}</div>
            ${survey.notes ? `<div style="color: #64748b; font-size: 9px; margin-top: 2px;">${survey.notes}</div>` : ''}
          </div>

          <a href="/monitoring" style="display: block; text-align: center; background: #0f172a; color: #ffffff; text-decoration: none; padding: 5px; border-radius: 6px; font-weight: 600; font-size: 10px;">
            Audit in Monitoring Portal &rarr;
          </a>
        </div>
      `;

      marker.bindPopup(popupContent);
      photosGroup.addLayer(marker);
    });
  }, [showFieldPhotos]);

  // 6. Fly to selected corridor when selectedCorridorId changes
  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map || !selectedCorridorId) return;

    const targetCorridor = LINEAR_CORRIDORS.find(
      (c) => c.corridorId === selectedCorridorId || c.projectId === selectedCorridorId
    );

    if (targetCorridor && targetCorridor.coordinates.length > 0) {
      const bounds = L.latLngBounds(targetCorridor.coordinates);
      map.fitBounds(bounds, {
        padding: [60, 60],
        maxZoom: 12,
        animate: true,
        duration: 1.2
      });
    }
  }, [selectedCorridorId]);

  return (
    <div
      ref={mapRef}
      className="h-[640px] w-full rounded-2xl overflow-hidden border border-gov-border dark:border-gov-darkBorder shadow-sm relative z-0"
    />
  );
}
