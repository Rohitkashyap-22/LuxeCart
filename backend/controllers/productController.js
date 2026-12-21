const prisma = require("../config/prisma");

// ==========================================
// GET ALL PRODUCTS
// ==========================================

const getProducts = async (req, res, next) => {
  try {
    // 1. Get query parameters
    const search = req.query.search;
    const category = req.query.category;
    const minPrice = req.query.minPrice;
    const maxPrice = req.query.maxPrice;
    const sortByPrice = req.query.sort;

    let page = req.query.page;
    let limit = req.query.limit;

    // 2. Validate allowed query parameters
    const allowedParams = [
      "search",
      "category",
      "minPrice",
      "maxPrice",
      "sort",
      "page",
      "limit",
    ];

    const receivedParams = Object.keys(req.query);

    const invalidParams = receivedParams.filter(
      (param) => !allowedParams.includes(param),
    );

    if (invalidParams.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Invalid query parameter: ${invalidParams.join(", ")}`,
      });
    }

    // 3. Validate search
    if (search !== undefined && typeof search !== "string") {
      return res.status(400).json({
        success: false,
        message: "Search must be a string",
      });
    }

    // 4. Validate category
    if (category !== undefined && typeof category !== "string") {
      return res.status(400).json({
        success: false,
        message: "Category must be a string",
      });
    }

    // 5. Validate minimum price
    if (minPrice !== undefined) {
      if (
        minPrice === "" ||
        !Number.isFinite(Number(minPrice)) ||
        Number(minPrice) < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Minimum price must be a valid non-negative number",
        });
      }
    }

    // 6. Validate maximum price
    if (maxPrice !== undefined) {
      if (
        maxPrice === "" ||
        !Number.isFinite(Number(maxPrice)) ||
        Number(maxPrice) < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Maximum price must be a valid non-negative number",
        });
      }
    }

    // 7. Validate minimum and maximum price range
    if (
      maxPrice !== undefined &&
      minPrice !== undefined &&
      Number(minPrice) > Number(maxPrice)
    ) {
      return res.status(400).json({
        success: false,
        message: "Minimum price cannot be greater than maximum price",
      });
    }

    // 8. Validate sorting
    const sortOptions = ["price-low-to-high", "price-high-to-low"];

    if (sortByPrice !== undefined && !sortOptions.includes(sortByPrice)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sort option",
      });
    }

    // 9. Validate pagination
    page = page === undefined ? 1 : Number(page);
    limit = limit === undefined ? 10 : Number(limit);

    if (
      page < 1 ||
      !Number.isInteger(page) ||
      limit < 1 ||
      limit > 100 ||
      !Number.isInteger(limit)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid page or limit",
      });
    }

    // 10. Build database filters
    const where = {
      isActive: true,
    };

    // Search filter
    if (search) {
      where.name = {
        contains: search,
        mode: "insensitive",
      };
    }

    // Category filter
    if (category) {
      where.category = {
        name: {
          equals: category,
          mode: "insensitive",
        },
      };
    }

    // Minimum price filter
    if (minPrice !== undefined) {
      where.price = {
        gte: Number(minPrice),
      };
    }

    // Maximum price filter
    if (maxPrice !== undefined) {
      where.price = {
        ...where.price,
        lte: Number(maxPrice),
      };
    }

    // 11. Build sorting condition
    let orderBy = {};

    if (sortByPrice === "price-low-to-high") {
      orderBy.price = "asc";
    } else if (sortByPrice === "price-high-to-low") {
      orderBy.price = "desc";
    }

    // 12. Handle pagination
    const skip = (page - 1) * limit;
    const take = limit;

    // 13. Fetch products from database
    const products = await prisma.product.findMany({
      where,
      orderBy,
      skip,
      take,
      include: {
        category: true,
      },
    });

    const totalProducts = await prisma.product.count({
      where,
    });

    // 14. Send response
    const totalPages = Math.ceil(totalProducts / limit);

    return res.status(200).json({
      success: true,
      count: products.length,
      totalProducts,
      totalPages,
      currentPage: page,
      limit,
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// GET PRODUCT BY ID
// ==========================================

const getProductById = async (req, res, next) => {
  try {
    // 1. Get product ID from URL and validate
    const productId = Number(req.params.id);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    // 2. Find product in database
    const product = await prisma.product.findUnique({
      where: {
        id: productId,
      },
      include: {
        category: true,
      },
    });

    // 3. Check if product exists
    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // 4. Send response
    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// CREATE PRODUCT
// ==========================================

const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, stock, image, category } = req.body;

    // 1. Validate name
    if (typeof name !== "string" || name.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Name must be a non-empty string",
      });
    }

    // 2. Validate description
    if (typeof description !== "string" || description.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Description must be a non-empty string",
      });
    }

    // 3. Validate price
    if (
      price === undefined ||
      price === null ||
      price === "" ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid positive number",
      });
    }

    // 4. Validate stock
    if (
      stock === undefined ||
      stock === null ||
      stock === "" ||
      !Number.isFinite(Number(stock)) ||
      !Number.isInteger(Number(stock)) ||
      Number(stock) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Stock must be a non-negative integer",
      });
    }

    // 5. Validate image URL
    if (
      typeof image !== "string" ||
      image.trim() === "" ||
      !URL.canParse(image) ||
      !["http:", "https:"].includes(new URL(image).protocol)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid HTTP or HTTPS image URL",
      });
    }

    // 6. Validate category
    if (typeof category !== "string" || category.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Category must be a non-empty string",
      });
    }

    // 7. Find category in database
    const categoryRecord = await prisma.category.findFirst({
      where: {
        name: {
          equals: category.trim(),
          mode: "insensitive",
        },
      },
    });

    if (!categoryRecord) {
      return res.status(400).json({
        success: false,
        message: "Category does not exist",
      });
    }

    // 8. Create product in database
    const product = await prisma.product.create({
      data: {
        name: name.trim(),
        description: description.trim(),
        price: String(price),
        stock: Number(stock),
        imageUrl: image.trim(),
        categoryId: categoryRecord.id,
      },
      include: {
        category: true,
      },
    });

    // 9. Send response
    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// UPDATE PRODUCT
// ==========================================

const updateProduct = async (req, res, next) => {
  try {
    // 1. Validate product ID
    const productId = Number(req.params.id);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    // 2. Check if product exists and is active
    const product = await prisma.product.findUnique({
      where: {
        id: productId,
      },
    });

    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // 3. Validate request body
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one field is required for update",
      });
    }

    // 4. Check allowed fields
    const allowedFields = [
      "name",
      "description",
      "price",
      "stock",
      "image",
      "category",
    ];

    if (Object.keys(req.body).some((field) => !allowedFields.includes(field))) {
      return res.status(400).json({
        success: false,
        message: "Invalid fields provided",
      });
    }

    const { name, description, price, stock, image, category } = req.body;

    // 5. Validate name
    if (name !== undefined && (typeof name !== "string" || !name.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid product name",
      });
    }

    // 6. Validate description
    if (
      description !== undefined &&
      (typeof description !== "string" || !description.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid product description",
      });
    }

    // 7. Validate price
    if (
      price !== undefined &&
      (price === null ||
        price === "" ||
        !Number.isFinite(Number(price)) ||
        Number(price) <= 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Price must be a positive number",
      });
    }

    // 8. Validate stock
    if (
      stock !== undefined &&
      (stock === null ||
        stock === "" ||
        !Number.isFinite(Number(stock)) ||
        !Number.isInteger(Number(stock)) ||
        Number(stock) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Stock must be a non-negative integer",
      });
    }

    // 9. Validate image URL
    if (
      image !== undefined &&
      (typeof image !== "string" ||
        !image.trim() ||
        !URL.canParse(image) ||
        !["http:", "https:"].includes(new URL(image).protocol))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid image URL",
      });
    }

    // 10. Validate category
    let categoryRecord;

    if (
      category !== undefined &&
      (typeof category !== "string" || !category.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid category",
      });
    }

    if (category !== undefined) {
      categoryRecord = await prisma.category.findFirst({
        where: {
          name: {
            equals: category.trim(),
            mode: "insensitive",
          },
        },
      });

      if (!categoryRecord) {
        return res.status(400).json({
          success: false,
          message: "Category does not exist",
        });
      }
    }

    // 11. Prepare update data
    const data = {};

    if (name !== undefined) data.name = name.trim();
    if (description !== undefined) data.description = description.trim();
    if (price !== undefined) data.price = String(price);
    if (stock !== undefined) data.stock = Number(stock);
    if (image !== undefined) data.imageUrl = image.trim();
    if (category !== undefined) data.categoryId = categoryRecord.id;

    // 12. Update product in database
    const updatedProduct = await prisma.product.update({
      where: {
        id: productId,
      },
      data,
      include: {
        category: true,
      },
    });

    // 13. Send response
    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: updatedProduct,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// DELETE PRODUCT
// ==========================================

const deleteProduct = async (req, res, next) => {
  try {
    // 1. Validate product ID
    const productId = Number(req.params.id);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    // 2. Check if product exists and is active
    const product = await prisma.product.findUnique({
      where: {
        id: productId,
      },
    });

    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // 3. Soft delete product
    await prisma.product.update({
      where: {
        id: productId,
      },
      data: {
        isActive: false,
      },
    });

    // 4. Send response
    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};

// ==========================================
// PRODUCT CONTROLLER ROADMAP
// ==========================================

// 1. GET ALL PRODUCTS
// - Fetch all active products
// - Search products by name
// - Filter by category
// - Filter by minimum price
// - Filter by maximum price
// - Sort products
// - Pagination
// - Include category details

// 2. GET PRODUCT BY ID
// - Validate product ID
// - Fetch single product by ID
// - Include category details
// - Handle product not found

// 3. CREATE PRODUCT (ADMIN)
// - Validate product fields
// - Check whether category exists
// - Create product in database
// - Return created product

// 4. UPDATE PRODUCT (ADMIN)
// - Validate product ID
// - Check whether product exists
// - Validate provided fields
// - Validate category if changed
// - Update product in database
// - Return updated product

// 5. DELETE PRODUCT (ADMIN)
// - Validate product ID
// - Check whether product exists
// - Soft delete product (isActive = false)
// - Return success response

// ==========================================
