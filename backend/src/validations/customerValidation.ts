import { JSONSchemaType } from 'ajv';

export interface CreateCustomerPayload {
  name: string;
  mobile: string;
  customer_type: 'Retail' | 'Wholesale' | 'Distributor';
  email?: string;
  business_name?: string;
  gst_number?: string;
  address?: string;
  status?: 'Lead' | 'Active' | 'Inactive';
  follow_up_date?: string;
  notes?: string;
}

export interface UpdateCustomerPayload {
  name: string;
  mobile: string;
  customer_type: 'Retail' | 'Wholesale' | 'Distributor';
  email?: string;
  business_name?: string;
  gst_number?: string;
  address?: string;
  status?: 'Lead' | 'Active' | 'Inactive';
  follow_up_date?: string;
  notes?: string;
}

export interface AddFollowUpPayload {
  note: string;
  follow_up_date?: string;
}

export const createCustomerSchema: JSONSchemaType<CreateCustomerPayload> = {
  type: 'object',
  properties: {
    name: { type: 'string', minLength: 1 },
    mobile: { type: 'string', minLength: 1 },
    customer_type: {
      type: 'string',
      enum: ['Retail', 'Wholesale', 'Distributor']
    },
    email: { type: 'string', nullable: true },
    business_name: { type: 'string', nullable: true },
    gst_number: { type: 'string', nullable: true },
    address: { type: 'string', nullable: true },
    status: {
      type: 'string',
      enum: ['Lead', 'Active', 'Inactive'],
      nullable: true
    },
    follow_up_date: { type: 'string', nullable: true },
    notes: { type: 'string', nullable: true }
  },
  required: ['name', 'mobile', 'customer_type'],
  additionalProperties: true
};

export const updateCustomerSchema: JSONSchemaType<UpdateCustomerPayload> = {
  type: 'object',
  properties: {
    name: { type: 'string', minLength: 1 },
    mobile: { type: 'string', minLength: 1 },
    customer_type: {
      type: 'string',
      enum: ['Retail', 'Wholesale', 'Distributor']
    },
    email: { type: 'string', nullable: true },
    business_name: { type: 'string', nullable: true },
    gst_number: { type: 'string', nullable: true },
    address: { type: 'string', nullable: true },
    status: {
      type: 'string',
      enum: ['Lead', 'Active', 'Inactive'],
      nullable: true
    },
    follow_up_date: { type: 'string', nullable: true },
    notes: { type: 'string', nullable: true }
  },
  required: ['name', 'mobile', 'customer_type'],
  additionalProperties: true
};

export const addFollowUpSchema: JSONSchemaType<AddFollowUpPayload> = {
  type: 'object',
  properties: {
    note: { type: 'string', minLength: 1 },
    follow_up_date: { type: 'string', nullable: true }
  },
  required: ['note'],
  additionalProperties: true
};
