import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { UserRepo, ActivityLogRepo } from '../models/store';
import { IUser } from '../models/User';
import { config } from '../config/config';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../utils/logger';
import { PUBLIC_REGISTER_ROLES } from '../utils/validation';

const generateToken = (user: IUser): string => {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role, name: user.name },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn as jwt.SignOptions['expiresIn'] }
  );
};

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, role, department, organization, phone } = req.body;

    const existingUser = await UserRepo.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      res.status(409).json({ success: false, message: 'An account with this email already exists.' });
      return;
    }

    // Strict Access Control: Public self-registration cannot grant 'admin' role
    const safeRole =
      typeof role === 'string' && (PUBLIC_REGISTER_ROLES as readonly string[]).includes(role)
        ? role
        : 'officer';

    const user = await UserRepo.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: safeRole,
      department: department || 'MoSPI Monitoring Division',
      organization: organization || 'Government of India',
      phone: phone || ''
    });

    const token = generateToken(user);

    await ActivityLogRepo.create({
      userId: user._id.toString(),
      userName: user.name,
      userRole: user.role,
      action: 'USER_REGISTERED',
      entityType: 'User',
      entityId: user._id.toString(),
      details: `New account registered as ${user.role}`
    });

    logger.audit('User registered', { userId: user._id.toString(), role: user.role });

    res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        organization: user.organization
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Registration failed.' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    const normalizedEmail = email.toLowerCase().trim();
    const user = await UserRepo.findOne({ email: normalizedEmail });
    if (!user) {
      logger.warn('Failed login attempt for unknown email', {
        category: 'AUTH_FAILURE',
        email: normalizedEmail,
        ip: req.ip
      });
      res.status(401).json({ success: false, message: 'Invalid email or password.' });
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      logger.warn('Failed login attempt with invalid password', {
        category: 'AUTH_FAILURE',
        userId: user._id.toString(),
        ip: req.ip
      });
      res.status(401).json({ success: false, message: 'Invalid email or password.' });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({ success: false, message: 'Your account has been deactivated. Contact Administrator.' });
      return;
    }

    const token = generateToken(user);

    await ActivityLogRepo.create({
      userId: user._id.toString(),
      userName: user.name,
      userRole: user.role,
      action: 'USER_LOGIN',
      entityType: 'User',
      entityId: user._id.toString(),
      details: 'User logged in'
    });

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        organization: user.organization,
        assignedProjects: user.assignedProjects
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Login failed.' });
  }
};

export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated.' });
      return;
    }

    res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        department: req.user.department,
        organization: req.user.organization,
        phone: req.user.phone,
        avatar: req.user.avatar,
        assignedProjects: req.user.assignedProjects
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated.' });
      return;
    }

    const { name, department, organization, phone, password } = req.body;
    const user = await UserRepo.findById(req.user._id.toString());

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    if (name) user.name = name.trim();
    if (department) user.department = department.trim();
    if (organization) user.organization = organization.trim();
    if (phone !== undefined) user.phone = String(phone).trim();
    if (password && password.length >= 6) {
      user.password = password;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        organization: user.organization,
        phone: user.phone
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
