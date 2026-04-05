import { User } from '../models/User.js';
import { ROLES, roleValues } from '../constants/roles.js';
import { signToken } from '../services/tokenService.js';
import { ApiError } from '../utils/ApiError.js';

export async function register(req, res, next) {
  try {
    const { email, password, name, role } = req.body;
    const exists = await User.findOne({ email });
    if (exists) {
      throw new ApiError(409, 'Email already registered');
    }
    let assignedRole = ROLES.VIEWER;
    if (role && roleValues().includes(role) && role !== ROLES.ADMIN) {
      assignedRole = role;
    }
    const passwordHash = await User.hashPassword(password);
    const user = await User.create({
      email,
      passwordHash,
      name,
      role: assignedRole,
    });
    const token = signToken(user._id, user.role);
    res.status(201).json({
      success: true,
      data: { user, token },
    });
  } catch (e) {
    next(e);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !(await user.comparePassword(password))) {
      throw new ApiError(401, 'Invalid email or password');
    }
    if (!user.isActive) {
      throw new ApiError(403, 'Account is inactive');
    }
    const token = signToken(user._id, user.role);
    res.json({
      success: true,
      data: {
        user: user.toJSON(),
        token,
      },
    });
  } catch (e) {
    next(e);
  }
}

export async function me(req, res) {
  res.json({ success: true, data: { user: req.user } });
}
