// 1. Complete getProducts - Search, filters, sorting, pagination and database query.
// 2. getProductById - Single product details.
// 3. Admin CRUD - Create, update, delete and manage products.
// 4. Postman testing - All product APIs and edge cases.

// GET all products

const { Decimal } = require("@prisma/client/runtime/library");
const prisma = require("../config/prisma");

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
       const invalidParams = receivedParams.filter((param) => !allowedParams.includes(param));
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
 
 module.exports = { getProducts };
 