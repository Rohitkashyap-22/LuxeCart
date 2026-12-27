const prisma = require("../config/prisma");

// ================= GET CART =================

const getCart = async (req, res, next) => {
   try {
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
      if (!cart) {
         return res.status(200).json({
            success: true,
            message: "Cart is empty",
            data: {
               items: [],
            },
         });
      }
      return res.status(200).json({
         success: true,
         message: "Cart fetched successfully",
         data: cart,
      });
   } catch (error) {
      next(error)
   }
};

// ================= ADD TO CART =================

const addToCart = () => {};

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
