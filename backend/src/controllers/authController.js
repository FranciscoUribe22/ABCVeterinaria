import { asyncHandler } from '../utils/asyncHandler.js';
import * as authService from '../services/authService.js';
import { loginSchema, changePasswordSchema, updateProfileSchema, registerSchema } from '../validators/authValidators.js';

export const login = asyncHandler(async (req, res) => {
  const data = loginSchema.parse(req.body);
  const result = await authService.login(data);
  res.json(result);
});

export const register = asyncHandler(async (req, res) => {
  const data = registerSchema.parse(req.body);
  const result = await authService.registerClient(data);
  res.status(201).json(result);
});

export const me = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.user.id);
  res.json({ user });
});

export const logout = asyncHandler(async (req, res) => {
  res.json({ message: 'Sesión cerrada' });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const data = updateProfileSchema.parse(req.body);
  const user = await authService.updateOwnProfile(req.user.id, data);
  res.json({ user });
});

export const changePassword = asyncHandler(async (req, res) => {
  const data = changePasswordSchema.parse(req.body);
  const result = await authService.changeOwnPassword(req.user.id, data);
  res.json(result);
});
