import jwt from 'jsonwebtoken';
import User from '../models/userModels.js';

const JWT_SECRET = 'jwt_secret_here';

export default async function authMiddlewares(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    // ✅ Stop immediately if header missing
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Not Authorized, token missing."
      });
    }

    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: "Invalid token format."
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token missing after Bearer."
      });
    }

    const payLoad = jwt.verify(token, JWT_SECRET);

    const user = await User.findById(payLoad.id).select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found."
      });
    }

    req.user = user;
    next();

  } catch (error) {
    console.error("JWT verification failed:", error.message);
    return res.status(401).json({
      success: false,
      message: "Token invalid or expired."
    });
  }
}