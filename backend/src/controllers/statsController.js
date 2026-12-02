import { asyncHandler } from '../utils/asyncHandler.js';
import * as statsService from '../services/statsService.js';

export const getStats = asyncHandler(async (req, res) => {
  const stats = await statsService.getStats({ from: req.query.from, to: req.query.to });
  res.json(stats);
});
