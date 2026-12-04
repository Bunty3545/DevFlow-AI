import { Request, Response, NextFunction } from 'express';
import {
  FieldError,
  sanitizeValue,
  isNonEmptyString,
  isValidEmail,
  isFiniteNumberInRange,
  isValidDateValue,
  isOneOf,
  ALLOWED_ROLES,
  PUBLIC_REGISTER_ROLES,
  PROJECT_STATUSES,
  ISSUE_SEVERITIES,
  ISSUE_STATUSES,
  MILESTONE_STATUSES,
  UPDATE_REVIEW_STATUSES,
  EXPENDITURE_COMPONENTS,
} from '../utils/validation';

export type BodyValidator = (body: Record<string, any>) => FieldError[];

/**
 * Global middleware that sanitizes req.body and req.query against NoSQL operator
 * injection and prototype pollution on every request.
 */
export const sanitizeInputs = (req: Request, _res: Response, next: NextFunction): void => {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeValue(req.query) as any;
  }
  next();
};

export const validateBody = (validator: BodyValidator) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
    const errors = validator(body);
    if (errors.length > 0) {
      res.status(400).json({
        success: false,
        code: 'VALIDATION_ERROR',
        message: errors[0].message,
        errors,
      });
      return;
    }
    next();
  };
};

export const validateRegister: BodyValidator = (body) => {
  const errors: FieldError[] = [];
  if (!isNonEmptyString(body.name, 2, 120)) {
    errors.push({ field: 'name', message: 'Full name must be between 2 and 120 characters.' });
  }
  if (!isValidEmail(body.email)) {
    errors.push({ field: 'email', message: 'A valid official email address is required.' });
  }
  if (!isNonEmptyString(body.password, 6, 128)) {
    errors.push({ field: 'password', message: 'Password must be at least 6 characters long.' });
  }
  if (body.role !== undefined && !isOneOf(body.role, PUBLIC_REGISTER_ROLES)) {
    errors.push({
      field: 'role',
      message: 'Self-registration is restricted to officer, manager, or agency roles. Contact an Administrator for admin privileges.',
    });
  }
  return errors;
};

export const validateLogin: BodyValidator = (body) => {
  const errors: FieldError[] = [];
  if (!isValidEmail(body.email)) {
    errors.push({ field: 'email', message: 'Valid email address is required.' });
  }
  if (!isNonEmptyString(body.password, 1, 128)) {
    errors.push({ field: 'password', message: 'Password is required.' });
  }
  return errors;
};

export const validateUpdateProfile: BodyValidator = (body) => {
  const errors: FieldError[] = [];
  if (body.name !== undefined && !isNonEmptyString(body.name, 2, 120)) {
    errors.push({ field: 'name', message: 'Name must be between 2 and 120 characters.' });
  }
  if (body.password !== undefined && body.password !== '' && !isNonEmptyString(body.password, 6, 128)) {
    errors.push({ field: 'password', message: 'New password must be at least 6 characters long.' });
  }
  return errors;
};

export const validateCreateUser: BodyValidator = (body) => {
  const errors: FieldError[] = [];
  if (!isNonEmptyString(body.name, 2, 120)) {
    errors.push({ field: 'name', message: 'Full name must be between 2 and 120 characters.' });
  }
  if (!isValidEmail(body.email)) {
    errors.push({ field: 'email', message: 'Valid email address is required.' });
  }
  if (!isNonEmptyString(body.password, 6, 128)) {
    errors.push({ field: 'password', message: 'Password must be at least 6 characters long.' });
  }
  if (body.role !== undefined && !isOneOf(body.role, ALLOWED_ROLES)) {
    errors.push({ field: 'role', message: 'Invalid role specified.' });
  }
  return errors;
};

export const validateUpdateUser: BodyValidator = (body) => {
  const errors: FieldError[] = [];
  if (body.role !== undefined && !isOneOf(body.role, ALLOWED_ROLES)) {
    errors.push({ field: 'role', message: 'Invalid user role.' });
  }
  if (body.isActive !== undefined && typeof body.isActive !== 'boolean') {
    errors.push({ field: 'isActive', message: 'isActive must be a boolean.' });
  }
  if (body.assignedProjects !== undefined && !Array.isArray(body.assignedProjects)) {
    errors.push({ field: 'assignedProjects', message: 'assignedProjects must be an array of project IDs.' });
  }
  return errors;
};

