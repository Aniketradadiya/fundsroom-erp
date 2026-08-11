import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database';

export class FollowUp extends Model {
  public id!: number;
  public customer_id!: number;
  public note!: string;
  public follow_up_date!: string | null;
  public created_by!: number | null;
  public readonly createdAt!: Date;
}

FollowUp.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    customer_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    note: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    follow_up_date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    created_by: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'follow_ups',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
  }
);

export default FollowUp;
