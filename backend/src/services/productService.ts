import { Op, Sequelize } from 'sequelize';
import { Product, StockMovement, User } from '../models';

export const getAllProducts = async (options: {
  search?: string;
  low_stock?: string;
  category?: string;
  page?: number;
  limit?: number;
}) => {
  const whereClause: any = {};

  if (options.search) {
    const searchPattern = `%${options.search}%`;
    whereClause[Op.or] = [
      { name: { [Op.iLike]: searchPattern } },
      { sku: { [Op.iLike]: searchPattern } },
      { category: { [Op.iLike]: searchPattern } }
    ];
  }

  if (options.category) {
    whereClause.category = options.category;
  }

  if (options.low_stock === 'true') {
    whereClause[Op.and] = Sequelize.where(
      Sequelize.col('current_stock'),
      '<=',
      Sequelize.col('min_stock_quantity')
    );
  }

  const page = options.page && !isNaN(Number(options.page)) ? Math.max(1, Number(options.page)) : 1;
  const limit = options.limit && !isNaN(Number(options.limit)) ? Math.max(1, Number(options.limit)) : 10;
  const offset = (page - 1) * limit;

  const { count, rows } = await Product.findAndCountAll({
    where: whereClause,
    order: [['id', 'DESC']],
    limit,
    offset
  });

  const formattedRows = rows.map((p: any) => {
    const json = p.toJSON();
    json.is_low_stock = json.current_stock <= json.min_stock_quantity ? 1 : 0;
    return json;
  });

  const totalPages = Math.ceil(count / limit) || 1;

  return {
    products: formattedRows,
    pagination: {
      totalItems: count,
      totalPages,
      currentPage: page,
      limit
    }
  };
};

export const getProductById = async (id: number) => {
  const product = await Product.findByPk(id);
  if (!product) return null;

  const movementsList = await StockMovement.findAll({
    where: { product_id: id },
    include: [
      {
        model: User,
        as: 'creator',
        attributes: ['name']
      }
    ],
    order: [['created_at', 'DESC']]
  });

  const movements = movementsList.map((m: any) => {
    const json = m.toJSON();
    json.created_by_name = json.creator ? json.creator.name : null;
    return json;
  });

  return {
    product,
    movements
  };
};

export const findProductBySku = async (sku: string, excludeId?: number) => {
  const whereClause: any = { sku: sku.trim() };
  if (excludeId) {
    whereClause.id = { [Op.ne]: excludeId };
  }
  return await Product.findOne({ where: whereClause });
};

export const createProduct = async (data: {
  name: string;
  sku: string;
  category?: string;
  unit_price: number;
  current_stock?: number;
  min_stock_quantity?: number;
  warehouse_location?: string;
}, userId?: number | null) => {
  const initialStock = Number(data.current_stock) || 0;

  const newProduct = await Product.create({
    name: data.name,
    sku: data.sku.trim(),
    category: data.category || 'General',
    unit_price: Number(data.unit_price),
    current_stock: initialStock,
    min_stock_quantity: Number(data.min_stock_quantity) || 0,
    warehouse_location: data.warehouse_location || 'Main Warehouse'
  });

  const createdProductId = Number(newProduct.id || newProduct.getDataValue('id'));

  if (initialStock > 0 && !isNaN(createdProductId) && createdProductId > 0) {
    await StockMovement.create({
      product_id: createdProductId,
      quantity: initialStock,
      movement_type: 'IN',
      reason: 'Initial Stock Creation',
      created_by: userId || null
    });
  }

  return newProduct;
};

export const updateProduct = async (id: number, data: any) => {
  const product = await Product.findByPk(id);
  if (!product) return null;

  return await product.update({
    name: data.name,
    sku: data.sku.trim(),
    category: data.category,
    unit_price: Number(data.unit_price),
    min_stock_quantity: Number(data.min_stock_quantity),
    warehouse_location: data.warehouse_location
  });
};

export const deleteProduct = async (id: number) => {
  const product = await Product.findByPk(id);
  if (!product) return false;
  await product.destroy();
  return true;
};

export default {
  getAllProducts,
  getProductById,
  findProductBySku,
  createProduct,
  updateProduct,
  deleteProduct
};
