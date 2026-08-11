import { Response } from 'express';
import dashboardService from '../services/dashboardService';
import { AuthRequest } from '../middleware/auth';

export const getDashboardStats = async (req: AuthRequest, res: Response) => {
  try {
    const data = await dashboardService.getDashboardStats();
    return res.json({
      success: true,
      stats: data.stats,
      recentChallans: data.recentChallans,
      recentStockMovements: data.recentStockMovements,
      lowStockProducts: data.lowStockProducts
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
