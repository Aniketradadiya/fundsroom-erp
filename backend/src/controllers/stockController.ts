import { Response } from 'express';
import stockService from '../services/stockService';
import { AuthRequest } from '../middleware/auth';

export const getStockMovements = async (req: AuthRequest, res: Response) => {
  try {
    const { product_id, type, page, limit } = req.query;

    const result = await stockService.getStockMovements({
      product_id: product_id as string,
      type: type as string,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined
    });

    return res.json({
      success: true,
      movements: result.movements,
      pagination: result.pagination
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createStockMovement = async (req: AuthRequest, res: Response) => {
  try {
    const { product_id, quantity, movement_type, reason } = req.body;
    const userId = req.user?.id || null;

    const parsedProductId = Number(product_id);
    const parsedQuantity = Number(quantity);

    if (isNaN(parsedProductId) || parsedProductId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid Product ID is required'
      });
    }

    if (isNaN(parsedQuantity) || parsedQuantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a valid number greater than zero'
      });
    }

    if (!movement_type || (movement_type !== 'IN' && movement_type !== 'OUT')) {
      return res.status(400).json({ success: false, message: 'Movement type must be IN or OUT' });
    }

    const { movement, newStock } = await stockService.createStockMovement(
      { product_id: parsedProductId, quantity: parsedQuantity, movement_type, reason },
      userId
    );

    return res.status(201).json({
      success: true,
      message: `Stock successfully updated. New stock: ${newStock}`,
      movementId: movement.id,
      newStock
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export default {
  getStockMovements,
  createStockMovement
};
