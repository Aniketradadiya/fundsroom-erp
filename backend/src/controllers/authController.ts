import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import userService from '../services/userService';
import { AuthRequest } from '../middleware/auth';
import env from '../utils/env';

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const userInstance = await userService.findUserByEmail(email);

    if (!userInstance) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const user = userInstance.toJSON ? userInstance.toJSON() : userInstance;
    const userPassword = user.password || '';

    if (!userPassword) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(String(password), String(userPassword));

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const userId = Number(user.id);
    const userRole = String(user.role || 'Sales');
    const userName = String(user.name || 'User');
    const userEmail = String(user.email || email);

    const token = jwt.sign(
      { id: userId, email: userEmail, role: userRole, name: userName },
      env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: userId,
        name: userName,
        email: userEmail,
        role: userRole
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }

    const userInstance = await userService.findUserById(req.user.id);

    if (!userInstance) {
      return res.json({
        success: true,
        user: {
          id: req.user.id,
          name: req.user.name || 'User',
          email: req.user.email,
          role: req.user.role || 'Sales'
        }
      });
    }

    const user = userInstance.toJSON ? userInstance.toJSON() : userInstance;

    return res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getUsers = async (req: AuthRequest, res: Response) => {
  try {
    const users = await userService.getAllUsers();
    return res.json({ success: true, users });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createUser = async (req: AuthRequest, res: Response) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ success: false, message: 'Name, email, password and role are required' });
    }

    const existing = await userService.findUserByEmail(email);
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await userService.createUser({
      name,
      email,
      password: hashedPassword,
      role
    });

    return res.status(201).json({
      success: true,
      message: 'User created successfully',
      userId: newUser.id
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }

    const existing = await userService.findUserByEmail(email);
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email is already registered' });
    }

    const userRole = role || 'Sales';
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await userService.createUser({
      name,
      email,
      password: hashedPassword,
      role: userRole
    });

    const rawUser = newUser.toJSON ? newUser.toJSON() : newUser;
    const userId = Number(rawUser.id);

    const token = jwt.sign(
      { id: userId, email: rawUser.email, role: userRole, name },
      env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: {
        id: userId,
        name,
        email: rawUser.email,
        role: userRole
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export default {
  login,
  getMe,
  getUsers,
  createUser,
  register
};
