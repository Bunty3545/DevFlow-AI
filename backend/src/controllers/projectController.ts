import { Response } from 'express';
import { ProjectRepo, MilestoneRepo, IssueRepo, ActivityLogRepo } from '../models/store';
import { AuthRequest } from '../middleware/auth';
import { calculateProjectRisk } from '../services/riskEngine';
import { escapeRegex } from '../utils/validation';

const ALLOWED_SORT_FIELDS = new Set([
  'createdAt',
  'name',
  'projectId',
  'approvedCost',
  'actualExpenditure',
  'actualProgress',
  'riskScore',
  'cpi',
  'spi',
]);

const UPDATABLE_PROJECT_FIELDS = new Set([
  'name',
  'description',
  'sector',
  'ministry',
  'state',
  'district',
  'implementingAgency',
  'projectManager',
  'managerEmail',
  'approvedCost',
  'revisedCost',
  'actualExpenditure',
  'startDate',
  'targetCompletionDate',
  'actualCompletionDate',
  'plannedProgress',
  'actualProgress',
  'status',
  'latitude',
  'longitude',
  'imageUrl',
  'keyHighlights',
]);

export const getProjects = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      search,
      sector,
      ministry,
      state,
      riskLevel,
      status,
      sortBy = 'createdAt',
      order = 'desc',
      page = '1',
      limit = '50',
    } = req.query;

    const filter: any = {};

    if (req.user?.role === 'manager' && req.user.assignedProjects?.length) {
      filter.projectId = { $in: req.user.assignedProjects };
    }

    if (typeof search === 'string' && search.trim().length > 0) {
      const safeSearch = escapeRegex(search.trim().slice(0, 100));
      filter.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { projectId: { $regex: safeSearch, $options: 'i' } },
        { district: { $regex: safeSearch, $options: 'i' } },
        { implementingAgency: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    if (sector && sector !== 'All') filter.sector = sector;
    if (ministry && ministry !== 'All') filter.ministry = ministry;
    if (state && state !== 'All') filter.state = state;
    if (riskLevel && riskLevel !== 'All') filter.riskLevel = riskLevel;
    if (status && status !== 'All') filter.status = status;

    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 50));
    const skip = (pageNum - 1) * limitNum;

    const safeSortBy = ALLOWED_SORT_FIELDS.has(sortBy as string) ? (sortBy as string) : 'createdAt';
    const sortOption: any = { [safeSortBy]: order === 'asc' ? 1 : -1 };

    const total = await ProjectRepo.countDocuments(filter);
    const projects = await ProjectRepo.find(filter, {
      sort: sortOption,
      skip,
      limit: limitNum,
    });

    res.status(200).json({
      success: true,
      data: projects,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        limit: limitNum,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getProjectById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const project = await ProjectRepo.findOne({
      $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { projectId: id.toUpperCase() }],
    });

    if (!project) {
      res.status(404).json({ success: false, message: 'Project not found' });
      return;
    }

    const milestones = await MilestoneRepo.find({ projectId: project.projectId });
    const issues = await IssueRepo.find({ projectId: project.projectId });

    res.status(200).json({
      success: true,
      data: project,
      milestones,
      issues,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createProject = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const projectData = req.body;
    const normalizedId = String(projectData.projectId).trim().toUpperCase();

    if (!projectData.projectId || !projectData.name) {
      res.status(400).json({ success: false, message: 'Project ID and Project Name are required.' });
      return;
    }

    const existing = await ProjectRepo.findOne({ projectId: normalizedId });
    if (existing) {
      res.status(409).json({ success: false, message: `Project ID ${normalizedId} already exists.` });
      return;
    }

    const sanitizedPayload: Record<string, any> = {};
    for (const key of UPDATABLE_PROJECT_FIELDS) {
      if (projectData[key] !== undefined) {
        sanitizedPayload[key] = projectData[key];
      }
    }
    if (!sanitizedPayload.description || !String(sanitizedPayload.description).trim()) {
      sanitizedPayload.description = `${projectData.name} (${projectData.sector || 'Infrastructure'})`;
    }
    if (sanitizedPayload.revisedCost === undefined) {
      sanitizedPayload.revisedCost = sanitizedPayload.approvedCost;
    }

    const preliminaryMetrics = calculateProjectRisk(sanitizedPayload as any);

    const newProject = await ProjectRepo.create({
      ...sanitizedPayload,
      projectId: normalizedId,
      riskScore: preliminaryMetrics.riskScore,
      riskLevel: preliminaryMetrics.riskCategory,
      cpi: preliminaryMetrics.cpi,
      spi: preliminaryMetrics.spi,
      projectedCostOverrun: preliminaryMetrics.projectedCostOverrun,
      projectedDelayMonths: preliminaryMetrics.projectedDelayMonths,
      predictedCompletionDate: preliminaryMetrics.predictedCompletionDate,
      aiRiskSummary: preliminaryMetrics.explanation,
    });

    await ActivityLogRepo.create({
      userId: req.user?._id.toString() || 'system',
      userName: req.user?.name || 'Administrator',
      userRole: req.user?.role || 'admin',
      action: 'PROJECT_CREATED',
      entityType: 'Project',
      entityId: newProject.projectId,
      details: `Registered new project: ${newProject.name} with approved cost ₹${newProject.approvedCost} Cr.`,
    });

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: newProject,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProject = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const project = await ProjectRepo.findOne({
      $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { projectId: id.toUpperCase() }],
    });

    if (!project) {
      res.status(404).json({ success: false, message: 'Project not found' });
      return;
    }

    if (
      req.user?.role === 'manager' &&
      req.user.assignedProjects?.length &&
      !req.user.assignedProjects.includes(project.projectId)
    ) {
      res.status(403).json({
        success: false,
        message: 'Forbidden: You can only modify projects assigned to your portfolio.',
      });
      return;
    }

    for (const [key, value] of Object.entries(req.body || {})) {
      if (UPDATABLE_PROJECT_FIELDS.has(key)) {
        (project as any)[key] = value;
      }
    }
    project.lastUpdated = new Date();

    const milestones = await MilestoneRepo.find({ projectId: project.projectId });
    const issues = await IssueRepo.find({ projectId: project.projectId });
    const metrics = calculateProjectRisk(project, milestones, issues);

    project.riskScore = metrics.riskScore;
    project.riskLevel = metrics.riskCategory;
    project.cpi = metrics.cpi;
    project.spi = metrics.spi;
    project.projectedCostOverrun = metrics.projectedCostOverrun;
    project.projectedDelayMonths = metrics.projectedDelayMonths;
    project.predictedCompletionDate = metrics.predictedCompletionDate;
    project.aiRiskSummary = metrics.explanation;

    await project.save();

    await ActivityLogRepo.create({
      userId: req.user?._id.toString() || 'system',
      userName: req.user?.name || 'User',
      userRole: req.user?.role || 'admin',
      action: 'PROJECT_UPDATED',
      entityType: 'Project',
      entityId: project.projectId,
      details: `Updated parameters for project ${project.projectId}`,
    });

    res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      data: project,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteProject = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const project = await ProjectRepo.findOneAndDelete({
      $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { projectId: id.toUpperCase() }],
    });

    if (!project) {
      res.status(404).json({ success: false, message: 'Project not found' });
      return;
    }

    await MilestoneRepo.deleteMany({ projectId: project.projectId });
    await IssueRepo.deleteMany({ projectId: project.projectId });

    await ActivityLogRepo.create({
      userId: req.user?._id.toString() || 'system',
      userName: req.user?.name || 'Administrator',
      userRole: req.user?.role || 'admin',
      action: 'PROJECT_DELETED',
      entityType: 'Project',
      entityId: project.projectId,
      details: `Deleted project: ${project.name} (${project.projectId})`,
    });

    res.status(200).json({
      success: true,
      message: 'Project and associated records deleted successfully',
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
