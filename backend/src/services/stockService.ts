import { StockMovement, Product, User } from '../models';

export const getStockMovements = async (options: {
  product_id?: string;
  type?: string;
  page?: number;
  limit?: number;
}) => {
  const whereClause: any = {};

  if (options.product_id && String(options.product_id).trim() !== '' && !isNaN(Number(options.product_id))) {
    whereClause.product_id = Number(options.product_id);
  }

  if (options.type && String(options.type).trim() !== '') {
    whereClause.movement_type = options.type;
  }

  const page = options.page && !isNaN(Number(options.page)) ? Math.max(1, Number(options.page)) : 1;
  const limit = options.limit && !isNaN(Number(options.limit)) ? Math.max(1, Number(options.limit)) : 10;
  const offset = (page - 1) * limit;

  const { count, rows } = await StockMovement.findAndCountAll({
    where: whereClause,
    include: [
      {
        model: Product,
        as: 'product',
        attributes: ['name', 'sku']
      },
      {
        model: User,
        as: 'creator',
        attributes: ['name', 'role']
      }
    ],
    order: [['id', 'DESC']],
    limit,
    offset
  });

  const formattedRows = rows.map((sm: any) => {
    const json = sm.toJSON();
    json.product_name = json.product ? json.product.name : '';
    json.sku = json.product ? json.product.sku : '';
    json.created_by_name = json.creator ? json.creator.name : null;
    json.created_by_role = json.creator ? json.creator.role : null;
    return json;
  });

  const totalPages = Math.ceil(count / limit) || 1;

  return {
    movements: formattedRows,
    pagination: {
      totalItems: count,
      totalPages,
      currentPage: page,
      limit
    }
  };
};

export const createStockMovement = async (data: {
  product_id: number;
  quantity: number;
  movement_type: 'IN' | 'OUT';
  reason?: string;
}, userId?: number | null) => {
  const productId = Number(data.product_id);
  if (isNaN(productId) || productId <= 0) {
    throw new Error('Valid Product ID is required');
  }

  const product = await Product.findByPk(productId);
  if (!product) {
    throw new Error(`Product ID ${productId} not found`);
  }

  const qty = Number(data.quantity);
  if (isNaN(qty) || qty <= 0) {
    throw new Error('Quantity must be a valid number greater than zero');
  }

  const currentStock = Number(product.current_stock || 0);

  if (data.movement_type === 'OUT' && currentStock < qty) {
    throw new Error(
      `Insufficient stock for product '${product.name}' (SKU: ${product.sku}). Available: ${currentStock}, Requested: ${qty}`
    );
  }

  const newStock = data.movement_type === 'IN'
    ? currentStock + qty
    : currentStock - qty;

  await product.update({ current_stock: newStock });

  const movement = await StockMovement.create({
    product_id: productId,
    quantity: qty,
    movement_type: data.movement_type,
    reason: data.reason || (data.movement_type === 'IN' ? 'Manual Restock' : 'Manual Dispatch'),
    created_by: userId || null
  });

  return {
    movement,
    newStock
  };
};

export default {
  getStockMovements,
  createStockMovement
};
