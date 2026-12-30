const prisma = require("../config/prisma");
const cloudinary = require("../config/cloudinary");

// ============================ CLOUDINARY HELPERS ============================

// Upload image to Cloudinary
const uploadImage = (buffer) => {
   return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
         { folder: "luxecart/products" },
         (error, result) => {
            if (error) return reject(error);
            resolve(result);
         },
      );

      uploadStream.end(buffer);
   });
};

// Delete image from Cloudinary
const deleteImage = async (publicId) => {
   if (!publicId) return;

   return cloudinary.uploader.destroy(publicId);
};

// ============================ GET ALL PRODUCTS ============================

const getProducts = async (req, res, next) => {
   try {
      // 1. Get query parameters
      const {
         search,
         category,
         minPrice,
         maxPrice,
         sort: sortByPrice,
      } = req.query;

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

      const invalidParams = Object.keys(req.query).filter(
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
      if (
         minPrice !== undefined &&
         (minPrice === "" ||
            !Number.isFinite(Number(minPrice)) ||
            Number(minPrice) < 0)
      ) {
         return res.status(400).json({
            success: false,
            message: "Minimum price must be a valid non-negative number",
         });
      }

      // 6. Validate maximum price
      if (
         maxPrice !== undefined &&
         (maxPrice === "" ||
            !Number.isFinite(Number(maxPrice)) ||
            Number(maxPrice) < 0)
      ) {
         return res.status(400).json({
            success: false,
            message: "Maximum price must be a valid non-negative number",
         });
      }

      // 7. Validate price range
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
         !Number.isInteger(page) ||
         page < 1 ||
         !Number.isInteger(limit) ||
         limit < 1 ||
         limit > 100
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

      // Price filters
      if (minPrice !== undefined || maxPrice !== undefined) {
         where.price = {};

         if (minPrice !== undefined) {
            where.price.gte = Number(minPrice);
         }

         if (maxPrice !== undefined) {
            where.price.lte = Number(maxPrice);
         }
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

      // 13. Fetch products and total count
      const [products, totalProducts] = await Promise.all([
         prisma.product.findMany({
            where,
            orderBy,
            skip,
            take: limit,
            include: {
               category: true,
            },
         }),

         prisma.product.count({
            where,
         }),
      ]);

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

// ============================ GET PRODUCT BY ID ============================

const getProductById = async (req, res, next) => {
   try {
      // 1. Validate product ID
      const productId = Number(req.params.id);

      if (!Number.isInteger(productId) || productId <= 0) {
         return res.status(400).json({
            success: false,
            message: "Invalid product ID",
         });
      }

      // 2. Find product
      const product = await prisma.product.findUnique({
         where: {
            id: productId,
         },
         include: {
            category: true,
         },
      });

      // 3. Check product existence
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

// ============================ CREATE PRODUCT ============================

const createProduct = async (req, res, next) => {
   let uploadedImage;

   try {
      const { name, description, price, stock, category } = req.body;
      const image = req.file;

      // 1. Validate name
      if (typeof name !== "string" || !name.trim()) {
         return res.status(400).json({
            success: false,
            message: "Name must be a non-empty string",
         });
      }

      // 2. Validate description
      if (typeof description !== "string" || !description.trim()) {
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
         !Number.isInteger(Number(stock)) ||
         Number(stock) < 0
      ) {
         return res.status(400).json({
            success: false,
            message: "Stock must be a non-negative integer",
         });
      }

      // 5. Validate image
      if (!image || !image.buffer) {
         return res.status(400).json({
            success: false,
            message: "Product image is required",
         });
      }

      // 6. Validate category
      if (typeof category !== "string" || !category.trim()) {
         return res.status(400).json({
            success: false,
            message: "Category must be a non-empty string",
         });
      }

      // 7. Find category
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

      // 8. Upload image to Cloudinary
      uploadedImage = await uploadImage(image.buffer);

      // 9. Create product in database
      const product = await prisma.product.create({
         data: {
            name: name.trim(),
            description: description.trim(),
            price: String(price),
            stock: Number(stock),
            imageUrl: uploadedImage.secure_url,
            imagePublicId: uploadedImage.public_id,
            categoryId: categoryRecord.id,
         },
         include: {
            category: true,
         },
      });

      // 10. Send response
      return res.status(201).json({
         success: true,
         message: "Product created successfully",
         data: product,
      });
   } catch (error) {
      // Cleanup uploaded image if database operation fails
      if (uploadedImage?.public_id) {
         try {
            await deleteImage(uploadedImage.public_id);
         } catch (cleanupError) {
            console.error("Cloudinary cleanup failed:", cleanupError);
         }
      }

      next(error);
   }
};

// ============================ UPDATE PRODUCT ============================

const updateProduct = async (req, res, next) => {
   let uploadedImage;

   try {
      // 1. Validate product ID
      const productId = Number(req.params.id);

      if (!Number.isInteger(productId) || productId <= 0) {
         return res.status(400).json({
            success: false,
            message: "Invalid product ID",
         });
      }

      // 2. Find product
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
      const body = req.body || {};
      const hasImage = Boolean(req.file);

      if (Object.keys(body).length === 0 && !hasImage) {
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
         "category",
      ];

      if (Object.keys(body).some((field) => !allowedFields.includes(field))) {
         return res.status(400).json({
            success: false,
            message: "Invalid fields provided",
         });
      }

      const { name, description, price, stock, category } = body;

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
            !Number.isInteger(Number(stock)) ||
            Number(stock) < 0)
      ) {
         return res.status(400).json({
            success: false,
            message: "Stock must be a non-negative integer",
         });
      }

      // 9. Validate category
      let categoryRecord;

      if (category !== undefined) {
         if (typeof category !== "string" || !category.trim()) {
            return res.status(400).json({
               success: false,
               message: "Invalid category",
            });
         }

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

      // 10. Prepare update data
      const data = {};

      if (name !== undefined) {
         data.name = name.trim();
      }

      if (description !== undefined) {
         data.description = description.trim();
      }

      if (price !== undefined) {
         data.price = String(price);
      }

      if (stock !== undefined) {
         data.stock = Number(stock);
      }

      if (category !== undefined) {
         data.categoryId = categoryRecord.id;
      }

      // 11. Upload new image if provided
      if (req.file) {
         if (!req.file.buffer) {
            return res.status(400).json({
               success: false,
               message: "Invalid image file",
            });
         }

         uploadedImage = await uploadImage(req.file.buffer);

         data.imageUrl = uploadedImage.secure_url;
         data.imagePublicId = uploadedImage.public_id;
      }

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

      // 13. Delete old image after successful update
      if (uploadedImage && product.imagePublicId) {
         try {
            await deleteImage(product.imagePublicId);
         } catch (cleanupError) {
            console.error(
               "Old Cloudinary image deletion failed:",
               cleanupError,
            );
         }
      }

      // 14. Send response
      return res.status(200).json({
         success: true,
         message: "Product updated successfully",
         data: updatedProduct,
      });
   } catch (error) {
      // Cleanup new image if database update fails
      if (uploadedImage?.public_id) {
         try {
            await deleteImage(uploadedImage.public_id);
         } catch (cleanupError) {
            console.error("Cloudinary cleanup failed:", cleanupError);
         }
      }

      next(error);
   }
};

// ============================ DELETE PRODUCT ============================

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

      // 2. Find product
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

      // 4. Delete image from Cloudinary
      if (product.imagePublicId) {
         try {
            await deleteImage(product.imagePublicId);
         } catch (cleanupError) {
            console.error("Cloudinary image deletion failed:", cleanupError);
         }
      }

      // 5. Send response
      return res.status(200).json({
         success: true,
         message: "Product deleted successfully",
      });
   } catch (error) {
      next(error);
   }
};

// ============================ EXPORT CONTROLLERS ============================

module.exports = {
   getProducts,
   getProductById,
   createProduct,
   updateProduct,
   deleteProduct,
};
