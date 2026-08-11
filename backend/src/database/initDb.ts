import sequelize from '../config/database';
import { User, Customer, Product, StockMovement, Challan, ChallanItem } from '../models';
import bcrypt from 'bcryptjs';

export const initDb = async () => {
  try {
    console.log('Syncing Sequelize models with PostgreSQL...');
    await sequelize.sync();
    console.log('PostgreSQL database models synced.');

    // Seed default users if table is empty
    const count = await User.count();

    if (count === 0) {
      console.log('Seeding initial demo data for all 4 roles using Sequelize...');

      const salt = await bcrypt.genSalt(10);
      const adminPass = await bcrypt.hash('admin123', salt);
      const salesPass = await bcrypt.hash('sales123', salt);
      const warehousePass = await bcrypt.hash('warehouse123', salt);
      const accountsPass = await bcrypt.hash('accounts123', salt);

      await User.bulkCreate([
        { name: 'System Admin', email: 'admin@fundsroom.com', password: adminPass, role: 'Admin' },
        { name: 'Rajesh Sharma', email: 'sales@fundsroom.com', password: salesPass, role: 'Sales' },
        { name: 'Vikram Patel', email: 'warehouse@fundsroom.com', password: warehousePass, role: 'Warehouse' },
        { name: 'Anita Verma', email: 'accounts@fundsroom.com', password: accountsPass, role: 'Accounts' }
      ]);

      // Seed Customers
      const cust1 = await Customer.create({
        name: 'Apex Logistics Ltd',
        mobile: '9876543210',
        email: 'contact@apexlogistics.in',
        business_name: 'Apex Enterprises',
        gst_number: '27AAACA12341Z5',
        customer_type: 'Wholesale',
        address: 'Plot 42, MIDC Industrial Area, Mumbai',
        status: 'Active',
        follow_up_date: '2026-08-20',
        notes: 'Key wholesale client. Prefers monthly bulk deliveries.'
      });

      await Customer.create({
        name: 'Metro Retailers Store',
        mobile: '9123456789',
        email: 'info@metroretailers.com',
        business_name: 'Metro Trading Co.',
        gst_number: '27BBBCA56781Z9',
        customer_type: 'Retail',
        address: 'Shop 15, Station Road, Pune',
        status: 'Lead',
        follow_up_date: '2026-08-15',
        notes: 'Inquired about keyboard and mouse bulk pricing.'
      });

      await Customer.create({
        name: 'Global Distributors',
        mobile: '9988776655',
        email: 'orders@globaldistributors.com',
        business_name: 'Global Dist',
        gst_number: '27CCCCA99991Z1',
        customer_type: 'Distributor',
        address: 'Sector 5, Salt Lake, Kolkata',
        status: 'Active',
        follow_up_date: '2026-08-25',
        notes: 'Distributor with 15 sub-stores across region.'
      });

      // Seed Products
      const prod1 = await Product.create({
        name: 'Dell Latitude Laptop 5420',
        sku: 'LAP-DELL-5420',
        category: 'Electronics',
        unit_price: 45000.00,
        current_stock: 25,
        min_stock_quantity: 5,
        warehouse_location: 'Rack A-12'
      });

      const prod2 = await Product.create({
        name: 'Logitech Wireless Keyboard',
        sku: 'ACC-LOGI-KB',
        category: 'Accessories',
        unit_price: 1250.00,
        current_stock: 100,
        min_stock_quantity: 20,
        warehouse_location: 'Rack B-04'
      });

      await Product.create({
        name: 'HP Ergonomic Optical Mouse',
        sku: 'ACC-HP-MOUSE',
        category: 'Accessories',
        unit_price: 450.00,
        current_stock: 4,
        min_stock_quantity: 15,
        warehouse_location: 'Rack B-05'
      });

      await Product.create({
        name: 'Samsung 27" Full HD Monitor',
        sku: 'MON-SAMS-27',
        category: 'Electronics',
        unit_price: 14200.00,
        current_stock: 12,
        min_stock_quantity: 10,
        warehouse_location: 'Rack A-08'
      });

      // Seed Stock Movements
      await StockMovement.bulkCreate([
        { product_id: prod1.id, quantity: 25, movement_type: 'IN', reason: 'Initial Warehouse Inventory Restock', created_by: 3 },
        { product_id: prod2.id, quantity: 100, movement_type: 'IN', reason: 'Bulk Shipment Intake', created_by: 3 },
        { product_id: 3, quantity: 4, movement_type: 'IN', reason: 'Low Stock Warning Sample Input', created_by: 3 }
      ]);

      // Seed Initial Draft Sales Challan
      const ch1 = await Challan.create({
        challan_number: 'CH-2026-0001',
        customer_id: cust1.id,
        total_quantity: 5,
        total_amount: 137500.00,
        status: 'Draft',
        notes: 'Pending warehouse confirmation',
        created_by: 2
      });

      await ChallanItem.bulkCreate([
        { challan_id: ch1.id, product_id: prod1.id, product_name: prod1.name, sku: prod1.sku, unit_price: prod1.unit_price, quantity: 3 },
        { challan_id: ch1.id, product_id: prod2.id, product_name: prod2.name, sku: prod2.sku, unit_price: prod2.unit_price, quantity: 2 }
      ]);

      console.log('Seed demo data inserted successfully via Sequelize.');
    }
  } catch (error) {
    console.error('Error during database initialization:', error);
  }
};
