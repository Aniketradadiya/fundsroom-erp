import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database';

export class Customer extends Model {
  public id!: number;
  public name!: string;
  public mobile!: string;
  public email!: string | null;
  public business_name!: string | null;
  public gst_number!: string | null;
  public customer_type!: 'Retail' | 'Wholesale' | 'Distributor';
  public address!: string | null;
  public status!: 'Lead' | 'Active' | 'Inactive';
  public follow_up_date!: string | null;
  public notes!: string | null;
  public readonly createdAt!: Date;
}

Customer.init(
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
    mobile: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    email: {
      type: DataTypes.STRING(150),
      allowNull: true
    },
    business_name: {
      type: DataTypes.STRING(150),
      allowNull: true
    },
    gst_number: {
      type: DataTypes.STRING(30),
      allowNull: true
    },
    customer_type: {
      type: DataTypes.ENUM('Retail', 'Wholesale', 'Distributor'),
      allowNull: false
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('Lead', 'Active', 'Inactive'),
      defaultValue: 'Lead'
    },
    follow_up_date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'customers',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
  }
);

export default Customer;
