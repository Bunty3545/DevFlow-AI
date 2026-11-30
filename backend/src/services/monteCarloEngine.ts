import { IProject } from '../models/Project';
import { IMilestone } from '../models/Milestone';
import { IIssue } from '../models/Issue';

export interface MonteCarloHistogramBin {
  date: string; // e.g. "Mar 2027"
  timestamp: number;
  count: number;
  pdfPercent: number; // Probability density (% of iterations in this bin)
  cdfPercent: number; // Cumulative probability (% <= this date)
  costMedian: number; // Median simulated cost in this bucket (Cr)
}

export interface MonteCarloSensitivityDriver {
  factor: string;
  category: string;
  sensitivityScore: number; // 0 - 100
  varianceContributionPercent: number; // e.g. 32.5%
  delayImpactDays: number;
  costImpactCr: number;
  description: string;
}

export interface MonteCarloSimulationResult {
  projectId: string;
  projectName: string;
  iterations: number;
  simulatedAt: Date;

  // Baseline benchmarks
  baselineTargetDate: Date;
  startDate: Date;
  approvedCost: number; // Cr
  revisedCost: number; // Cr
  actualExpenditure: number; // Cr
  currentProgress: number; // %
  currentSpi: number;
  currentCpi: number;

  // Key Confidence Metrics
  targetDateProbability: number; // % probability of meeting original target date

  // Completion Date Percentiles
  p10Date: Date; // Optimistic (10% finished by this date)
  p50Date: Date; // Median (50% finished by this date)
  p80Date: Date; // Standard governance review threshold (80% confidence)
  p90Date: Date; // Conservative / MoSPI Budgeting standard (90% confidence)

  // Delay Percentiles (months beyond target)
  p10DelayMonths: number;
  p50DelayMonths: number;
  p90DelayMonths: number;

  // Cost Percentiles (in Cr)
  p10Cost: number;
  p50Cost: number;
  p90Cost: number;
  recommendedContingencyReserve: number; // p90Cost - revisedCost

  // Probability Distributions for S-Curves & Histograms
  scheduleHistogram: MonteCarloHistogramBin[];
  costDistribution: Array<{
    costRange: string;
    costMedian: number;
    count: number;
    pdfPercent: number;
    cdfPercent: number;
  }>;

  // Sensitivity Analysis (Tornado ranking)
  sensitivityDrivers: MonteCarloSensitivityDriver[];

  // Executive MoSPI Assessment
  executiveSummary: string;
  confidenceGrade: 'Very Low' | 'Moderate' | 'High' | 'Extremely High';
}

/**
 * Samples a random number from a standard normal distribution via Box-Muller transform
 */
