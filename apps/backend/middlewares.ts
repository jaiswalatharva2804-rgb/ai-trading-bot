import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export function authmiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Token missing or invalid' });
    }

    const token = authHeader.split(' ')[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET!
    ) as jwt.JwtPayload;

    req.userId = decoded.userId; // ✅ correct key

    next();
  } catch (err) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
}
