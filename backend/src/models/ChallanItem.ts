import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database';

export class ChallanItem extends Model {
  public id!: number;
  public challan_id!: number;
  public product_id!: number;
  public product_name!: string;
  public sku!: string;
  public unit_price!: number;
  public quantity!: number;
}

ChallanItem.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    challan_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    product_name: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    sku: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    unit_price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false
    }
  },
  {
    sequelize,
    tableName: 'challan_items',
    timestamps: false
  }
);

export default ChallanItem;
