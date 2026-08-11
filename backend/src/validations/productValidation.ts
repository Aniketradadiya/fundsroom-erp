import { JSONSchemaType } from 'ajv';

export interface CreateProductPayload {
  name: string;
  sku: string;
  unit_price: number;
  category?: string;
  current_stock?: number;
  min_stock_quantity?: number;
  warehouse_location?: string;
}

export interface UpdateProductPayload {
  name: string;
  sku: string;
  unit_price: number;
  category?: string;
  min_stock_quantity?: number;
  warehouse_location?: string;
}

export const createProductSchema: JSONSchemaType<CreateProductPayload> = {
  type: 'object',
  properties: {
    name: { type: 'string', minLength: 1 },
    sku: { type: 'string', minLength: 1 },
    unit_price: { type: 'number', minimum: 0 },
    category: { type: 'string', nullable: true },
    current_stock: { type: 'number', minimum: 0, nullable: true },
    min_stock_quantity: { type: 'number', minimum: 0, nullable: true },
    warehouse_location: { type: 'string', nullable: true }
  },
  required: ['name', 'sku', 'unit_price'],
  additionalProperties: true
};

export const updateProductSchema: JSONSchemaType<UpdateProductPayload> = {
  type: 'object',
  properties: {
    name: { type: 'string', minLength: 1 },
    sku: { type: 'string', minLength: 1 },
    unit_price: { type: 'number', minimum: 0 },
    category: { type: 'string', nullable: true },
    min_stock_quantity: { type: 'number', minimum: 0, nullable: true },
    warehouse_location: { type: 'string', nullable: true }
  },
  required: ['name', 'sku', 'unit_price'],
  additionalProperties: true
};
