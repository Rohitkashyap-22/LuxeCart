const { Prisma, OrderStatus } = require("@prisma/client");
const prisma = require("../config/prisma");

// ================= GET ALL ORDERS =================

const getOrders = async (req, res, next) => {
   try {
      const orders = await prisma.order.findMany({
         include: {
            items: true,
            payments: true,
            user: {
               select: {
                  id: true,
                  name: true,
                  email: true,
               },
            },
         },
         orderBy: {
            createdAt: "desc",
         },
      });

      return res.status(200).json({
         success: true,
         count: orders.length,
         data: orders,
      });
   } catch (error) {
      next(error);
   }
};

// ================= GET ORDER BY ID =================

const getOrderById = async (req, res, next) => {
   try {
      const orderId = Number(req.params.id);
      if (!Number.isInteger(orderId) || orderId <= 0) {
         return res.status(400).json({
            success: false,
            message: "Invalid order ID",
         });
      }
      const order = await prisma.order.findUnique({
         where: {
            id: orderId,
         },
         include: {
            user: {
               select: {
                  id: true,
                  name: true,
                  email: true,
               },
            },
            items: true,
            payments: true,
         },
      });
      if (!order) {
         return res.status(404).json({
            success: false,
            message: "Order not found",
         });
      }
      // CHECK ORDER OWNERSHIP
      if (req.user.role !== "ADMIN" && order.userId !== req.user.id) {
         return res.status(403).json({
            success: false,
            message: "Access denied. You can only view your own orders.",
         });
      }
      return res.status(200).json({
         success: true,
         data: order,
      });
   } catch (error) {
      next(error);
   }
};

// ================= CREATE ORDER =================

const createOrder = async (req, res, next) => {
   try {
      const {
         shippingName,
         shippingPhone,
         shippingAddress,
         shippingCity,
         shippingState,
         shippingPostalCode,
         shippingCountry,
         items,
      } = req.body;

      // ======= VALIDATING FIELDS ========

      // SHIPPING DETAILS
      if (
         !shippingName ||
         !shippingPhone ||
         !shippingAddress ||
         !shippingCity ||
         !shippingState ||
         !shippingPostalCode ||
         !shippingCountry
      ) {
         return res.status(400).json({
            success: false,
            message: "All shipping details are required",
         });
      }

      // PHONE VALIDATION
      if (
         typeof shippingPhone !== "string" ||
         !/^\+?[0-9]{10,15}$/.test(shippingPhone)
      ) {
         return res.status(400).json({
            success: false,
            message: "Invalid phone number",
         });
      }

      // POSTAL CODE VALIDATION
      if (
         typeof shippingPostalCode !== "string" ||
         !/^[0-9]{6}$/.test(shippingPostalCode)
      ) {
         return res.status(400).json({
            success: false,
            message: "Invalid postal code",
         });
      }

      // ITEMS VALIDATION
      if (!Array.isArray(items) || items.length === 0) {
         return res.status(400).json({
            success: false,
            message: "At least one product is required",
         });
      }

      // INDIVIDUAL ITEM VALIDATION
      for (const item of items) {
         if (
            !item ||
            !Number.isInteger(item.productId) ||
            item.productId <= 0 ||
            !Number.isInteger(item.quantity) ||
            item.quantity <= 0
         ) {
            return res.status(400).json({
               success: false,
               message: "Invalid product ID or quantity",
            });
         }
      }

      // ======== PRODUCT VERIFICATION ========

      // EXTRACT PRODUCT IDs
      const productIds = items.map((item) => item.productId);

      // CHECK DUPLICATE PRODUCT IDs
      const uniqueProductIds = new Set(productIds);

      if (uniqueProductIds.size !== productIds.length) {
         return res.status(400).json({
            success: false,
            message: "Duplicate products are not allowed",
         });
      }

      // FETCH PRODUCTS FROM DATABASE
      const products = await prisma.product.findMany({
         where: {
            id: {
               in: productIds,
            },
         },
      });

      // CHECK PRODUCT EXISTENCE
      if (products.length !== items.length) {
         return res.status(400).json({
            success: false,
            message: "One or more products do not exist",
         });
      }

      // ACTIVE STATUS CHECK
      const inactiveProduct = products.find((product) => !product.isActive);

      if (inactiveProduct) {
         return res.status(400).json({
            success: false,
            message: `${inactiveProduct.name} is currently unavailable`,
         });
      }

      // STOCK CHECK
      for (const item of items) {
         const product = products.find(
            (product) => product.id === item.productId,
         );

         if (item.quantity > product.stock) {
            return res.status(400).json({
               success: false,
               message: `Insufficient stock for ${product.name}`,
            });
         }
      }

      // ========= TOTAL AMOUNT CALCULATION ==========

      let totalAmount = new Prisma.Decimal(0);
      for (const item of items) {
         const product = products.find(
            (product) => product.id === item.productId,
         );
         totalAmount = totalAmount.plus(product.price.mul(item.quantity));
      }

      // =================== ORDER TRANSACTION ===================

      const order = await prisma.$transaction(async (tx) => {
         // CREATE ORDER
         const newOrder = await tx.order.create({
            data: {
               userId: req.user.id,
               totalAmount,
               shippingName,
               shippingPhone,
               shippingAddress,
               shippingCity,
               shippingState,
               shippingPostalCode,
               shippingCountry,
            },
         });

         // PREPARE ORDER ITEMS
         const orderItems = items.map((item) => {
            const product = products.find((p) => p.id === item.productId);

            return {
               orderId: newOrder.id,
               productId: product.id,
               productName: product.name,
               price: product.price,
               quantity: item.quantity,
            };
         });

         // CREATE ORDER ITEMS
         await tx.orderItem.createMany({
            data: orderItems,
         });

         // UPDATE PRODUCT STOCK
         for (const item of items) {
            const updatedProduct = await tx.product.updateMany({
               where: {
                  id: item.productId,
                  isActive: true,
                  stock: {
                     gte: item.quantity,
                  },
               },
               data: {
                  stock: {
                     decrement: item.quantity,
                  },
               },
            });

            // updateMany() returns a ek result object in which "count" tells no. of udpated records.
            if (updatedProduct.count !== 1) {
               const product = products.find((p) => p.id === item.productId);
               // make a new error
               const error = new Error(
                  `Insufficient stock for ${product.name}`,
               );
               error.code = "INSUFFICIENT_STOCK";
               throw error;
            }
         }

         // RETURN CREATED ORDER WITH ITEMS
         return tx.order.findUnique({
            where: { id: newOrder.id },
            include: { items: true },
         });
      });

      // SEND RESPONSE
      return res.status(201).json({
         success: true,
         data: order,
      });
   } catch (error) {
      if (error.code === "INSUFFICIENT_STOCK") {
         return res.status(400).json({
            success: false,
            message: error.message,
         });
      }

      next(error);
   }
};

