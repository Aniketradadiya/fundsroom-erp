import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database';

export class Product extends Model {
  public id!: number;
  public name!: string;
  public sku!: string;
  public category!: string | null;
  public unit_price!: number;
  public current_stock!: number;
  public min_stock_quantity!: number;
  public warehouse_location!: string | null;
  public readonly createdAt!: Date;
}

Product.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    sku: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    unit_price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    current_stock: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    min_stock_quantity: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    warehouse_location: {
      type: DataTypes.STRING(150),
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'products',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
  }
);

export default Product;
