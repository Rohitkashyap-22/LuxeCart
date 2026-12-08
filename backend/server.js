require("dotenv").config();
const express = require("express");
const app = express();
const productRoutes = require("./routes/productRoutes");
const loggerMiddleware = require("./middleware/loggerMiddleware");
const adminMiddleware = require("./middleware/adminMiddleware");
const errorMiddleware = require("./middleware/errorMiddleware");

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

// error middleware
app.use(errorMiddleware);

//server listener
app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