// ================= UPDATE ORDER STATUS =================

const updateOrderStatus = async (req, res, next) => {
   try {
      // GET ORDER ID
      const orderId = Number(req.params.id);

      // VALIDATE ORDER ID
      if (!Number.isInteger(orderId) || orderId <= 0) {
         return res.status(400).json({
            success: false,
            message: "Invalid order ID",
         });
      }

      // GET STATUS FROM REQUEST BODY
      const { status } = req.body;

      // VALIDATE STATUS
      if (!status || !Object.values(OrderStatus).includes(status)) {
         return res.status(400).json({
            success: false,
            message: "Invalid order status",
         });
      }

      // CHECK WHETHER ORDER EXISTS
      const existingOrder = await prisma.order.findUnique({
         where: {
            id: orderId,
         },
      });

      if (!existingOrder) {
         return res.status(404).json({
            success: false,
            message: "Order not found",
         });
      }

      // UPDATE ORDER STATUS
      const updatedOrder = await prisma.order.update({
         where: {
            id: orderId,
         },
         data: {
            status,
         },
         include: {
            items: true,
            payments: true,
         },
      });

      // SEND RESPONSE
      return res.status(200).json({
         success: true,
         data: updatedOrder,
      });
   } catch (error) {
      next(error);
   }
};

// ================= GET MY ORDERS =================

const getMyOrders = async (req, res, next) => {
   try {
      const orders = await prisma.order.findMany({
         where: {
            userId: req.user.id,
         },
         include: {
            items: true,
            payments: true,
         },
         orderBy: {
            createdAt: "desc",
         },
      });

      return res.status(200).json({
         success: true,
         count: orders.length,
         data: orders,
      });
   } catch (error) {
      next(error);
   }
};

// ================= EXPORTS =================

module.exports = {
   getOrders,
   getOrderById,
   createOrder,
   updateOrderStatus,
   getMyOrders,
};