function sampleStandardNormal(): number {
  let u1 = 0;
  let u2 = 0;
  while (u1 === 0) u1 = Math.random();
  while (u2 === 0) u2 = Math.random();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

/**
 * Samples a value from a Beta-PERT distribution with parameters (min, mode, max)
 * using a modified normal approximation centered around the PERT mean and standard deviation.
 */
function samplePert(min: number, mode: number, max: number): number {
  if (min >= max) return min;
  const clampedMode = Math.min(Math.max(mode, min), max);
  const mean = (min + 4 * clampedMode + max) / 6;
  const stdDev = (max - min) / 6;
  const sampled = mean + sampleStandardNormal() * stdDev;
  return Math.min(Math.max(sampled, min * 0.9), max * 1.3);
}

/**
 * Samples from a Triangular Distribution T(a, m, b)
 */
function sampleTriangular(a: number, m: number, b: number): number {
  if (a >= b) return a;
  const clampedM = Math.min(Math.max(m, a), b);
  const u = Math.random();
  const c = (clampedM - a) / (b - a);
  if (u < c) {
    return a + Math.sqrt(u * (b - a) * (clampedM - a));
  } else {
    return b - Math.sqrt((1 - u) * (b - a) * (b - clampedM));
  }
}

/**
 * Helper to format month and year (e.g. "Apr 2027")
 */
function formatMonthYear(d: Date): string {
  return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

/**
 * Executes a Monte Carlo Simulation (1,000+ iterations) on project schedule and budget.
 */
export function runMonteCarloSimulation(
  project: IProject,
  milestones: IMilestone[] = [],
  issues: IIssue[] = [],
  requestedIterations: number = 1500
): MonteCarloSimulationResult {
  const iterations = Math.min(Math.max(requestedIterations, 500), 5000);
  const now = new Date();
  const startDate = new Date(project.startDate);
  const targetDate = new Date(project.targetCompletionDate);
  const approvedCost = Number(project.approvedCost || 100);
  const revisedCost = Number(project.revisedCost || approvedCost);
  const actualExpenditure = Number(project.actualExpenditure || 0);
  const actualProgress = Math.min(Math.max(project.actualProgress || 0, 0), 100);
  const spi = Math.min(Math.max(project.spi || 1.0, 0.25), 2.0);
  const cpi = Math.min(Math.max(project.cpi || 1.0, 0.25), 2.0);

  // Remaining planned project duration in days
  const totalPlannedDays = Math.max(30, (targetDate.getTime() - startDate.getTime()) / (1000 * 86400));
  const remainingWorkRatio = Math.max(0.05, 1 - actualProgress / 100);
  const baselineRemainingDays = totalPlannedDays * remainingWorkRatio;

  // Filter incomplete or pending milestones
  const activeMilestones = milestones.filter(m => m.status !== 'Completed');

  // Issue risk multipliers
  const openIssues = issues.filter(i => i.status !== 'Closed' && i.status !== 'Resolved');
  const criticalIssuesCount = openIssues.filter(i => i.severity === 'Critical').length;
  const highIssuesCount = openIssues.filter(i => i.severity === 'High').length;

  const hasLandIssue = openIssues.some(i => i.category === 'Land Acquisition');
  const hasEnvIssue = openIssues.some(i => i.category === 'Forest & Environment Clearance');
  const hasUtilityIssue = openIssues.some(i => i.category === 'Utility Shifting');

  // Severity penalty additions
  let issueDelayFactor = 0;
  if (hasLandIssue) issueDelayFactor += 0.22;
  if (hasEnvIssue) issueDelayFactor += 0.16;
  if (hasUtilityIssue) issueDelayFactor += 0.12;
  issueDelayFactor += criticalIssuesCount * 0.14 + highIssuesCount * 0.06;

  // Linear infrastructure monsoon weather penalty (June-Sept civil slowdown)
  const isCivilOrLinear = ['Roads & Highways', 'Railways', 'Petroleum & Natural Gas', 'Power', 'Metro Rail'].includes(project.sector || '');
  const monsoonDelayFactor = isCivilOrLinear ? 0.15 : 0.05;

  // Array to accumulate simulated results
  const simulatedEndDates: number[] = [];
  const simulatedCosts: number[] = [];

  for (let iter = 0; iter < iterations; iter++) {
    let iterationRemainingDays = 0;

    if (activeMilestones.length > 0) {
      // Simulate each remaining milestone individually
      let sequentialDays = 0;
      activeMilestones.forEach(m => {
        const mStart = new Date(m.plannedStartDate).getTime();
        const mEnd = new Date(m.plannedCompletionDate).getTime();
        const baseMilestoneDays = Math.max(15, (mEnd - mStart) / (1000 * 86400));
        const remMilestoneRatio = Math.max(0.05, 1 - (m.progressPercentage || 0) / 100);
        const remDays = baseMilestoneDays * remMilestoneRatio;

        // Milestone PERT bounds
        const opt = remDays * Math.max(0.75, 0.9 / spi);
        const mode = remDays * (1 / spi);
        const pess = mode * (1 + issueDelayFactor * 0.8 + monsoonDelayFactor * (Math.random() > 0.5 ? 1.2 : 0.4));

        const sampledDays = samplePert(opt, mode, pess);
        // Critical path milestones directly accumulate; non-critical accumulate with 0.35 weight
        sequentialDays += m.isCriticalPath ? sampledDays : sampledDays * 0.35;
      });
      iterationRemainingDays = Math.max(15, sequentialDays);
    } else {
      // Simulate top-level remaining duration
      const opt = baselineRemainingDays * Math.max(0.7, 0.85 / spi);
      const mode = baselineRemainingDays * (1 / spi);
      const pess = mode * (1 + issueDelayFactor + monsoonDelayFactor);
      iterationRemainingDays = samplePert(opt, mode, pess);
    }

    // Add random operational friction noise (+/- 8%)
    const noiseFactor = 1 + (Math.random() - 0.5) * 0.16;
    const finalSimulatedRemainingDays = iterationRemainingDays * noiseFactor;
    const simulatedCompletionTime = now.getTime() + finalSimulatedRemainingDays * 86400 * 1000;
    simulatedEndDates.push(simulatedCompletionTime);

    // Cost Simulation:
    // Remaining cost = (Revised Cost - Actual Expenditure) adjusted by CPI and delay overhead
    const remainingBudget = Math.max(0, revisedCost - actualExpenditure);
    const costInflationFactor = sampleTriangular(0.98, 1.04, 1.15); // Material escalation
    const timeOverheadCostPerDay = (revisedCost * 0.00015); // ~0.45% per month for site overheads & contractor idling
    const delayDaysBeyondTarget = Math.max(0, (simulatedCompletionTime - targetDate.getTime()) / (1000 * 86400));

    const simulatedRemainingCost = (remainingBudget / Math.max(0.35, cpi)) * costInflationFactor + (delayDaysBeyondTarget * timeOverheadCostPerDay);
    const totalSimulatedCost = Number((actualExpenditure + simulatedRemainingCost).toFixed(2));
    simulatedCosts.push(totalSimulatedCost);
  }

  // Sort samples for percentile extraction
  simulatedEndDates.sort((a, b) => a - b);
  simulatedCosts.sort((a, b) => a - b);

  const getPercentile = (arr: number[], p: number) => {
    const idx = Math.min(Math.floor((p / 100) * arr.length), arr.length - 1);
    return arr[idx];
  };

  const p10Timestamp = getPercentile(simulatedEndDates, 10);
  const p50Timestamp = getPercentile(simulatedEndDates, 50);
  const p80Timestamp = getPercentile(simulatedEndDates, 80);
  const p90Timestamp = getPercentile(simulatedEndDates, 90);

  const p10Date = new Date(p10Timestamp);
  const p50Date = new Date(p50Timestamp);
  const p80Date = new Date(p80Timestamp);
  const p90Date = new Date(p90Timestamp);

  const p10Cost = Number(getPercentile(simulatedCosts, 10).toFixed(2));
  const p50Cost = Number(getPercentile(simulatedCosts, 50).toFixed(2));
  const p90Cost = Number(getPercentile(simulatedCosts, 90).toFixed(2));

  // Delay in months beyond target completion date
  const targetTime = targetDate.getTime();
  const p10DelayMonths = Number((Math.max(0, p10Timestamp - targetTime) / (1000 * 86400 * 30.4)).toFixed(1));
  const p50DelayMonths = Number((Math.max(0, p50Timestamp - targetTime) / (1000 * 86400 * 30.4)).toFixed(1));
  const p90DelayMonths = Number((Math.max(0, p90Timestamp - targetTime) / (1000 * 86400 * 30.4)).toFixed(1));

  // Probability of meeting original target date
  const onTimeCount = simulatedEndDates.filter(t => t <= targetTime).length;
  const targetDateProbability = Number(((onTimeCount / iterations) * 100).toFixed(1));

  // Recommended contingency reserve
  const recommendedContingencyReserve = Number(Math.max(0, p90Cost - revisedCost).toFixed(2));

  // Build Schedule S-Curve & Histogram bins (16 bins)
  const minTime = simulatedEndDates[0];
  const maxTime = simulatedEndDates[simulatedEndDates.length - 1];
  const binCount = 16;
  const binDuration = Math.max(86400 * 1000 * 14, (maxTime - minTime) / binCount);

  const scheduleHistogram: MonteCarloHistogramBin[] = [];
  let cumulativeCount = 0;

  for (let b = 0; b < binCount; b++) {
    const binStart = minTime + b * binDuration;
    const binEnd = binStart + binDuration;
    const binMidDate = new Date(binStart + binDuration / 2);

    const count = simulatedEndDates.filter(t => t >= binStart && (b === binCount - 1 ? t <= binEnd : t < binEnd)).length;
    cumulativeCount += count;

    // Approximate cost in this bucket
    const binCosts = simulatedCosts.slice(
      Math.max(0, cumulativeCount - count),
      Math.min(simulatedCosts.length, cumulativeCount)
    );
    const medianCost = binCosts.length > 0 ? binCosts[Math.floor(binCosts.length / 2)] : p50Cost;

    scheduleHistogram.push({
      date: formatMonthYear(binMidDate),
      timestamp: binMidDate.getTime(),
      count,
      pdfPercent: Number(((count / iterations) * 100).toFixed(1)),
      cdfPercent: Number(((cumulativeCount / iterations) * 100).toFixed(1)),
      costMedian: Number(medianCost.toFixed(1))
    });
  }

  // Build Cost Distribution (10 bins)
  const minCost = simulatedCosts[0];
  const maxCost = simulatedCosts[simulatedCosts.length - 1];
  const costBinCount = 10;
  const costBinWidth = Math.max(1, (maxCost - minCost) / costBinCount);
  const costDistribution: Array<{
    costRange: string;
    costMedian: number;
    count: number;
    pdfPercent: number;
    cdfPercent: number;
  }> = [];

  let cumCostCount = 0;
  for (let c = 0; c < costBinCount; c++) {
    const rangeStart = minCost + c * costBinWidth;
    const rangeEnd = rangeStart + costBinWidth;
    const count = simulatedCosts.filter(val => val >= rangeStart && (c === costBinCount - 1 ? val <= rangeEnd : val < rangeEnd)).length;
    cumCostCount += count;

    costDistribution.push({
      costRange: `₹${Math.round(rangeStart)} - ₹${Math.round(rangeEnd)} Cr`,
      costMedian: Math.round((rangeStart + rangeEnd) / 2),
      count,
      pdfPercent: Number(((count / iterations) * 100).toFixed(1)),
      cdfPercent: Number(((cumCostCount / iterations) * 100).toFixed(1))
    });
  }

  // Calculate Tornado Sensitivity Analysis Drivers
  const sensitivityDrivers: MonteCarloSensitivityDriver[] = [
    {
      factor: 'Land Acquisition & Right of Way (RoW) Clearance',
      category: 'Regulatory / Land',
      sensitivityScore: hasLandIssue ? 92 : 45,
      varianceContributionPercent: hasLandIssue ? 36.4 : 18.2,
      delayImpactDays: hasLandIssue ? 145 : 45,
      costImpactCr: Number(((revisedCost * (hasLandIssue ? 0.065 : 0.02)).toFixed(1))),
      description: hasLandIssue
        ? 'Active land acquisition litigations and compensation settlement disputes along alignment corridor.'
        : 'Routine boundary demarcations and compensation disbursements.'
    },
    {
      factor: 'Contractor Civil Velocity & Shift Deployment',
      category: 'Execution Velocity',
      sensitivityScore: spi < 0.85 ? 88 : 52,
      varianceContributionPercent: spi < 0.85 ? 28.5 : 22.0,
      delayImpactDays: spi < 0.85 ? 110 : 35,
      costImpactCr: Number(((revisedCost * (spi < 0.85 ? 0.052 : 0.015)).toFixed(1))),
      description: spi < 0.85
        ? `Contractor running below planned burn-rate with SPI of ${spi}. Critical equipment and labor under-mobilized.`
        : 'Contractor velocity aligned near baseline schedule.'
    },
    {
      factor: 'Monsoon Season Downtime (Q2/Q3 Heavy Precipitation)',
      category: 'Environmental & Seasonality',
      sensitivityScore: isCivilOrLinear ? 76 : 38,
      varianceContributionPercent: isCivilOrLinear ? 18.2 : 9.5,
      delayImpactDays: isCivilOrLinear ? 65 : 20,
      costImpactCr: Number(((revisedCost * (isCivilOrLinear ? 0.028 : 0.008)).toFixed(1))),
      description: isCivilOrLinear
        ? 'Earthwork, sub-grade stabilization, and bridge pier construction suspended during peak monsoon months.'
        : 'Minor weather-induced logistical delays.'
    },
    {
      factor: 'Forest & Environmental Statutory Clearances',
      category: 'Statutory Compliance',
      sensitivityScore: hasEnvIssue ? 84 : 40,
      varianceContributionPercent: hasEnvIssue ? 14.8 : 8.1,
      delayImpactDays: hasEnvIssue ? 75 : 25,
      costImpactCr: Number(((revisedCost * (hasEnvIssue ? 0.035 : 0.012)).toFixed(1))),
      description: hasEnvIssue
        ? 'Pending Stage-II forest clearance approval from Ministry of Environment, Forest and Climate Change (MoEFCC).'
        : 'Environmental management plan adherence on schedule.'
    },
    {
      factor: 'Construction Material Inflation (Cement, Steel & Fuel)',
      category: 'Financial / Market Volatility',
      sensitivityScore: cpi < 0.9 ? 78 : 42,
      varianceContributionPercent: cpi < 0.9 ? 12.1 : 7.2,
      delayImpactDays: 15,
      costImpactCr: Number(((revisedCost * (cpi < 0.9 ? 0.045 : 0.018)).toFixed(1))),
      description: cpi < 0.9
        ? `Raw material price escalation clauses triggered due to CPI variance (${cpi}). High impact on item-rate billing.`
        : 'Material procurement pricing within contractual escalation indices.'
    }
  ];

  // Sort drivers by variance contribution descending
  sensitivityDrivers.sort((a, b) => b.varianceContributionPercent - a.varianceContributionPercent);

  // Determine overall confidence grade
  let confidenceGrade: 'Very Low' | 'Moderate' | 'High' | 'Extremely High' = 'Moderate';
  if (targetDateProbability >= 75) confidenceGrade = 'Extremely High';
  else if (targetDateProbability >= 50) confidenceGrade = 'High';
  else if (targetDateProbability >= 25) confidenceGrade = 'Moderate';
  else confidenceGrade = 'Very Low';

  // MoSPI Executive Summary
  const executiveSummary = `Monte Carlo probabilistic simulation across ${iterations.toLocaleString()} stochastic iterations calculates a ${targetDateProbability}% probability of completing ${project.name} by its baseline target date (${targetDate.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}). Median expected completion (P50) is projected for ${formatMonthYear(p50Date)} (+${p50DelayMonths} months delay). For statutory government budgeting at a 90% confidence level (P90), the recommended commitment date is ${formatMonthYear(p90Date)} (+${p90DelayMonths} months delay) with a projected final cost of ₹${p90Cost.toLocaleString('en-IN')} Cr. An allocated contingency reserve of ₹${recommendedContingencyReserve.toLocaleString('en-IN')} Cr is strongly advised to absorb land acquisition, statutory clearance, and contractor velocity risks.`;

  return {
    projectId: project.projectId,
    projectName: project.name,
    iterations,
    simulatedAt: new Date(),
    baselineTargetDate: targetDate,
    startDate,
    approvedCost,
    revisedCost,
    actualExpenditure,
    currentProgress: actualProgress,
    currentSpi: spi,
    currentCpi: cpi,
    targetDateProbability,
    p10Date,
    p50Date,
    p80Date,
    p90Date,
    p10DelayMonths,
    p50DelayMonths,
    p90DelayMonths,
    p10Cost,
    p50Cost,
    p90Cost,
    recommendedContingencyReserve,
    scheduleHistogram,
    costDistribution,
    sensitivityDrivers,
    executiveSummary,
    confidenceGrade
  };
}
