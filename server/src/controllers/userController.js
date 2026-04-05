import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { ROLES, roleValues } from '../constants/roles.js';
import { ApiError } from '../utils/ApiError.js';

export async function listUsers(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;
    const search = (req.query.search || '').trim();

    const filter = {};
    if (search) {
      filter.$or = [
        { name: new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') },
        { email: new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') },
      ];
    }
    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === 'true';
    }
    if (req.query.role && roleValues().includes(req.query.role)) {
      filter.role = req.query.role;
    }

    const [items, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: items,
      meta: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
    });
  } catch (e) {
    next(e);
  }
}

export async function getUser(req, res, next) {
  try {
    const user = await User.findById(req.params.id).lean();
    if (!user) throw new ApiError(404, 'User not found');
    res.json({ success: true, data: user });
  } catch (e) {
    next(e);
  }
}

export async function createUser(req, res, next) {
  try {
    const { email, password, name, role, isActive } = req.body;
    const exists = await User.findOne({ email });
    if (exists) throw new ApiError(409, 'Email already in use');
    const passwordHash = await User.hashPassword(password);
    const user = await User.create({
      email,
      passwordHash,
      name,
      role: role || ROLES.VIEWER,
      isActive: isActive !== false,
    });
    res.status(201).json({ success: true, data: user });
  } catch (e) {
    next(e);
  }
}

export async function updateUser(req, res, next) {
  try {
    const { name, role, isActive, password } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) throw new ApiError(404, 'User not found');

    if (user._id.equals(req.user._id) && role && role !== user.role) {
      throw new ApiError(400, 'You cannot change your own role');
    }

    if (name !== undefined) user.name = name;
    if (role !== undefined) {
      if (!roleValues().includes(role)) throw new ApiError(400, 'Invalid role');
      user.role = role;
    }
    if (isActive !== undefined) {
      if (user._id.equals(req.user._id) && isActive === false) {
        throw new ApiError(400, 'You cannot deactivate yourself');
      }
      user.isActive = isActive;
    }
    if (password) {
      user.passwordHash = await User.hashPassword(password);
    }
    await user.save();
    res.json({ success: true, data: user });
  } catch (e) {
    next(e);
  }
}

export async function deleteUser(req, res, next) {
  try {
    const id = req.params.id;
    if (new mongoose.Types.ObjectId(id).equals(req.user._id)) {
      throw new ApiError(400, 'You cannot delete your own account');
    }
    const user = await User.findByIdAndDelete(id);
    if (!user) throw new ApiError(404, 'User not found');
    res.json({ success: true, message: 'User deleted' });
  } catch (e) {
    next(e);
  }
}