export const validateCreateProject: BodyValidator = (body) => {
  const errors: FieldError[] = [];
  if (!isNonEmptyString(body.projectId, 3, 40) || !/^[A-Za-z0-9_-]+$/.test(body.projectId.trim())) {
    errors.push({ field: 'projectId', message: 'Project ID must be 3-40 alphanumeric/hyphen characters.' });
  }
  if (!isNonEmptyString(body.name, 3, 200)) {
    errors.push({ field: 'name', message: 'Project name must be between 3 and 200 characters.' });
  }
  if (!isNonEmptyString(body.sector, 2, 100)) {
    errors.push({ field: 'sector', message: 'Sector is required.' });
  }
  if (!isFiniteNumberInRange(body.approvedCost, 0.01, 10000000)) {
    errors.push({ field: 'approvedCost', message: 'Approved cost must be a positive number.' });
  }
  if (body.revisedCost !== undefined && !isFiniteNumberInRange(body.revisedCost, 0, 10000000)) {
    errors.push({ field: 'revisedCost', message: 'Revised cost must be a valid non-negative number.' });
  }
  if (body.actualExpenditure !== undefined && !isFiniteNumberInRange(body.actualExpenditure, 0, 10000000)) {
    errors.push({ field: 'actualExpenditure', message: 'Actual expenditure must be a valid non-negative number.' });
  }
  if (body.plannedProgress !== undefined && !isFiniteNumberInRange(body.plannedProgress, 0, 100)) {
    errors.push({ field: 'plannedProgress', message: 'Planned progress must be between 0 and 100.' });
  }
  if (body.actualProgress !== undefined && !isFiniteNumberInRange(body.actualProgress, 0, 100)) {
    errors.push({ field: 'actualProgress', message: 'Actual progress must be between 0 and 100.' });
  }
  if (body.latitude !== undefined && !isFiniteNumberInRange(body.latitude, -90, 90)) {
    errors.push({ field: 'latitude', message: 'Latitude must be between -90 and 90.' });
  }
  if (body.longitude !== undefined && !isFiniteNumberInRange(body.longitude, -180, 180)) {
    errors.push({ field: 'longitude', message: 'Longitude must be between -180 and 180.' });
  }
  if (body.status !== undefined && !isOneOf(body.status, PROJECT_STATUSES)) {
    errors.push({ field: 'status', message: 'Invalid project status.' });
  }
  return errors;
};

export const validateUpdateProject: BodyValidator = (body) => {
  const errors: FieldError[] = [];
  if (body.name !== undefined && !isNonEmptyString(body.name, 3, 200)) {
    errors.push({ field: 'name', message: 'Project name must be between 3 and 200 characters.' });
  }
  if (body.approvedCost !== undefined && !isFiniteNumberInRange(body.approvedCost, 0.01, 10000000)) {
    errors.push({ field: 'approvedCost', message: 'Approved cost must be positive.' });
  }
  if (body.revisedCost !== undefined && !isFiniteNumberInRange(body.revisedCost, 0, 10000000)) {
    errors.push({ field: 'revisedCost', message: 'Revised cost must be non-negative.' });
  }
  if (body.actualExpenditure !== undefined && !isFiniteNumberInRange(body.actualExpenditure, 0, 10000000)) {
    errors.push({ field: 'actualExpenditure', message: 'Actual expenditure must be non-negative.' });
  }
  if (body.plannedProgress !== undefined && !isFiniteNumberInRange(body.plannedProgress, 0, 100)) {
    errors.push({ field: 'plannedProgress', message: 'Planned progress must be between 0 and 100.' });
  }
  if (body.actualProgress !== undefined && !isFiniteNumberInRange(body.actualProgress, 0, 100)) {
    errors.push({ field: 'actualProgress', message: 'Actual progress must be between 0 and 100.' });
  }
  if (body.status !== undefined && !isOneOf(body.status, PROJECT_STATUSES)) {
    errors.push({ field: 'status', message: 'Invalid project status.' });
  }
  return errors;
};

export const validateProgressUpdate: BodyValidator = (body) => {
  const errors: FieldError[] = [];
  if (!isFiniteNumberInRange(body.physicalProgress, 0, 100)) {
    errors.push({ field: 'physicalProgress', message: 'Physical progress must be between 0 and 100%.' });
  }
  if (body.periodExpenditure !== undefined && !isFiniteNumberInRange(body.periodExpenditure, 0, 1000000)) {
    errors.push({ field: 'periodExpenditure', message: 'Period expenditure must be a non-negative number.' });
  }
  if (!isNonEmptyString(body.workCompletedSummary, 3, 4000)) {
    errors.push({ field: 'workCompletedSummary', message: 'Work completed summary (min 3 characters) is required.' });
  }
  return errors;
};

export const validateProgressReview: BodyValidator = (body) => {
  const errors: FieldError[] = [];
  if (!isOneOf(body.status, UPDATE_REVIEW_STATUSES)) {
    errors.push({ field: 'status', message: 'Review status must be Approved or Rejected.' });
  }
  return errors;
};

export const validateCreateIssue: BodyValidator = (body) => {
  const errors: FieldError[] = [];
  if (!isNonEmptyString(body.projectId, 2, 40)) {
    errors.push({ field: 'projectId', message: 'Valid projectId is required.' });
  }
  if (!isNonEmptyString(body.title, 3, 250)) {
    errors.push({ field: 'title', message: 'Issue title must be between 3 and 250 characters.' });
  }
  if (!isNonEmptyString(body.description, 5, 4000)) {
    errors.push({ field: 'description', message: 'Issue description must be at least 5 characters.' });
  }
  if (body.severity !== undefined && !isOneOf(body.severity, ISSUE_SEVERITIES)) {
    errors.push({ field: 'severity', message: 'Invalid issue severity.' });
  }
  if (body.dueDate !== undefined && body.dueDate !== '' && !isValidDateValue(body.dueDate)) {
    errors.push({ field: 'dueDate', message: 'Invalid dueDate format.' });
  }
  return errors;
};

