import { Response } from 'express';
import productService from '../services/productService';
import { AuthRequest } from '../middleware/auth';

export const getProducts = async (req: AuthRequest, res: Response) => {
  try {
    const { search, low_stock, category, page, limit } = req.query;

    const result = await productService.getAllProducts({
      search: search as string,
      low_stock: low_stock as string,
      category: category as string,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined
    });

    return res.json({
      success: true,
      products: result.products,
      pagination: result.pagination
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getProductById = async (req: AuthRequest, res: Response) => {
  try {
    const productId = Number(req.params.id);

    const data = await productService.getProductById(productId);
    if (!data) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    return res.json({
      success: true,
      product: data.product,
      movements: data.movements
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createProduct = async (req: AuthRequest, res: Response) => {
  try {
    const { name, sku, category, unit_price, current_stock, min_stock_quantity, warehouse_location } = req.body;

    if (!name || !sku || unit_price === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Product Name, SKU, and Unit Price are required'
      });
    }

    const existing = await productService.findProductBySku(sku);
    if (existing) {
      return res.status(400).json({ success: false, message: `SKU '${sku}' already exists` });
    }

    const product = await productService.createProduct(
      { name, sku, category, unit_price, current_stock, min_stock_quantity, warehouse_location },
      req.user?.id
    );

    return res.status(201).json({
      success: true,
      message: 'Product created successfully',
      productId: product.id
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProduct = async (req: AuthRequest, res: Response) => {
  try {
    const productId = Number(req.params.id);
    const { name, sku, category, unit_price, min_stock_quantity, warehouse_location } = req.body;

    const skuConflict = await productService.findProductBySku(sku, productId);
    if (skuConflict) {
      return res.status(400).json({ success: false, message: `SKU '${sku}' is used by another product` });
    }

    const updated = await productService.updateProduct(productId, {
      name,
      sku,
      category,
      unit_price,
      min_stock_quantity,
      warehouse_location
    });

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    return res.json({ success: true, message: 'Product updated successfully' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteProduct = async (req: AuthRequest, res: Response) => {
  try {
    const productId = Number(req.params.id);

    const deleted = await productService.deleteProduct(productId);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    return res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export default {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
