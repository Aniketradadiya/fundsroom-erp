import { Response } from 'express';
import customerService from '../services/customerService';
import { AuthRequest } from '../middleware/auth';

export const getCustomers = async (req: AuthRequest, res: Response) => {
  try {
    const { search, status, type, page, limit } = req.query;

    const result = await customerService.getAllCustomers({
      search: search as string,
      status: status as string,
      type: type as string,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined
    });

    return res.json({
      success: true,
      customers: result.customers,
      pagination: result.pagination
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getCustomerById = async (req: AuthRequest, res: Response) => {
  try {
    const customerId = Number(req.params.id);

    const data = await customerService.getCustomerDetailsWithHistory(customerId);
    if (!data) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    return res.json({
      success: true,
      customer: data.customer,
      followUps: data.followUps,
      challans: data.challans
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createCustomer = async (req: AuthRequest, res: Response) => {
  try {
    const {
      name,
      mobile,
      email,
      business_name,
      gst_number,
      customer_type,
      address,
      status,
      follow_up_date,
      notes
    } = req.body;

    if (!name || !mobile || !customer_type) {
      return res.status(400).json({
        success: false,
        message: 'Name, Mobile Number, and Customer Type are required'
      });
    }

    const customer = await customerService.createCustomer({
      name,
      mobile,
      email,
      business_name,
      gst_number,
      customer_type,
      address,
      status,
      follow_up_date,
      notes
    });

    return res.status(201).json({
      success: true,
      message: 'Customer added successfully',
      customerId: customer.id
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCustomer = async (req: AuthRequest, res: Response) => {
  try {
    const customerId = Number(req.params.id);

    const updatedCustomer = await customerService.updateCustomer(customerId, req.body);
    if (!updatedCustomer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    return res.json({ success: true, message: 'Customer updated successfully' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteCustomer = async (req: AuthRequest, res: Response) => {
  try {
    const customerId = Number(req.params.id);

    const deleted = await customerService.deleteCustomer(customerId);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    return res.json({ success: true, message: 'Customer deleted successfully' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const addFollowUp = async (req: AuthRequest, res: Response) => {
  try {
    const customerId = Number(req.params.id);
    const { note, follow_up_date } = req.body;
    const userId = req.user?.id || null;

    if (!note) {
      return res.status(400).json({ success: false, message: 'Follow-up note is required' });
    }

    const followUp = await customerService.addFollowUp(customerId, note, follow_up_date, userId);

    return res.status(201).json({
      success: true,
      message: 'Follow-up note added',
      followUpId: followUp.id
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export default {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  addFollowUp
};
