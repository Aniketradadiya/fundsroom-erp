import { Request, Response, NextFunction } from 'express';
import Ajv, { AnySchema } from 'ajv';
import addFormats from 'ajv-formats';

const ajv = new Ajv({
  allErrors: true,
  useDefaults: true,
  coerceTypes: true,
  removeAdditional: false
});

addFormats(ajv);

export const validate = (schema: AnySchema, source: 'body' | 'query' | 'params' = 'body') => {
  const validateFn = ajv.compile(schema);

  return (req: Request, res: Response, next: NextFunction) => {
    const valid = validateFn(req[source]);

    if (!valid) {
      const errors = validateFn.errors?.map((err) => {
        const fieldPath = err.instancePath.replace(/^\//, '');
        const fieldName = fieldPath || (err.params as any)?.missingProperty || 'payload';
        return {
          field: fieldName,
          message: err.message || 'Invalid value'
        };
      });

      return res.status(400).json({
        success: false,
        message: 'Validation Error: Invalid request payload',
        errors
      });
    }

    next();
  };
};

export default validate;
