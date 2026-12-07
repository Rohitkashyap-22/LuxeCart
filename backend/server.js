const express = require("express");
const app = express();

app.use(express.json());

const productRoutes = require("./routes/productRoutes")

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

// Products API
app.use("/api/products", productRoutes );

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
