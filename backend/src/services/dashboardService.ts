import { Sequelize } from 'sequelize';
import { Customer, Product, Challan, StockMovement } from '../models';

export const getDashboardStats = async () => {
  const totalCustomers = await Customer.count();
  const totalProducts = await Product.count();
  const totalChallans = await Challan.count();

  const lowStockCount = await Product.count({
    where: Sequelize.where(
      Sequelize.col('current_stock'),
      '<=',
      Sequelize.col('min_stock_quantity')
    )
  });

  const stockValueResult: any = await Product.findAll({
    attributes: [
      [Sequelize.fn('SUM', Sequelize.literal('current_stock * unit_price')), 'total_val']
    ],
    raw: true
  });
  const totalStockValue = Number(stockValueResult[0]?.total_val || 0);

  const draftChallans = await Challan.count({ where: { status: 'Draft' } });
  const confirmedChallans = await Challan.count({ where: { status: 'Confirmed' } });

  const recentChallansList = await Challan.findAll({
    attributes: ['id', 'challan_number', 'total_quantity', 'total_amount', 'status', 'created_at'],
    include: [
      {
        model: Customer,
        as: 'customer',
        attributes: ['name']
      }
    ],
    order: [['id', 'DESC']],
    limit: 5
  });

  const recentChallans = recentChallansList.map((c: any) => {
    const json = c.toJSON();
    json.customer_name = json.customer ? json.customer.name : '';
    return json;
  });

  const recentStockMovementsList = await StockMovement.findAll({
    attributes: ['id', 'quantity', 'movement_type', 'reason', 'created_at'],
    include: [
      {
        model: Product,
        as: 'product',
        attributes: ['name', 'sku']
      }
    ],
    order: [['id', 'DESC']],
    limit: 5
  });

  const recentStockMovements = recentStockMovementsList.map((sm: any) => {
    const json = sm.toJSON();
    json.product_name = json.product ? json.product.name : '';
    json.sku = json.product ? json.product.sku : '';
    return json;
  });

  const lowStockProducts = await Product.findAll({
    attributes: ['id', 'name', 'sku', 'current_stock', 'min_stock_quantity', 'warehouse_location'],
    where: Sequelize.where(
      Sequelize.col('current_stock'),
      '<=',
      Sequelize.col('min_stock_quantity')
    ),
    order: [['current_stock', 'ASC']]
  });

  return {
    stats: {
      totalCustomers,
      totalProducts,
      totalChallans,
      draftChallans,
      confirmedChallans,
      lowStockCount,
      totalStockValue
    },
    recentChallans,
    recentStockMovements,
    lowStockProducts
  };
};

export default {
  getDashboardStats
};
