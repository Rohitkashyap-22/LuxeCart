const prisma = require("../config/prisma");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ================= REGISTER =================
const register = async (req, res, next) => {
   try {
      const { name, email, password, confirmPassword } = req.body;

      // 1. Validate name
      if (typeof name !== "string" || !name.trim()) {
         return res.status(400).json({
            success: false,
            message: "Not a valid name",
         });
      }

      // 2. Validate email
      if (typeof email !== "string" || !email.trim()) {
         return res.status(400).json({
            success: false,
            message: "Not a valid email",
         });
      }

      const normalizedEmail = email.trim().toLowerCase();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(normalizedEmail)) {
         return res.status(400).json({
            success: false,
            message: "Invalid email format",
         });
      }

      // 3. Validate password
      if (typeof password !== "string" || !password.trim()) {
         return res.status(400).json({
            success: false,
            message: "Not a valid password",
         });
      }

      const passwordRegex =
         /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

      if (!passwordRegex.test(password)) {
         return res.status(400).json({
            success: false,
            message:
               "Password must contain at least 8 characters, one uppercase, one lowercase, one number and one special character",
         });
      }

      // 4. Validate confirmPassword
      if (typeof confirmPassword !== "string" || !confirmPassword.trim()) {
         return res.status(400).json({
            success: false,
            message: "Not a valid confirmPassword",
         });
      }

      // 5. Match passwords
      if (password !== confirmPassword) {
         return res.status(400).json({
            success: false,
            message: "Password and confirmPassword do not match",
         });
      }

      // 6. Check if email already exists
      const existingUser = await prisma.user.findUnique({
         where: {
            email: normalizedEmail,
         },
      });

      if (existingUser) {
         return res.status(409).json({
            success: false,
            message: "Email is already registered",
         });
      }

      // 7. Hash password using bcrypt
      const hashedPassword = await bcrypt.hash(password, 10);

      // 8. Create user in database
      const newUser = await prisma.user.create({
         data: {
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
         },
      });

      // 9. Return success response
      return res.status(201).json({
         success: true,
         message: "Registration successful",
         data: {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role,
         },
      });
   } catch (error) {
      next(error);
   }
};

// ================= LOGIN =================
const login = async (req, res, next) => {
   try {
      const { email, password } = req.body;

      // 1. Validate email
      if (typeof email !== "string" || !email.trim()) {
         return res.status(400).json({
            success: false,
            message: "Not a valid email",
         });
      }

      // 2. Validate password
      if (typeof password !== "string" || !password.trim()) {
         return res.status(400).json({
            success: false,
            message: "Not a valid password",
         });
      }

      // 3. Normalize email
      const normalizedEmail = email.trim().toLowerCase();

      // 4. Find user by email
      const user = await prisma.user.findUnique({
         where: {
            email: normalizedEmail,
         },
      });

      // 5. Check user and password
      const isValidPassword = await bcrypt.compare(password, user.password)
      if (!user || !isValidPassword) {
         return res.status(401).json({
            success: false,
            message: "Invalid email or password",
         });
      }

      // 7. Generate JWT token --- token is a string
      const token = jwt.sign(
         {
            id: user.id,
            role: user.role,
         },
         process.env.JWT_SECRET,
         {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d",
         },
      );

      // 8. Set JWT in HttpOnly cookie
      res.cookie("token", token, {
         httpOnly: true,
         secure: process.env.NODE_ENV === "production",
         sameSite: "lax",
         maxAge: 24 * 60 * 60 * 1000,
      });

      // 9. Return user details
      return res.status(200).json({
         success: true,
         message: "Login successful",
         user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
         },
      });
   } catch (error) {
      next(error);
   }
};

// ================= GET ME =================
const getMe = async (req, res, next) => {
   try {
      // Get userID
      const userId = req.user.id;

      // find in DB
      const user = await prisma.user.findUnique({
         where: {
            id: userId,
         },
         select: {
            id: true,
            name: true,
            email: true,
            role: true,
         },
      });

      if (!user) {
         return res.status(404).json({
            success: false,
            message: "User not found",
         });
      }

      return res.status(200).json({
         success: true,
         user,
      });
   } 
   catch (error) {
      next(error);
   }
};

// ================= LOGOUT =================
const logout = async (req, res, next) => {
   try {
      // 1. Clear JWT cookie
      res.clearCookie("token", {
         httpOnly: true,
         secure: process.env.NODE_ENV === "production",
         sameSite: "lax",
      });
      
      return res.status(200).json({
         success: true,
         message: "Logout successful",
      });
   } 
   catch (error) {
      next(error);
   }
};

module.exports = {
   register,
   login,
   getMe,
   logout,
};
