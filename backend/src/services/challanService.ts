import { Op } from 'sequelize';
import { Challan, ChallanItem, Customer, Product, StockMovement, User } from '../models';

export const getAllChallans = async (options: {
  status?: string;
  search?: string;
  customer_id?: string;
  page?: number;
  limit?: number;
}) => {
  const whereClause: any = {};

  if (options.status) {
    whereClause.status = options.status;
  }

  if (options.customer_id) {
    whereClause.customer_id = options.customer_id;
  }

  if (options.search) {
    const searchPattern = `%${options.search}%`;
    whereClause[Op.or] = [
      { challan_number: { [Op.iLike]: searchPattern } },
      { '$customer.name$': { [Op.iLike]: searchPattern } },
      { '$customer.business_name$': { [Op.iLike]: searchPattern } }
    ];
  }

  const page = options.page && !isNaN(Number(options.page)) ? Math.max(1, Number(options.page)) : 1;
  const limit = options.limit && !isNaN(Number(options.limit)) ? Math.max(1, Number(options.limit)) : 10;
  const offset = (page - 1) * limit;

  const { count, rows } = await Challan.findAndCountAll({
    where: whereClause,
    include: [
      {
        model: Customer,
        as: 'customer',
        attributes: ['name', 'business_name']
      },
      {
        model: User,
        as: 'creator',
        attributes: ['name']
      }
    ],
    order: [['id', 'DESC']],
    limit,
    offset,
    distinct: true
  });

  const formattedRows = rows.map((c: any) => {
    const json = c.toJSON();
    json.customer_name = json.customer ? json.customer.name : '';
    json.business_name = json.customer ? json.customer.business_name : null;
    json.created_by_name = json.creator ? json.creator.name : null;
    return json;
  });

  const totalPages = Math.ceil(count / limit) || 1;

  return {
    challans: formattedRows,
    pagination: {
      totalItems: count,
      totalPages,
      currentPage: page,
      limit
    }
  };
};

export const getChallanById = async (id: number) => {
  const challanRecord = await Challan.findByPk(id, {
    include: [
      {
        model: Customer,
        as: 'customer',
        attributes: ['name', 'mobile', 'email', 'business_name', 'gst_number', 'address']
      },
      {
        model: User,
        as: 'creator',
        attributes: ['name', 'role']
      }
    ]
  });

  if (!challanRecord) return null;

  const challanJson = challanRecord.toJSON();
  const challan = {
    ...challanJson,
    customer_name: challanJson.customer ? challanJson.customer.name : '',
    customer_mobile: challanJson.customer ? challanJson.customer.mobile : '',
    customer_email: challanJson.customer ? challanJson.customer.email : '',
    business_name: challanJson.customer ? challanJson.customer.business_name : '',
    gst_number: challanJson.customer ? challanJson.customer.gst_number : '',
    customer_address: challanJson.customer ? challanJson.customer.address : '',
    created_by_name: challanJson.creator ? challanJson.creator.name : null,
    created_by_role: challanJson.creator ? challanJson.creator.role : null
  };

  const itemsList = await ChallanItem.findAll({
    where: { challan_id: id },
    include: [
      {
        model: Product,
        as: 'product',
        attributes: ['current_stock']
      }
    ]
  });

  const items = itemsList.map((ci: any) => {
    const json = ci.toJSON();
    json.current_product_stock = json.product ? json.product.current_stock : 0;
    return json;
  });

  return {
    challan,
    items
  };
};

