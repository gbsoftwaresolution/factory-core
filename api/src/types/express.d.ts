import type { RequestUser } from '../auth/jwt.types';

declare global {
  namespace Express {
    // Passport attaches `user` to the request.
    // We augment the type so controllers can read `req.user` in a type-safe way.
    interface Request {
      user?: RequestUser;
    }
  }
}

export {};