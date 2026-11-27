import { ApiError } from '../utils/ApiError.js';

export function validate(schema, source = 'body') {
  return function validateRequest(req, _res, next) {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }));

      return next(
        ApiError.badRequest(
          details[0]?.message || 'Données de la requête invalides.',
          details,
        ),
      );
    }

    req[source] = result.data;
    return next();
  };
}
