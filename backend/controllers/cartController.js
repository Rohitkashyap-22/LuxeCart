const prisma = require("../config/prisma");

// ================= GET CART =================

const getCart = async (req, res, next) => {
   try {
      // Find the logged-in user's cart and its products
      const cart = await prisma.cart.findUnique({
         where: {
            userId: req.user.id,
         },
         include: {
            items: {
               include: {
                  product: true,
               },
            },
         },
      });

      // Return empty cart if user has not added anything
      if (!cart) {
         return res.status(200).json({
            success: true,
            message: "Cart is empty",
            data: { items: [] },
         });
      }

      return res.status(200).json({
         success: true,
         message: "Cart fetched successfully",
         data: cart,
      });
   } catch (error) {
      next(error);
   }
};

// ================= ADD TO CART =================

const addToCart = async (req, res, next) => {
   try {
      // Get logged-in user ID from authMiddleware
      const userId = req.user.id;
      const productId = Number(req.body.productId);
      const quantity = Number(req.body.quantity ?? 1);

      // Validate product ID
      if (!Number.isInteger(productId) || productId <= 0) {
         return res.status(400).json({
            success: false,
            message: "Invalid product ID",
         });
      }

      // Validate requested quantity
      if (!Number.isInteger(quantity) || quantity <= 0) {
         return res.status(400).json({
            success: false,
            message: "Invalid quantity",
         });
      }

      // Find product in database
      const product = await prisma.product.findUnique({
         where: { id: productId },
      });

      // Check whether product exists and is active
      if (!product || !product.isActive) {
         return res.status(404).json({
            success: false,
            message: "Product not found",
         });
      }

      // Find cart belonging to logged-in user
      const cart = await prisma.cart.findUnique({
         where: { userId },
      });

      let cartId;

      // Create a cart if it does not exist
      if (!cart) {
         const newCart = await prisma.cart.create({
            data: { userId },
         });

         cartId = newCart.id;
      } else {
         // Use existing cart ID
         cartId = cart.id;
      }

      // Check whether this product already exists in this cart
      const cartItem = await prisma.cartItem.findUnique({
         where: {
            cartId_productId: {
               cartId,
               productId,
            },
         },
      });

      // Calculate final quantity after adding the product
      const newQuantity = (cartItem?.quantity || 0) + quantity;

      // check if quantity does not exceed stock
      if (newQuantity > product.stock) {
         return res.status(400).json({
            success: false,
            message: "Requested quantity exceeds available stock",
         });
      }

      if (cartItem) {
         // If product exists, update its quantity
         await prisma.cartItem.update({
            where: {
               cartId_productId: {
                  cartId,
                  productId,
               },
            },
            data: {
               quantity: newQuantity,
            },
         });
      } else {
         // If product does not exist, create a new cart item
         await prisma.cartItem.create({
            data: {
               cartId,
               productId,
               quantity,
            },
         });
      }

      return res.status(200).json({
         success: true,
         message: "Product added to cart successfully",
      });
   } catch (error) {
      next(error);
   }
};

// ================= UPDATE CART ITEM =================

const updateCartItem = () => {};

// ================= REMOVE CART ITEM =================

const removeCartItem = () => {};

// ================= EXPORTS =================

module.exports = {
   getCart,
   addToCart,
   updateCartItem,
   removeCartItem,
};
