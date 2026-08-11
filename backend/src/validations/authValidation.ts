import { JSONSchemaType } from 'ajv';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role?: 'Admin' | 'Sales' | 'Warehouse' | 'Accounts';
}

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role: 'Admin' | 'Sales' | 'Warehouse' | 'Accounts';
}

export const loginSchema: JSONSchemaType<LoginPayload> = {
  type: 'object',
  properties: {
    email: { type: 'string', minLength: 1 },
    password: { type: 'string', minLength: 1 }
  },
  required: ['email', 'password'],
  additionalProperties: true
};

export const registerSchema: JSONSchemaType<RegisterPayload> = {
  type: 'object',
  properties: {
    name: { type: 'string', minLength: 1 },
    email: { type: 'string', minLength: 1 },
    password: { type: 'string', minLength: 1 },
    role: {
      type: 'string',
      enum: ['Admin', 'Sales', 'Warehouse', 'Accounts'],
      nullable: true
    }
  },
  required: ['name', 'email', 'password'],
  additionalProperties: true
};

export const createUserSchema: JSONSchemaType<CreateUserPayload> = {
  type: 'object',
  properties: {
    name: { type: 'string', minLength: 1 },
    email: { type: 'string', minLength: 1 },
    password: { type: 'string', minLength: 1 },
    role: {
      type: 'string',
      enum: ['Admin', 'Sales', 'Warehouse', 'Accounts']
    }
  },
  required: ['name', 'email', 'password', 'role'],
  additionalProperties: true
};
