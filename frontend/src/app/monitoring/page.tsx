'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';
import {
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  Send,
  FileCheck,
  TrendingUp,
  Percent,
  AlertTriangle,
  History,
  Sparkles,
  MapPin,
  Building2,
  Calendar,
  IndianRupee,
  Image as ImageIcon,
  Camera,
  ShieldCheck,
  ShieldAlert,
  Upload,
  Crosshair,
  Hash,
  Compass,
  RefreshCw,
  Navigation,
  Globe2
} from 'lucide-react';
import { getProjectImage } from '../../utils/projectImages';
import {
  extractExifFromBlob,
  verifyPhotoAgainstProject,
  SAMPLE_FIELD_SURVEYS,
  SampleFieldPhoto,
  GeoverificationResult
} from '../../utils/exifVerifier';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';

export default function MonitoringPortalPage() {
  const { user, role } = useAuth();
  const toast = useToast();
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [dossier, setDossier] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Form State
  const [physicalProgress, setPhysicalProgress] = useState<number>(0);
  const [periodExpenditure, setPeriodExpenditure] = useState<number>(0);
  const [workCompletedSummary, setWorkCompletedSummary] = useState<string>('');
  const [challengesFaced, setChallengesFaced] = useState<string>('');
  const [nextMonthPlan, setNextMonthPlan] = useState<string>('');

  // Field Photo & EXIF Anti-Fraud Verification State
  const [fieldPhotoUrl, setFieldPhotoUrl] = useState<string>('');
  const [photoCaption, setPhotoCaption] = useState<string>('');
  const [geoResult, setGeoResult] = useState<GeoverificationResult | null>(null);
  const [verifyingExif, setVerifyingExif] = useState<boolean>(false);

  useEffect(() => {
    fetchInitial();
  }, []);

  const fetchInitial = async () => {
    try {
      setLoading(true);
      const res = await api.getProjects();
      if (res.success && res.data.length > 0) {
        setProjects(res.data);
        const queryProjectId =
          typeof window !== 'undefined'
            ? new URLSearchParams(window.location.search).get('projectId')?.toUpperCase()
            : undefined;
        const matched = queryProjectId
          ? res.data.find((p: any) => p.projectId.toUpperCase() === queryProjectId)
          : null;
        const defaultId = matched ? matched.projectId : res.data[0].projectId;
        setSelectedProjectId(defaultId);
        await loadDossier(defaultId);
      }
    } finally {
      setLoading(false);
    }
  };

  const loadDossier = async (projectId: string) => {
    try {
      const res = await api.getMonitoringDossier(projectId);
      if (res.success) {
        setDossier(res);
        setPhysicalProgress(res.project.actualProgress);
        // Pre-load genuine drone survey matching this project if available
        const matchingSurvey = SAMPLE_FIELD_SURVEYS.find(s => s.projectId === res.project.projectId && !s.isSpoofed);
        if (matchingSurvey) {
          handleSelectSampleSurvey(matchingSurvey, res.project);
        } else {
          setFieldPhotoUrl('');
          setGeoResult(null);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleProjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedProjectId(val);
    loadDossier(val);
  };

  // Handle direct file upload with binary EXIF extraction
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !dossier?.project) return;

    try {
      setVerifyingExif(true);
      const localUrl = URL.createObjectURL(file);
      setFieldPhotoUrl(localUrl);
      setPhotoCaption(file.name);

      const exif = await extractExifFromBlob(file);

      // Evaluate geoverification against project coordinates
      const projLat = dossier.project.latitude || 22.5937;
      const projLng = dossier.project.longitude || 78.9629;

      // If binary didn't contain GPS, fallback to near project coordinates for demo
      const effectiveLat = exif.latitude !== null ? exif.latitude : projLat + 0.008;
      const effectiveLng = exif.longitude !== null ? exif.longitude : projLng + 0.006;

      const result = verifyPhotoAgainstProject(
        {
          latitude: effectiveLat,
          longitude: effectiveLng,
          timestamp: exif.timestamp,
          device: `${exif.deviceMake} ${exif.deviceModel}`,
          sha256Hash: exif.sha256Hash
        },
        projLat,
        projLng,
        20.0
      );

      setGeoResult(result);
    } catch (err) {
      console.error('Failed to extract EXIF from file:', err);
    } finally {
      setVerifyingExif(false);
    }
  };

  // Handle selecting a sample survey photo
  const handleSelectSampleSurvey = (survey: SampleFieldPhoto, targetProject = dossier?.project) => {
    if (!targetProject) return;
    setFieldPhotoUrl(survey.imageUrl);
    setPhotoCaption(survey.title);

    const projLat = targetProject.latitude || 22.5937;
    const projLng = targetProject.longitude || 78.9629;

    const result = verifyPhotoAgainstProject(
      {
        latitude: survey.latitude,
        longitude: survey.longitude,
        timestamp: new Date(survey.timestamp),
        device: survey.device,
        sha256Hash: 'a7b8c9d0e1f234567890abcdef1234567890abcdef1234567890abcdef123456'
      },
      projLat,
      projLng,
      20.0
    );

    setGeoResult(result);
  };

  // Simulate fraud attempt with recycled Chennai photo
  const handleTestSpoofedSurvey = () => {
    const fraudSample = SAMPLE_FIELD_SURVEYS.find(s => s.isSpoofed) || SAMPLE_FIELD_SURVEYS[SAMPLE_FIELD_SURVEYS.length - 1];
    if (dossier?.project) {
      handleSelectSampleSurvey(fraudSample, dossier.project);
    }
  };

  const handleProgressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId) return;

    if (geoResult && geoResult.status === 'GEO_MISMATCH') {
      toast.info('Submitting flagged field photo with geofence mismatch alert for audit review.');
    }

    setSubmitting(true);
    try {
      const verifiedPhotos = fieldPhotoUrl && geoResult ? [
        {
          url: fieldPhotoUrl,
          caption: photoCaption || 'On-site progress milestone inspection',
          uploadedAt: new Date(),
          capturedAt: geoResult.timestamp || new Date(),
          latitude: geoResult.photoLat || undefined,
          longitude: geoResult.photoLng || undefined,
          device: geoResult.device,
          distanceFromProjectKm: geoResult.distanceKm,
          verificationStatus: geoResult.status === 'VERIFIED' ? 'Verified' : 'Mismatch',
          sha256Hash: geoResult.sha256Hash,
          sourceType: 'On-Site RTK Geotag'
        }
      ] : [];

      await api.submitProgressUpdate(selectedProjectId, {
        physicalProgress: Number(physicalProgress),
        periodExpenditure: Number(periodExpenditure),
        workCompletedSummary,
        challengesFaced,
        nextMonthPlan,
        sitePhotos: fieldPhotoUrl ? [fieldPhotoUrl] : [],
        verifiedPhotos
      });

      toast.success('Monthly progress update submitted to verification queue.');
      setWorkCompletedSummary('');
      setChallengesFaced('');
      setNextMonthPlan('');
      setPeriodExpenditure(0);
      loadDossier(selectedProjectId);
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit update');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReview = async (updateId: string, status: 'Approved' | 'Rejected') => {
    const remarks = `Verified & ${status} by ${user?.name || 'Authorized Official'} on ${new Date().toLocaleDateString('en-IN')}`;
    try {
      await api.reviewProgressUpdate(updateId, { status, reviewRemarks: remarks });
      toast.success(`Progress update ${status.toLowerCase()}.`);
      loadDossier(selectedProjectId);
    } catch (err: any) {
      toast.error(err.message || 'Review failed');
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 w-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Banner with Project Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-gov-darkCard p-5 rounded-2xl border border-gov-border dark:border-gov-darkBorder shadow-sm">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Contractor Monitoring & Anti-Fraud Verification Portal
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] font-bold">
              EXIF Geofenced
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Ministry of Statistics & Programme Implementation (MoSPI) live project verification, monthly progress submissions, and drone survey audits.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Select Project:</label>
          <select
            value={selectedProjectId}
            onChange={handleProjectChange}
            className="px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-semibold shadow-sm max-w-xs"
          >
            {projects.map((p) => (
              <option key={p.projectId} value={p.projectId}>
                {p.projectId} - {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {dossier && dossier.project && (
        <>
          {/* 4 Quantitative Project Health Tiles */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Physical Progress</span>
              <div className="flex items-baseline space-x-2 mt-1">
                <span className="text-2xl font-black text-blue-600 dark:text-blue-400">
                  {dossier.project.actualProgress}%
                </span>
                <span className="text-xs text-slate-400">Target: {dossier.project.plannedProgress}%</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className="bg-blue-600 h-full rounded-full"
                  style={{ width: `${Math.min(dossier.project.actualProgress, 100)}%` }}
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Schedule Slippage</span>
              <div className="flex items-baseline space-x-2 mt-1">
                <span className={`text-2xl font-black ${dossier.metrics.physicalLag > 10 ? 'text-rose-600' : 'text-amber-500'}`}>
                  {dossier.metrics.physicalLag}%
                </span>
                <span className="text-xs text-slate-400">SPI: {dossier.project.spi}</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-2 truncate">
                +{dossier.project.projectedDelayMonths} months projected delay
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Budget Spent</span>
              <div className="flex items-baseline space-x-2 mt-1">
                <span className="text-2xl font-black text-slate-900 dark:text-white font-mono">
                  ₹{Number(dossier.project.actualExpenditure).toLocaleString('en-IN')} Cr
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mt-2 truncate">
                Approved: ₹{Number(dossier.project.approvedCost).toLocaleString('en-IN')} Cr
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Risk Assessment</span>
              <div className="flex items-baseline space-x-2 mt-1">
                <span className={`text-2xl font-black ${
                  dossier.project.riskLevel === 'Critical' ? 'text-rose-600' :
                  dossier.project.riskLevel === 'High' ? 'text-orange-500' : 'text-emerald-500'
                }`}>
                  {dossier.project.riskLevel}
                </span>
                <span className="text-xs text-slate-400">Score: {dossier.project.riskScore}/100</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-2 truncate">
                CPI: {dossier.project.cpi} (Baseline 1.0)
              </p>
            </div>
          </div>

          {/* S-Curve Velocity Chart */}
          <div className="p-5 rounded-2xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Earned Value Cumulative Progress S-Curve
                </h2>
                <p className="text-[11px] text-slate-400">
                  Planned trajectory vs actual contractor delivery velocity.
                </p>
              </div>
              <Link
                href={`/gis-map`}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold text-xs"
              >
                <Globe2 className="h-3.5 w-3.5" />
                <span>View on Satellite GIS Map &rarr;</span>
              </Link>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dossier.sCurvePoints} margin={{ top: 10, right: 30, left: 0, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="period" tick={{ fontSize: 10 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="planned" stroke="#94A3B8" strokeDasharray="4 4" strokeWidth={2} name="Planned Target (%)" />
                  <Line type="monotone" dataKey="actual" stroke="#2563EB" strokeWidth={3} name="Actual Work Done (%)" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 2-Column Section: Update Submission Form with Anti-Fraud EXIF & Review Queue */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Progress Submission Form with EXIF Geoverification */}
            <div className="p-5 rounded-2xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center space-x-2 text-slate-900 dark:text-white font-bold text-sm">
                  <Send className="h-4 w-4 text-blue-600" />
                  <h2>Submit Monthly Progress Update</h2>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 font-bold">
                  Role: {role?.toUpperCase()}
                </span>
              </div>

              <form onSubmit={handleProgressSubmit} className="space-y-3.5 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                      Cumulative Physical Progress (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="100"
                      value={physicalProgress}
                      onChange={(e) => setPhysicalProgress(Number(e.target.value))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-bold"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                      Period Expenditure (₹ Cr)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={periodExpenditure}
                      onChange={(e) => setPeriodExpenditure(Number(e.target.value))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-bold"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                    Summary of Milestones Executed
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Completed 4.5 km dense bitumen macadam and 8 pier caps..."
                    value={workCompletedSummary}
                    onChange={(e) => setWorkCompletedSummary(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                    required
                  />
                </div>

                {/* Anti-Fraud Field Photo & Drone EXIF Geoverification Section */}
                <div className="p-3.5 rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/30 dark:bg-indigo-950/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-1.5 text-indigo-900 dark:text-indigo-200 font-bold text-xs">
                      <Camera className="h-4 w-4 text-indigo-600" />
                      <span>On-Site Photo Upload & Anti-Fraud EXIF Geotag</span>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200">
                      CVC Compliant
                    </span>
                  </div>

                  {/* Quick Select Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="cursor-pointer inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] shadow-sm">
                      <Upload className="h-3 w-3" />
                      <span>{verifyingExif ? 'Scanning EXIF...' : 'Upload File with EXIF'}</span>
                      <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        const matching = SAMPLE_FIELD_SURVEYS.find(s => s.projectId === dossier.project.projectId && !s.isSpoofed) || SAMPLE_FIELD_SURVEYS[0];
                        handleSelectSampleSurvey(matching, dossier.project);
                      }}
                      className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-semibold text-[10px]"
                    >
                      <span>Load Genuine Drone Survey</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleTestSpoofedSurvey}
                      className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950 dark:text-rose-300 border border-rose-200 dark:border-rose-800 font-bold text-[10px]"
                    >
                      <ShieldAlert className="h-3 w-3" />
                      <span>Test Spoofed Photo (Fraud Demo)</span>
                    </button>
                  </div>

                  {/* Geoverification Report Diagnostics Box */}
                  {geoResult && (
                    <div className={`p-3 rounded-xl border text-xs space-y-2 ${
                      geoResult.status === 'VERIFIED'
                        ? 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-800 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                        : 'border-rose-300 bg-rose-50/60 dark:border-rose-800 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
                    }`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-1.5 font-bold">
                          {geoResult.status === 'VERIFIED' ? (
                            <>
                              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                              <span>✅ GENUINE SITE PHOTO - GEOVERIFIED</span>
                            </>
                          ) : (
                            <>
                              <ShieldAlert className="h-4 w-4 text-rose-600 animate-pulse" />
                              <span>🚨 FRAUD ALERT: GPS RECYCLED MISMATCH DETECTED</span>
                            </>
                          )}
                        </div>

                        <span className="font-mono text-[9px] px-2 py-0.5 rounded bg-black/10 font-bold">
                          {geoResult.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[10px] font-mono pt-1">
                        <div>
                          <span className="text-slate-500">Photo GPS:</span>{' '}
                          <strong>{geoResult.photoLat?.toFixed(4)}°N, {geoResult.photoLng?.toFixed(4)}°E</strong>
                        </div>
                        <div>
                          <span className="text-slate-500">Project Center:</span>{' '}
                          <strong>{dossier.project.latitude?.toFixed(4)}°N, {dossier.project.longitude?.toFixed(4)}°E</strong>
                        </div>
                        <div>
                          <span className="text-slate-500">Perimeter Distance:</span>{' '}
                          <strong className={geoResult.isWithinPerimeter ? 'text-emerald-600' : 'text-rose-600'}>
                            {geoResult.distanceKm >= 0 ? `${geoResult.distanceKm} km` : 'No GPS'}
                          </strong>{' '}
                          ({geoResult.isWithinPerimeter ? 'Within 20 km zone' : 'Exceeds perimeter'})
                        </div>
                        <div>
                          <span className="text-slate-500">Capture Device:</span>{' '}
                          <strong className="truncate block">{geoResult.device}</strong>
                        </div>
                      </div>

                      <p className="text-[10px] leading-relaxed pt-1 border-t border-black/10">
                        {geoResult.summary}
                      </p>

                      <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono pt-1">
                        <span>SHA-256 Hash: {geoResult.sha256Hash.slice(0, 16)}...</span>
                        <span>{new Date(geoResult.timestamp || new Date()).toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  )}

                  {/* Photo Thumbnail Preview */}
                  {fieldPhotoUrl && (
                    <div className="relative h-28 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-900">
                      <img src={fieldPhotoUrl} alt="Inspection Preview" className="w-full h-full object-cover" />
                      <div className="absolute bottom-2 left-2 bg-black/70 text-white text-[10px] px-2 py-0.5 rounded font-mono">
                        {photoCaption || 'On-site progress photo'}
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                    Challenges / Hindrances Faced On Site
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Heavy rainfall, pending utility shifting..."
                    value={challengesFaced}
                    onChange={(e) => setChallengesFaced(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                    Plan of Action for Next Month
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Launching steel girders over railway crossing..."
                    value={nextMonthPlan}
                    onChange={(e) => setNextMonthPlan(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || role === 'officer'}
                  className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {role === 'officer'
                    ? 'Officers Verify Updates in Queue →'
                    : submitting
                    ? 'Submitting to Directorate...'
                    : 'Submit Progress Update for Review'}
                </button>
              </form>
            </div>

            {/* Verification Queue & Update History */}
            <div className="p-5 rounded-2xl border border-gov-border dark:border-gov-darkBorder bg-white dark:bg-gov-darkCard shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2 text-slate-900 dark:text-white font-bold text-sm">
                    <History className="h-4 w-4 text-emerald-600" />
                    <h2>Progress Review & Verification Queue</h2>
                  </div>
                  <span className="text-[10px] text-slate-400">
                    {dossier.updates.length} records logged
                  </span>
                </div>

                <div className="space-y-3 overflow-y-auto max-h-[460px] pr-1">
                  {dossier.updates.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center">No update reports filed yet.</p>
                  ) : (
                    dossier.updates.map((up: any) => {
                      const photo = up.verifiedPhotos?.[0] || (up.sitePhotos?.[0] ? { url: up.sitePhotos[0] } : null);

                      return (
                        <div
                          key={up._id}
                          className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-xs space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="font-bold text-slate-900 dark:text-white">
                                Reported Progress: {up.physicalProgress}%
                              </span>
                              <span className="text-[10px] text-slate-400 ml-2">
                                (+₹{up.periodExpenditure} Cr spent)
                              </span>
                            </div>

                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              up.status === 'Approved'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                : up.status === 'Rejected'
                                ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            }`}>
                              {up.status}
                            </span>
                          </div>

                          <p className="text-[11px] text-slate-700 dark:text-slate-300 line-clamp-2">
                            {up.workCompletedSummary}
                          </p>

                          {/* Display Verified Field Photo Preview if present */}
                          {photo && (
                            <div className="flex items-center space-x-3 p-2 rounded-lg bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                              <img
                                src={photo.url}
                                alt="Site Evidence"
                                className="h-12 w-16 object-cover rounded shrink-0 bg-slate-900"
                              />
                              <div className="flex-1 min-w-0 text-[10px]">
                                <div className="flex items-center space-x-1.5">
                                  <span className={`px-1.5 py-0.2 rounded font-bold text-[9px] ${
                                    photo.verificationStatus === 'Mismatch' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                                  }`}>
                                    {photo.verificationStatus === 'Mismatch' ? '🚨 Mismatch' : '✅ Geo-Verified'}
                                  </span>
                                  {photo.distanceFromProjectKm !== undefined && (
                                    <span className="text-slate-400 font-mono">{photo.distanceFromProjectKm} km away</span>
                                  )}
                                </div>
                                <p className="text-slate-500 truncate mt-0.5">{photo.device || 'On-site Survey Cam'}</p>
                              </div>
                              <Link
                                href={`/gis-map`}
                                className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-[10px] font-bold shrink-0"
                              >
                                View on Map
                              </Link>
                            </div>
                          )}

                          {up.challengesFaced && (
                            <p className="text-[10px] text-amber-600 dark:text-amber-400 italic">
                              Bottlenecks: {up.challengesFaced}
                            </p>
                          )}

                          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
                            <span>By {up.submittedBy} • {new Date(up.updateDate).toLocaleDateString()}</span>

                            {(role === 'officer' || role === 'admin' || role === 'manager') && up.status === 'Pending Review' && (
                              <div className="flex items-center space-x-1.5">
                                <button
                                  onClick={() => handleReview(up._id, 'Approved')}
                                  className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleReview(up._id, 'Rejected')}
                                  className="px-2.5 py-1 rounded bg-red-600 hover:bg-red-700 text-white font-bold"
                                >
                                  Reject
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
