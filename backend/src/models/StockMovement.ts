import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database';

export class StockMovement extends Model {
  public id!: number;
  public product_id!: number;
  public quantity!: number;
  public movement_type!: 'IN' | 'OUT';
  public reason!: string | null;
  public created_by!: number | null;
  public readonly createdAt!: Date;
}

StockMovement.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    movement_type: {
      type: DataTypes.ENUM('IN', 'OUT'),
      allowNull: false
    },
    reason: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    created_by: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'stock_movements',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
  }
);

export default StockMovement;
