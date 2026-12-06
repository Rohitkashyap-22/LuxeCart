const express = require("express");
const app = express();
const products = require("./data/products");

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

// Products API
app.get("/api/products", (req, res) => {
  const search = req.query.search;
  const category = req.query.category;
  const minPrice = req.query.minPrice;
  const maxPrice = req.query.maxPrice;
  const sortByPrice = req.query.sort;

  let page = req.query.page;
  let limit = req.query.limit;

  let filteredProducts = products;

  // Search filtering
  if (search) {
    filteredProducts = filteredProducts.filter((product) =>
      product.name.toLowerCase().includes(search.toLowerCase()),
    );
  }

  // Category filtering
  if (category) {
    filteredProducts = filteredProducts.filter(
      (product) => product.category.toLowerCase() === category.toLowerCase(),
    );
  }

  // Min price validation and filtering
  if (minPrice !== undefined) {
    const min = Number(minPrice);

    if (minPrice.trim() === "" || !Number.isFinite(min) || min < 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid minimum price",
      });
    }

    filteredProducts = filteredProducts.filter(
      (product) => product.price >= min,
    );
  }

  // Max price validation and filtering
  if (maxPrice !== undefined) {
    const max = Number(maxPrice);

    if (maxPrice.trim() === "" || !Number.isFinite(max) || max < 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid maximum price",
      });
    }

    filteredProducts = filteredProducts.filter(
      (product) => product.price <= max,
    );
  }

  // Validate price range
  if (
    minPrice !== undefined &&
    maxPrice !== undefined &&
    Number(minPrice) > Number(maxPrice)
  ) {
    return res.status(400).json({
      success: false,
      message: "Minimum price cannot be greater than maximum price",
    });
  }

  // Sort by price
  const copyProducts = [...filteredProducts];

  if (sortByPrice === "price-low-to-high") {
    filteredProducts = copyProducts.sort((a, b) => a.price - b.price);
  } else if (sortByPrice === "price-high-to-low") {
    filteredProducts = copyProducts.sort((a, b) => b.price - a.price);
  } else if (sortByPrice !== undefined) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid sort type",
    });
  }

  // Pagination defaults
  if (page === undefined) page = 1;
  if (limit === undefined) limit = 10;

  page = Number(page);
  limit = Number(limit);

  // Page validation
  if (!Number.isInteger(page) || page < 1) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid page number",
    });
  }

  // Limit validation
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    return res.status(400).json({
      success: false,
      message: "Limit must be an integer between 1 and 100",
    });
  }

  // Pagination calculation
  const totalProducts = filteredProducts.length;
  const totalPages = Math.ceil(totalProducts / limit);
  const skip = (page - 1) * limit;

  filteredProducts = filteredProducts.slice(skip, skip + limit);

  // Response
  res.status(200).json({
    success: true,
    count: filteredProducts.length,
    totalProducts,
    totalPages,
    currentPage: page,
    limit,
    data: filteredProducts,
  });
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
