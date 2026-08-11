import { JSONSchemaType } from 'ajv';

export interface ChallanItemPayload {
  product_id: number;
  quantity: number;
  unit_price?: number;
}

export interface CreateChallanPayload {
  customer_id: number;
  items: ChallanItemPayload[];
  status?: 'Draft' | 'Confirmed';
  notes?: string;
}

export const createChallanSchema: JSONSchemaType<CreateChallanPayload> = {
  type: 'object',
  properties: {
    customer_id: { type: 'number', minimum: 1 },
    items: {
      type: 'array',
      minItems: 1,
      items: {
        type: 'object',
        properties: {
          product_id: { type: 'number', minimum: 1 },
          quantity: { type: 'number', minimum: 1 },
          unit_price: { type: 'number', minimum: 0, nullable: true }
        },
        required: ['product_id', 'quantity'],
        additionalProperties: true
      }
    },
    status: {
      type: 'string',
      enum: ['Draft', 'Confirmed'],
      nullable: true
    },
    notes: { type: 'string', nullable: true }
  },
  required: ['customer_id', 'items'],
  additionalProperties: true
};