export const validateUpdateIssue: BodyValidator = (body) => {
  const errors: FieldError[] = [];
  if (body.status !== undefined && !isOneOf(body.status, ISSUE_STATUSES)) {
    errors.push({ field: 'status', message: 'Invalid issue status.' });
  }
  if (body.severity !== undefined && !isOneOf(body.severity, ISSUE_SEVERITIES)) {
    errors.push({ field: 'severity', message: 'Invalid severity value.' });
  }
  return errors;
};

export const validateCreateMilestone: BodyValidator = (body) => {
  const errors: FieldError[] = [];
  if (!isNonEmptyString(body.projectId, 2, 40)) {
    errors.push({ field: 'projectId', message: 'Project ID is required.' });
  }
  if (!isNonEmptyString(body.title, 3, 200)) {
    errors.push({ field: 'title', message: 'Milestone title must be between 3 and 200 characters.' });
  }
  if (body.weightage !== undefined && !isFiniteNumberInRange(body.weightage, 1, 100)) {
    errors.push({ field: 'weightage', message: 'Weightage must be between 1 and 100.' });
  }
  if (body.plannedStartDate !== undefined && !isValidDateValue(body.plannedStartDate)) {
    errors.push({ field: 'plannedStartDate', message: 'Valid planned start date is required.' });
  }
  if (body.plannedCompletionDate !== undefined && !isValidDateValue(body.plannedCompletionDate)) {
    errors.push({ field: 'plannedCompletionDate', message: 'Valid planned completion date is required.' });
  }
  return errors;
};

export const validateUpdateMilestone: BodyValidator = (body) => {
  const errors: FieldError[] = [];
  if (body.progressPercentage !== undefined && !isFiniteNumberInRange(body.progressPercentage, 0, 100)) {
    errors.push({ field: 'progressPercentage', message: 'Progress percentage must be between 0 and 100.' });
  }
  if (body.status !== undefined && !isOneOf(body.status, MILESTONE_STATUSES)) {
    errors.push({ field: 'status', message: 'Invalid milestone status.' });
  }
  return errors;
};

export const validateExpenditure: BodyValidator = (body) => {
  const errors: FieldError[] = [];
  if (!isNonEmptyString(body.projectId, 2, 40)) {
    errors.push({ field: 'projectId', message: 'Project ID is required.' });
  }
  if (!isFiniteNumberInRange(body.actualAmount, 0.01, 10000000)) {
    errors.push({ field: 'actualAmount', message: 'Actual expenditure amount must be greater than 0.' });
  }
  if (body.plannedAmount !== undefined && !isFiniteNumberInRange(body.plannedAmount, 0, 10000000)) {
    errors.push({ field: 'plannedAmount', message: 'Planned amount must be a non-negative number.' });
  }
  if (body.component !== undefined && !isOneOf(body.component, EXPENDITURE_COMPONENTS)) {
    errors.push({ field: 'component', message: 'Invalid expenditure component.' });
  }
  return errors;
};

export const validateSettingsUpdate: BodyValidator = (body) => {
  const errors: FieldError[] = [];
  if (body.cpiCutoff !== undefined && !isFiniteNumberInRange(body.cpiCutoff, 0.1, 2.0)) {
    errors.push({ field: 'cpiCutoff', message: 'CPI threshold must be between 0.1 and 2.0.' });
  }
  if (body.spiCutoff !== undefined && !isFiniteNumberInRange(body.spiCutoff, 0.1, 2.0)) {
    errors.push({ field: 'spiCutoff', message: 'SPI threshold must be between 0.1 and 2.0.' });
  }
  if (body.criticalCutoff !== undefined && !isFiniteNumberInRange(body.criticalCutoff, 10, 100)) {
    errors.push({ field: 'criticalCutoff', message: 'Critical risk cutoff must be between 10 and 100.' });
  }
  if (body.geminiApiKey !== undefined && typeof body.geminiApiKey !== 'string') {
    errors.push({ field: 'geminiApiKey', message: 'Gemini API key must be a string.' });
  }
  return errors;
};

export const validateAiChat: BodyValidator = (body) => {
  const errors: FieldError[] = [];
  const hasMessage = isNonEmptyString(body.message, 1, 8000);
  const hasImage = Boolean(body.image && typeof body.image.data === 'string' && body.image.data.trim().length > 0);
  if (!hasMessage && !hasImage) {
    errors.push({ field: 'message', message: 'Either a non-empty message or an image payload is required.' });
  }
  return errors;
};
