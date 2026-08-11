import { Response } from 'express';
import challanService from '../services/challanService';
import { AuthRequest } from '../middleware/auth';

export const getChallans = async (req: AuthRequest, res: Response) => {
  try {
    const { status, search, customer_id, page, limit } = req.query;

    const result = await challanService.getAllChallans({
      status: status as string,
      search: search as string,
      customer_id: customer_id as string,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined
    });

    return res.json({
      success: true,
      challans: result.challans,
      pagination: result.pagination
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getChallanById = async (req: AuthRequest, res: Response) => {
  try {
    const challanId = Number(req.params.id);

    const data = await challanService.getChallanById(challanId);
    if (!data) {
      return res.status(404).json({ success: false, message: 'Sales Challan not found' });
    }

    return res.json({
      success: true,
      challan: data.challan,
      items: data.items
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createChallan = async (req: AuthRequest, res: Response) => {
  try {
    const { customer_id, items, status, notes } = req.body;
    const userId = req.user?.id || null;

    if (!customer_id || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Customer ID and at least one item are required'
      });
    }

    const { newChallan, challanNumber, totalAmount, challanStatus } = await challanService.createChallan(
      { customer_id: Number(customer_id), items, status, notes },
      userId
    );

    return res.status(201).json({
      success: true,
      message: `Sales Challan ${challanNumber} created as ${challanStatus}`,
      challanId: newChallan.id,
      challan_number: challanNumber,
      total_amount: totalAmount,
      status: challanStatus
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const confirmChallan = async (req: AuthRequest, res: Response) => {
  try {
    const challanId = Number(req.params.id);
    const userId = req.user?.id || null;

    const challan = await challanService.confirmChallan(challanId, userId);

    return res.json({
      success: true,
      message: `Sales Challan ${challan.challan_number} confirmed successfully. Stock has been updated.`,
      challan_number: challan.challan_number
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const cancelChallan = async (req: AuthRequest, res: Response) => {
  try {
    const challanId = Number(req.params.id);

    const challan = await challanService.cancelChallan(challanId);

    return res.json({
      success: true,
      message: `Sales Challan ${challan.challan_number} cancelled successfully`,
      challan_number: challan.challan_number
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export default {
  getChallans,
  getChallanById,
  createChallan,
  confirmChallan,
  cancelChallan
};
