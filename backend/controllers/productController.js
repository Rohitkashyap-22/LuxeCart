const prisma = require("../config/prisma");

// GET all products

const getProducts = async (req, res, next) => {
  try {
    // 1. .====================================Get query parameters.====================================
    const search = req.query.search;
    const category = req.query.category;
    const minPrice = req.query.minPrice;
    const maxPrice = req.query.maxPrice;
    const sortByPrice = req.query.sort;

    let page = req.query.page;
    let limit = req.query.limit;

    // Validate allowed query parameters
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

    // 2.====================================Input Validation will come here.====================================

    // Validate Search
    if (search !== undefined && typeof search !== "string") {
      return res.status(400).json({
        success: false,
        message: "Search must be a string",
      });
    }

    // Validate category
    if (category !== undefined && typeof category !== "string") {
      return res.status(400).json({
        success: false,
        message: "Category must be a string",
      });
    }

    // Validate minimum price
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

    // Validate maximum price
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

    //Validate maxPrice > minPrice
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

    // Validate sorting
    const sortOptions = ["price-low-to-high", "price-high-to-low"];
    if (sortByPrice !== undefined && !sortOptions.includes(sortByPrice)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sort option",
      });
    }

    //Validate Page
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

    // 3.==================================== Build database filters .====================================

    const where = {
      isActive: true,
    };

    // i. search filter
    if (search) {
      where.name = {
        contains: search,
        mode: "insensitive",
      };
    }
    // ii. category filter
    if (category) {
      where.category = {
        name: {
          equals: category,
          mode: "insensitive",
        },
      };
    }
    // iii. min-max Price filter
    if (minPrice !== undefined) {
      where.price = {
        gte: Number(minPrice),
      };
    }
    if (maxPrice !== undefined) {
      where.price = {
        ...where.price,
        lte: Number(maxPrice),
      };
    }

    // 4.======================================== Build sorting condition ===========================

    let orderBy = {};

    if (sortByPrice === "price-low-to-high") {
      orderBy.price = "asc";
    } else if (sortByPrice === "price-high-to-low") {
      orderBy.price = "desc";
    }

    // 5.================================== Handle pagination ========================================
    const skip = (page - 1) * limit;
    const take = limit;

    // 6.================================= Fetch products from database ==============================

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

    // 7. Send response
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

// GET PRODUCT BY ID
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

// CREATE product

const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, stock, image, category } = req.body;

    // 1. Validate name
    if ( typeof name !== "string" || name.trim() === "" ) {
      return res.status(400).json({
        success: false,
        message: "Name must be a non-empty string",
      });
    }

    // 2. Validate description
    if ( typeof description !== "string" || description.trim() === "" ) {
      return res.status(400).json({
        success: false,
        message: "Description must be a non-empty string",
      });
    }

    // 3. Validate price
    if ( price === undefined || price === null || price === "" || !Number.isFinite(Number(price)) || Number(price) <= 0 ) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid positive number",
      });
    }

    // 4. Validate stock
    if ( stock === undefined || stock === null || stock === "" || !Number.isFinite(Number(stock)) || !Number.isInteger(Number(stock)) || Number(stock) < 0 ){
      return res.status(400).json({
        success: false,
        message: "Stock must be a non-negative integer",
      });
    }

    // 5. Validate image URL
    if ( typeof image !== "string" || image.trim() === "" || !URL.canParse(image) || !["http:", "https:"].includes(new URL(image).protocol)) {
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

    // Category lookup and product creation will come here.
    const categoryRecord = await prisma.category.findFirst({    // database ka Category
      where: {
        name: {                                                 // database ka category ka name field ke andar check krnege
          equals: category.trim(),                              // frontend se ayi category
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

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });

  } 
  catch (error) {
    next(error);
  }
};


// UPDATE product

// DELETE product



module.exports = {
  getProducts,
  getProductById,
  createProduct,
};

// ==========================================
// PRODUCT CONTROLLER
// ==========================================

// 1. GET ALL PRODUCTS
// - Fetch all active products
// - Search products by name
// - Filter by category
// - Filter by minimum price
// - Filter by maximum price
// - Sort products (price, name, newest, etc.)
// - Pagination (page, limit)
// - Include category details

// 2. GET PRODUCT BY ID
// - Validate product ID
// - Fetch single product by ID
// - Include category details
// - Handle product not found

// 3. CREATE PRODUCT (ADMIN)
// - Validate name
// - Validate description
// - Validate price
// - Validate stock
// - Validate image URL
// - Validate category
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
