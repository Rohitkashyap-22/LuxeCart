require("dotenv").config();
const express = require("express");
const app = express();
const cors = require("cors");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const loggerMiddleware = require("./middleware/loggerMiddleware");
const adminMiddleware = require("./middleware/adminMiddleware");
const errorMiddleware = require("./middleware/errorMiddleware");

const prisma = require("./config/prisma");

app.use(cors({
    origin: "http://localhost:5173",
  }),
);
app.use(express.json());

app.use(loggerMiddleware);

// Home route
app.get("/", (req, res) => {
  res.send("Luxecart Backend is Running!");
});

// Health API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Luxecart API is healthy",
  });
});

app.post("/api/test", (req, res) => {
  console.log(req.body);

  res.status(200).json({
    success: true,
    receivedData: req.body,
  });
});

//admin check api
app.post("/api/admin/test", adminMiddleware, (req, res) => {
  res.json({
    success: true,
    message: "Welcome Admin",
  });
});


// Products API
app.use("/api/products", productRoutes);

// Orders API
app.use("/api/orders", orderRoutes);

// error middleware
app.use(errorMiddleware);



// MAIN SERVER & DB CONNECT

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await prisma.$connect();
    console.log("Database connected successfully!");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } 
  catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();