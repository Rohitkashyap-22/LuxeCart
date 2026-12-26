const jwt = require("jsonwebtoken");
const prisma = require("../config/prisma");

const authMiddleware = async (req, res, next) => {
   try {
      // 1. Get JWT token from request cookie
      const token = req.cookies.token;

      // 2. Check if token exists
      if (!token) {
         return res.status(401).json({
            success: false,
            message: "Authentication required",
         });
      }

      // 3. Verify JWT token using JWT_SECRET -> decoded contains user info
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 4. Find user in database using ID from decoded token
      const user = await prisma.user.findUnique({
         where: {
            id: decoded.id,
         },
         select: {
            id: true,
            name: true,
            email: true,
            role: true,
         },
      });

      // 5. Check if user exists and attach user information to req.user
      if (!user) {
         return res.status(401).json({
            success: false,
            message: "User not found",
         });
      }

      req.user = user;

      // 6. Allow request to continue to the next middleware/controller
      next();
   } 
   catch (error) {
      if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
         return res.status(401).json({
            success: false,
            message: "Invalid or expired token",
         });
      }
      next(error);
   }
};

module.exports = authMiddleware;
