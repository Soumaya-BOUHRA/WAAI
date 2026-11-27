import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';

export function validateObjectId(paramName = 'id') {
  return function checkObjectId(req, _res, next) {
    const value = req.params[paramName];

    if (!mongoose.isValidObjectId(value)) {
      return next(ApiError.badRequest('Identifiant invalide.'));
    }

    return next();
  };
}
