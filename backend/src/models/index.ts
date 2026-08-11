import User from './User';
import Customer from './Customer';
import Product from './Product';
import StockMovement from './StockMovement';
import Challan from './Challan';
import ChallanItem from './ChallanItem';
import FollowUp from './FollowUp';

// Relationships & Associations

// Customer <-> Challan
Customer.hasMany(Challan, { foreignKey: 'customer_id', as: 'challans' });
Challan.belongsTo(Customer, { foreignKey: 'customer_id', as: 'customer' });

// Customer <-> FollowUp
Customer.hasMany(FollowUp, { foreignKey: 'customer_id', as: 'followUps' });
FollowUp.belongsTo(Customer, { foreignKey: 'customer_id', as: 'customer' });

// Challan <-> ChallanItem
Challan.hasMany(ChallanItem, { foreignKey: 'challan_id', as: 'items' });
ChallanItem.belongsTo(Challan, { foreignKey: 'challan_id', as: 'challan' });

// Product <-> ChallanItem
Product.hasMany(ChallanItem, { foreignKey: 'product_id', as: 'challanItems' });
ChallanItem.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

// Product <-> StockMovement
Product.hasMany(StockMovement, { foreignKey: 'product_id', as: 'stockMovements' });
StockMovement.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

// User Relationships
User.hasMany(StockMovement, { foreignKey: 'created_by', as: 'stockMovements' });
StockMovement.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

User.hasMany(Challan, { foreignKey: 'created_by', as: 'createdChallans' });
Challan.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

User.hasMany(FollowUp, { foreignKey: 'created_by', as: 'createdFollowUps' });
FollowUp.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

export {
  User,
  Customer,
  Product,
  StockMovement,
  Challan,
  ChallanItem,
  FollowUp
};
