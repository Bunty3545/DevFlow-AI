'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { api } from '../../services/api';
import {
  MapPin,
  Filter,
  Layers,
  Info,
  Building2,
  ExternalLink,
  ArrowRight,
  Plus,
  Route,
  Navigation,
  Globe2,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Compass,
  Train,
  Milestone,
  Camera
} from 'lucide-react';
import { getProjectImage } from '../../utils/projectImages';
import CreateProjectModal from '../../components/projects/CreateProjectModal';
import { LINEAR_CORRIDORS, LinearCorridor } from '../../data/linearCorridors';

const ProjectMap = dynamic(() => import('../../components/map/ProjectMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[600px] w-full items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
      <div className="flex flex-col items-center space-y-2">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
        <p className="text-xs font-semibold text-slate-500">Loading Leaflet OpenStreetMap Engine...</p>
      </div>
    </div>
  )
});

export default function GisMapPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sectorFilter, setSectorFilter] = useState('All');
  const [riskFilter, setRiskFilter] = useState('All');
  const [stateFilter, setStateFilter] = useState('All');
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Linear Corridor & Map Layer States
  const [selectedCorridor, setSelectedCorridor] = useState<LinearCorridor | null>(null);
  const [showCorridors, setShowCorridors] = useState<boolean>(true);
  const [showPins, setShowPins] = useState<boolean>(true);
  const [showWaypoints, setShowWaypoints] = useState<boolean>(true);
  const [showFieldPhotos, setShowFieldPhotos] = useState<boolean>(true);
  const [mapLayer, setMapLayer] = useState<'osm' | 'satellite'>('osm');
  const [corridorTypeFilter, setCorridorTypeFilter] = useState<string>('All');

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await api.getProjects();
      if (res.success) {
        setProjects(res.data);
      }
    } finally {
      setLoading(false);
    }
  };

  const states = ['All', ...Array.from(new Set(projects.map((p) => p.state)))];
  const sectors = ['All', ...Array.from(new Set(projects.map((p) => p.sector)))];

  const filteredProjects = projects.filter((p) => {
    if (sectorFilter !== 'All' && p.sector !== sectorFilter) return false;
    if (riskFilter !== 'All' && p.riskLevel !== riskFilter) return false;
    if (stateFilter !== 'All' && p.state !== stateFilter) return false;
    return true;
  });

  const filteredCorridors = corridorTypeFilter === 'All'
    ? LINEAR_CORRIDORS
    : LINEAR_CORRIDORS.filter(c => c.type === corridorTypeFilter);

  const totalCorridorKm = LINEAR_CORRIDORS.reduce((sum, c) => sum + c.totalLengthKm, 0);
  const completedCorridorKm = LINEAR_CORRIDORS.reduce((sum, c) => sum + c.completedLengthKm, 0);

  const handleSelectCorridor = (corridor: LinearCorridor | null) => {
    setSelectedCorridor(corridor);
    // Smooth scroll up to map if needed
    if (typeof window !== 'undefined' && corridor) {
      const mapElement = document.getElementById('gis-map-container');
      if (mapElement) {
        mapElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Geographic Information System (GIS) & Linear Corridor Map
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 text-[10px] font-bold">
              GeoJSON Polylines + Satellites
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real multi-kilometer GeoJSON polyline corridors for mega-rail, freight, and highways alongside project site pins.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Risk Legend */}
          <div className="flex items-center space-x-3 text-xs bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <span className="flex items-center space-x-1.5"><span className="h-3 w-3 rounded-full bg-emerald-500"></span><span>Low</span></span>
            <span className="flex items-center space-x-1.5"><span className="h-3 w-3 rounded-full bg-amber-500"></span><span>Medium</span></span>
            <span className="flex items-center space-x-1.5"><span className="h-3 w-3 rounded-full bg-orange-500"></span><span>High</span></span>
            <span className="flex items-center space-x-1.5"><span className="h-3 w-3 rounded-full bg-red-500"></span><span>Critical</span></span>
          </div>

          <button
            onClick={() => setAddModalOpen(true)}
            className="flex items-center space-x-1.5 px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all"
          >
            <Plus className="h-4 w-4" />
            <span>+ Add Project at Location</span>
          </button>
        </div>
      </div>

      {/* Corridor & Map Layer Switcher Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3.5 rounded-xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard shadow-sm">
        {/* Layer Toggles */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[11px] font-bold text-slate-400 mr-1 uppercase">Map Layers:</span>
          
          <button
            onClick={() => setShowCorridors(!showCorridors)}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-bold border transition-all ${
              showCorridors
                ? 'bg-indigo-50 border-indigo-300 text-indigo-700 dark:bg-indigo-950 dark:border-indigo-700 dark:text-indigo-300'
                : 'border-slate-200 dark:border-slate-800 text-slate-400'
            }`}
          >
            <Route className="h-3.5 w-3.5" />
            <span>Linear Corridors ({LINEAR_CORRIDORS.length})</span>
          </button>

          <button
            onClick={() => setShowPins(!showPins)}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-bold border transition-all ${
              showPins
                ? 'bg-blue-50 border-blue-300 text-blue-700 dark:bg-blue-950 dark:border-blue-700 dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-800 text-slate-400'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" />
            <span>Site Pins ({projects.length})</span>
          </button>

          <button
            onClick={() => setShowWaypoints(!showWaypoints)}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-bold border transition-all ${
              showWaypoints
                ? 'bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-950 dark:border-emerald-700 dark:text-emerald-300'
                : 'border-slate-200 dark:border-slate-800 text-slate-400'
            }`}
          >
            <Milestone className="h-3.5 w-3.5" />
            <span>Chainage Waypoints</span>
          </button>

          <button
            onClick={() => setShowFieldPhotos(!showFieldPhotos)}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-bold border transition-all ${
              showFieldPhotos
                ? 'bg-purple-50 border-purple-300 text-purple-700 dark:bg-purple-950 dark:border-purple-700 dark:text-purple-300'
                : 'border-slate-200 dark:border-slate-800 text-slate-400'
            }`}
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Field Photos & Drones</span>
          </button>
        </div>

        {/* Base Tile Layer Switcher: OSM vs High-Resolution Satellite */}
        <div className="flex items-center rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs">
          <button
            onClick={() => setMapLayer('osm')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-bold transition-all ${
              mapLayer === 'osm'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers className="h-3.5 w-3.5 text-blue-500" />
            <span>Standard OSM</span>
          </button>

          <button
            onClick={() => setMapLayer('satellite')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-bold transition-all ${
              mapLayer === 'satellite'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Globe2 className="h-3.5 w-3.5 text-emerald-500" />
            <span>Satellite Orthomosaic</span>
          </button>
        </div>
      </div>

      {/* Selected Corridor Active Focus Banner */}
      {selectedCorridor && (
        <div className="p-4 rounded-xl border-2 border-indigo-500/30 bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-950/40 dark:to-blue-950/30 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200 text-[10px]">
                {selectedCorridor.corridorId} • {selectedCorridor.type}
              </span>
              <span className="font-bold text-slate-900 dark:text-white text-sm">
                {selectedCorridor.corridorName}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
              {selectedCorridor.totalLengthKm} km corridor • {selectedCorridor.completedLengthKm} km commissioned ({Math.round((selectedCorridor.completedLengthKm / selectedCorridor.totalLengthKm) * 100)}% complete) • {selectedCorridor.implementingAgency}
            </p>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <Link
              href={`/projects/${selectedCorridor.projectId}`}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold"
            >
              Open Dossier &rarr;
            </Link>
            <button
              onClick={() => setSelectedCorridor(null)}
              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
            >
              Reset View
            </button>
          </div>
        </div>
      )}

      {/* Map Container */}
      <div id="gis-map-container" className="rounded-2xl overflow-hidden shadow-lg border border-gov-border dark:border-gov-darkBorder">
        {loading ? (
          <div className="flex h-96 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
          </div>
        ) : (
          <ProjectMap
            projects={filteredProjects}
            selectedCorridorId={selectedCorridor?.corridorId || null}
            onSelectCorridor={handleSelectCorridor}
            showCorridors={showCorridors}
            showPins={showPins}
            showWaypoints={showWaypoints}
            showFieldPhotos={showFieldPhotos}
            mapLayer={mapLayer}
          />
        )}
      </div>

      {/* National Linear Corridors Gallery */}
      <div className="p-5 rounded-2xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center space-x-2">
              <Route className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                National Linear Infrastructure Corridors (GeoJSON Polylines)
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Multi-state highway, freight, rail, metro, and canal corridors spanning {totalCorridorKm.toLocaleString()} km of India's strategic backbone.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-400 font-medium">Filter Type:</span>
            <select
              value={corridorTypeFilter}
              onChange={(e) => setCorridorTypeFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-medium"
            >
              <option value="All">All Corridor Types</option>
              <option value="Expressway">Expressways</option>
              <option value="Freight Rail">Dedicated Freight Rail</option>
              <option value="Metro Rail">Metro Transit</option>
              <option value="Mountain Rail">Mountain Rail</option>
              <option value="Strategic Highway">Strategic Border Highways</option>
              <option value="Canal Grid">Inter-Basin Canals</option>
            </select>
          </div>
        </div>

        {/* 4 Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400">Total Corridor Length</span>
            <p className="text-lg font-black text-slate-900 dark:text-white mt-0.5">{totalCorridorKm.toLocaleString()} km</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400">Commissioned / Completed</span>
            <p className="text-lg font-black text-emerald-600 mt-0.5">{completedCorridorKm.toLocaleString()} km ({Math.round((completedCorridorKm / totalCorridorKm) * 100)}%)</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400">Active Corridors Mapped</span>
            <p className="text-lg font-black text-indigo-600 mt-0.5">{LINEAR_CORRIDORS.length} Mega Alignments</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400">Total Waypoints & Interchanges</span>
            <p className="text-lg font-black text-blue-600 mt-0.5">{LINEAR_CORRIDORS.reduce((sum, c) => sum + c.waypoints.length, 0)} Nodes</p>
          </div>
        </div>

        {/* Grid of Corridor Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {filteredCorridors.map((c) => {
            const isSelected = selectedCorridor?.corridorId === c.corridorId;
            const completionPercent = Math.round((c.completedLengthKm / c.totalLengthKm) * 100);

            return (
              <div
                key={c.corridorId}
                className={`p-4 rounded-xl border transition-all text-xs flex flex-col justify-between ${
                  isSelected
                    ? 'border-indigo-500 ring-2 ring-indigo-500/20 bg-indigo-50/30 dark:bg-indigo-950/20 shadow-md'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-[9px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {c.type}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] ${
                      c.riskLevel === 'Critical' ? 'bg-red-100 text-red-700' :
                      c.riskLevel === 'High' ? 'bg-orange-100 text-orange-700' :
                      c.riskLevel === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {c.riskLevel} ({c.riskScore}/100)
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 dark:text-white line-clamp-1 mb-1">
                    {c.corridorName}
                  </h3>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">
                    {c.overview}
                  </p>

                  <div className="space-y-1.5 mb-3 bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Total Route:</span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{c.totalLengthKm} km</span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Completed:</span>
                      <span className="font-mono font-bold text-emerald-600">{c.completedLengthKm} km ({completionPercent}%)</span>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden mt-1">
                      <div
                        className="h-full rounded-full"
                        style={{ backgroundColor: c.color, width: `${completionPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => handleSelectCorridor(c)}
                    className="flex-1 py-1.5 px-2 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-300 font-bold text-center text-[10px] flex items-center justify-center space-x-1"
                  >
                    <Navigation className="h-3 w-3" />
                    <span>Focus Alignment</span>
                  </button>
                  <Link
                    href={`/projects/${c.projectId}`}
                    className="py-1.5 px-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-semibold text-[10px]"
                  >
                    Dossier &rarr;
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter Bar for Project Pins */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 rounded-xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard shadow-sm">
        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">State / UT Filter</label>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="w-full p-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-medium"
          >
            {states.map((st) => (
              <option key={st} value={st}>
                {st === 'All' ? 'All States & UTs' : st}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Infrastructure Sector</label>
          <select
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            className="w-full p-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-medium"
          >
            {sectors.map((s) => (
              <option key={s} value={s}>
                {s === 'All' ? 'All Sectors' : s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Risk Severity</label>
          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="w-full p-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-medium"
          >
            <option value="All">All Risk Levels</option>
            <option value="Low">Low Risk</option>
            <option value="Medium">Medium Risk</option>
            <option value="High">High Risk</option>
            <option value="Critical">Critical Risk</option>
          </select>
        </div>
      </div>

      {/* City Infrastructure Visual Gallery */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <MapPin className="h-4 w-4 text-blue-600" />
              <span>City Infrastructure & Site Photo Explorer ({filteredProjects.length} Cities / Sites)</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Browse actual photographs of projects across major Indian cities and industrial corridors.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredProjects.map((p) => {
            const img = getProjectImage(p);
            return (
              <div
                key={p.projectId}
                className="group overflow-hidden rounded-2xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44 w-full overflow-hidden bg-slate-900">
                    <img
                      src={img}
                      alt={p.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      onError={(e: any) => {
                        e.target.src = 'https://images.unsplash.com/photo-1545459720-aac8509eb02c?auto=format&fit=crop&w=800&q=80';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    
                    <div className="absolute top-3 right-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold text-white shadow-sm ${
                        p.riskLevel === 'Critical' ? 'bg-red-600' :
                        p.riskLevel === 'High' ? 'bg-orange-500' :
                        p.riskLevel === 'Medium' ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}>
                        {p.riskLevel} ({p.riskScore}/100)
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <span className="font-mono text-[10px] text-blue-300 font-semibold">{p.projectId}</span>
                      <h3 className="font-bold text-xs truncate drop-shadow">{p.name}</h3>
                      <p className="text-[10px] text-slate-300">📍 {p.district}, {p.state}</p>
                    </div>
                  </div>

                  <div className="p-3.5 space-y-2 text-xs">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-slate-400">Sector:</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{p.sector}</span>
                    </div>

                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-slate-400">Physical Progress:</span>
                      <span className="font-bold text-blue-600 dark:text-blue-400">{p.actualProgress}%</span>
                    </div>

                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-blue-600 h-full rounded-full" style={{ width: `${p.actualProgress}%` }} />
                    </div>

                    <div className="flex justify-between items-center text-[11px] pt-1 border-t border-slate-100 dark:border-slate-800">
                      <span className="text-slate-400">Budget:</span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">₹{Number(p.approvedCost).toLocaleString('en-IN')} Cr</span>
                    </div>
                  </div>
                </div>

                <div className="p-3 pt-0 flex gap-2">
                  <Link
                    href={`/projects/${p.projectId}`}
                    className="flex-1 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300 text-center font-bold text-xs hover:bg-blue-100 transition-colors"
                  >
                    View Dossier
                  </Link>
                  <Link
                    href={`/monitoring?projectId=${p.projectId}`}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-200"
                  >
                    Monitor
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Project Modal */}
      {addModalOpen && (
        <CreateProjectModal
          isOpen={addModalOpen}
          onClose={() => setAddModalOpen(false)}
          onSuccess={() => {
            setAddModalOpen(false);
            fetchProjects();
          }}
        />
      )}
    </div>
  );
}
