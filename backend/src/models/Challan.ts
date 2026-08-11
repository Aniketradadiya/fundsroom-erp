import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database';

export class Challan extends Model {
  public id!: number;
  public challan_number!: string;
  public customer_id!: number;
  public total_quantity!: number;
  public total_amount!: number;
  public status!: 'Draft' | 'Confirmed' | 'Cancelled';
  public notes!: string | null;
  public created_by!: number | null;
  public readonly createdAt!: Date;
}

Challan.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    challan_number: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    },
    customer_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    total_quantity: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    total_amount: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0.00
    },
    status: {
      type: DataTypes.ENUM('Draft', 'Confirmed', 'Cancelled'),
      defaultValue: 'Draft'
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    created_by: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'challans',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
  }
);

export default Challan;
