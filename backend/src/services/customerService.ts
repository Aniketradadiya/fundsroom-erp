import { Op } from 'sequelize';
import { Customer, FollowUp, Challan, User } from '../models';

export const getAllCustomers = async (options: {
  search?: string;
  status?: string;
  type?: string;
  page?: number;
  limit?: number;
}) => {
  const whereClause: any = {};

  if (options.search) {
    const searchPattern = `%${options.search}%`;
    whereClause[Op.or] = [
      { name: { [Op.iLike]: searchPattern } },
      { mobile: { [Op.iLike]: searchPattern } },
      { email: { [Op.iLike]: searchPattern } },
      { business_name: { [Op.iLike]: searchPattern } }
    ];
  }

  if (options.status) {
    whereClause.status = options.status;
  }

  if (options.type) {
    whereClause.customer_type = options.type;
  }

  const page = options.page && !isNaN(Number(options.page)) ? Math.max(1, Number(options.page)) : 1;
  const limit = options.limit && !isNaN(Number(options.limit)) ? Math.max(1, Number(options.limit)) : 10;
  const offset = (page - 1) * limit;

  const { count, rows } = await Customer.findAndCountAll({
    where: whereClause,
    order: [['id', 'DESC']],
    limit,
    offset
  });

  const totalPages = Math.ceil(count / limit) || 1;

  return {
    customers: rows,
    pagination: {
      totalItems: count,
      totalPages,
      currentPage: page,
      limit
    }
  };
};

export const getCustomerById = async (id: number) => {
  return await Customer.findByPk(id);
};

export const getCustomerDetailsWithHistory = async (id: number) => {
  const customer = await Customer.findByPk(id);
  if (!customer) return null;

  const followUps = await FollowUp.findAll({
    where: { customer_id: id },
    include: [
      {
        model: User,
        as: 'creator',
        attributes: ['name']
      }
    ],
    order: [['created_at', 'DESC']]
  });

  const formattedFollowUps = followUps.map((f: any) => {
    const json = f.toJSON();
    json.created_by_name = json.creator ? json.creator.name : null;
    return json;
  });

  const challans = await Challan.findAll({
    where: { customer_id: id },
    attributes: ['id', 'challan_number', 'total_quantity', 'total_amount', 'status', 'created_at'],
    order: [['id', 'DESC']]
  });

  return {
    customer,
    followUps: formattedFollowUps,
    challans
  };
};

export const createCustomer = async (data: {
  name: string;
  mobile: string;
  email?: string | null;
  business_name?: string | null;
  gst_number?: string | null;
  customer_type: 'Retail' | 'Wholesale' | 'Distributor';
  address?: string | null;
  status?: 'Lead' | 'Active' | 'Inactive';
  follow_up_date?: string | null;
  notes?: string | null;
}) => {
  return await Customer.create({
    name: data.name,
    mobile: data.mobile,
    email: data.email || null,
    business_name: data.business_name || null,
    gst_number: data.gst_number || null,
    customer_type: data.customer_type,
    address: data.address || null,
    status: data.status || 'Lead',
    follow_up_date: data.follow_up_date || null,
    notes: data.notes || null
  });
};

export const updateCustomer = async (id: number, data: any) => {
  const customer = await Customer.findByPk(id);
  if (!customer) return null;

  return await customer.update({
    name: data.name,
    mobile: data.mobile,
    email: data.email || null,
    business_name: data.business_name || null,
    gst_number: data.gst_number || null,
    customer_type: data.customer_type,
    address: data.address || null,
    status: data.status,
    follow_up_date: data.follow_up_date || null,
    notes: data.notes || null
  });
};

export const deleteCustomer = async (id: number) => {
  const customer = await Customer.findByPk(id);
  if (!customer) return false;
  await customer.destroy();
  return true;
};

export const addFollowUp = async (customerId: number, note: string, followUpDate?: string | null, userId?: number | null) => {
  const followUp = await FollowUp.create({
    customer_id: customerId,
    note,
    follow_up_date: followUpDate || null,
    created_by: userId || null
  });

  if (followUpDate) {
    const customer = await Customer.findByPk(customerId);
    if (customer) {
      await customer.update({ follow_up_date: followUpDate });
    }
  }

  return followUp;
};

export default {
  getAllCustomers,
  getCustomerById,
  getCustomerDetailsWithHistory,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  addFollowUp
};
