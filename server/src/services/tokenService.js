import jwt from 'jsonwebtoken';

export function signToken(userId, role) {
  return jwt.sign(
    { sub: userId.toString(), role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}
