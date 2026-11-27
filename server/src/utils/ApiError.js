export class ApiError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
  }

  static badRequest(message = 'Requête invalide.', details) {
    return new ApiError(400, message, details);
  }

  static unauthorized(message = 'Authentification requise.') {
    return new ApiError(401, message);
  }

  static forbidden(message = 'Accès refusé.') {
    return new ApiError(403, message);
  }

  static notFound(message = 'Ressource introuvable.') {
    return new ApiError(404, message);
  }

  static conflict(message = 'Conflit avec une ressource existante.') {
    return new ApiError(409, message);
  }

  static tooManyRequests(message = 'Trop de requêtes. Réessayez plus tard.') {
    return new ApiError(429, message);
  }
}