export const createChallan = async (data: {
  customer_id: number;
  items: any[];
  status?: string;
  notes?: string;
}, userId?: number | null) => {
  const customer = await Customer.findByPk(data.customer_id);
  if (!customer) {
    throw new Error('Selected customer does not exist');
  }

  const totalCount = await Challan.count();
  const year = new Date().getFullYear();
  const challanNumber = `CH-${year}-${String(totalCount + 1).padStart(4, '0')}`;

  let totalQuantity = 0;
  let totalAmount = 0;
  const preparedItems: any[] = [];

  for (const item of data.items) {
    if (!item.product_id || !item.quantity || Number(item.quantity) <= 0) {
      throw new Error('Each item must have a valid product_id and quantity > 0');
    }

    const product = await Product.findByPk(Number(item.product_id));
    if (!product) {
      throw new Error(`Product ID ${item.product_id} not found`);
    }

    const qty = Number(item.quantity);
    const unitPrice = Number(item.unit_price) || Number(product.unit_price || 0);

    totalQuantity += qty;
    totalAmount += qty * unitPrice;

    preparedItems.push({
      product_id: Number(product.id || product.getDataValue('id')),
      product_name: String(product.name || product.getDataValue('name') || 'Item'),
      sku: String(product.sku || product.getDataValue('sku') || 'SKU'),
      unit_price: unitPrice,
      quantity: qty,
      current_stock: Number(product.current_stock || product.getDataValue('current_stock') || 0),
      productInstance: product
    });
  }

  const challanStatus = data.status === 'Confirmed' ? 'Confirmed' : 'Draft';

  if (challanStatus === 'Confirmed') {
    for (const pItem of preparedItems) {
      if (pItem.current_stock < pItem.quantity) {
        throw new Error(
          `Insufficient stock for product '${pItem.product_name}' (SKU: ${pItem.sku}). Requested: ${pItem.quantity}, Available: ${pItem.current_stock}`
        );
      }
    }
  }

  const newChallan = await Challan.create({
    challan_number: challanNumber,
    customer_id: data.customer_id,
    total_quantity: totalQuantity,
    total_amount: totalAmount,
    status: challanStatus,
    notes: data.notes || null,
    created_by: userId || null
  });

  const createdChallanId = Number(newChallan.id || newChallan.getDataValue('id'));

  for (const pItem of preparedItems) {
    await ChallanItem.create({
      challan_id: createdChallanId,
      product_id: pItem.product_id,
      product_name: pItem.product_name,
      sku: pItem.sku,
      unit_price: pItem.unit_price,
      quantity: pItem.quantity
    });
  }

  if (challanStatus === 'Confirmed') {
    for (const pItem of preparedItems) {
      const newStock = pItem.current_stock - pItem.quantity;
      await pItem.productInstance.update({ current_stock: newStock });
      await StockMovement.create({
        product_id: pItem.product_id,
        quantity: pItem.quantity,
        movement_type: 'OUT',
        reason: `Sales Challan #${challanNumber}`,
        created_by: userId || null
      });
    }
  }

  return {
    newChallan,
    challanNumber,
    totalAmount,
    challanStatus
  };
};

export const confirmChallan = async (id: number, userId?: number | null) => {
  const challan = await Challan.findByPk(id);
  if (!challan) {
    throw new Error('Sales Challan not found');
  }

  if (challan.status === 'Confirmed') {
    throw new Error('Sales Challan is already confirmed');
  }

  if (challan.status === 'Cancelled') {
    throw new Error('Cannot confirm a cancelled challan');
  }

  const items = await ChallanItem.findAll({
    where: { challan_id: id },
    include: [
      {
        model: Product,
        as: 'product'
      }
    ]
  });

  if (!items || items.length === 0) {
    throw new Error('Challan has no line items');
  }

  for (const item of items) {
    const prod = (item as any).product;
    if (!prod || prod.current_stock < item.quantity) {
      throw new Error(
        `Insufficient stock for product '${item.product_name}' (SKU: ${item.sku}). Requested: ${item.quantity}, Available: ${prod ? prod.current_stock : 0}`
      );
    }
  }

  for (const item of items) {
    const prod = (item as any).product;
    const newStock = prod.current_stock - item.quantity;
    await prod.update({ current_stock: newStock });
    await StockMovement.create({
      product_id: item.product_id,
      quantity: item.quantity,
      movement_type: 'OUT',
      reason: `Sales Challan #${challan.challan_number}`,
      created_by: userId || null
    });
  }

  await challan.update({ status: 'Confirmed' });

  return challan;
};

export const cancelChallan = async (id: number) => {
  const challan = await Challan.findByPk(id);
  if (!challan) {
    throw new Error('Sales Challan not found');
  }

  if (challan.status === 'Confirmed') {
    throw new Error('Cannot cancel an already confirmed sales challan');
  }

  await challan.update({ status: 'Cancelled' });
  return challan;
};

export default {
  getAllChallans,
  getChallanById,
  createChallan,
  confirmChallan,
  cancelChallan
};
