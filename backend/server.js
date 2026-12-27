require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const app = express();

const authRoutes = require("./routes/authRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const productRoutes = require("./routes/productRoutes");

const adminMiddleware = require("./middleware/adminMiddleware");
const errorMiddleware = require("./middleware/errorMiddleware");
const loggerMiddleware = require("./middleware/loggerMiddleware");

const prisma = require("./config/prisma");

// MIDDLEWARES
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());
app.use(loggerMiddleware);

// HOME ROUTE
app.get("/", (req, res) => {
  res.send("Luxecart Backend is Running!");
});

// HEALTH API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Luxecart API is healthy",
  });
});

// TEST API
app.post("/api/test", (req, res) => {
  console.log(req.body);

  res.status(200).json({
    success: true,
    receivedData: req.body,
  });
});

// ADMIN TEST API
app.post("/api/admin/test", adminMiddleware, (req, res) => {
  res.json({
    success: true,
    message: "Welcome Admin",
  });
});

// ROUTES
app.use("/api/auth", authRoutes);         
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);      
app.use("/api/products", productRoutes);  

// ERROR MIDDLEWARE
app.use(errorMiddleware);

// MAIN SERVER & DATABASE CONNECTION
const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await prisma.$connect();
    console.log("Database connected successfully!");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
