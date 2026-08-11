import { JSONSchemaType } from 'ajv';

export interface CreateStockMovementPayload {
  product_id: number;
  quantity: number;
  movement_type: 'IN' | 'OUT';
  reason?: string;
}

export const createStockMovementSchema: JSONSchemaType<CreateStockMovementPayload> = {
  type: 'object',
  properties: {
    product_id: { type: 'number', minimum: 1 },
    quantity: { type: 'number', minimum: 1 },
    movement_type: { type: 'string', enum: ['IN', 'OUT'] },
    reason: { type: 'string', nullable: true }
  },
  required: ['product_id', 'quantity', 'movement_type'],
  additionalProperties: true
};
