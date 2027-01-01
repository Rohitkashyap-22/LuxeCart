import { useState, createContext, useEffect } from "react";
import api from "../services/api";

const CartContext = createContext();

const CartProvider = ({ children }) => {
   const [cartItems, setCartItems] = useState([]);

   const fetchCart = async () => {
      try {
         const response = await api.get("/cart");

         const items = response.data.data.items.map((item) => ({
            id: item.product.id,
            cartItemId: item.id,
            name: item.product.name,
            price: Number(item.product.price),
            image: item.product.imageUrl,
            quantity: item.quantity,
         }));

         setCartItems(items);
      } 
      catch (error) {
         console.error("Failed to fetch cart:", error);
      }
   };

   useEffect(() => {
      fetchCart();
   }, []);

   // Add a product to cart
   const addToCart = async (product) => {
      try {
         // send new product details to backend
         await api.post("/cart", {
            productId: product.id,
            quantity: 1,
         });

         // fetch the new product list and re-render the new list
         await fetchCart()
      } 
      catch (error) {
         console.error("Failed to add product to cart:", error);
      }
   };

   // Decrease product quantity and remove it if quantity becomes 0
   const minusToCart = async (product) => {
      try {
         if (product.quantity === 1) {
            await api.delete(`/cart/${product.cartItemId}`);
         } else {
            await api.put(`/cart/${product.cartItemId}`, {
               quantity: product.quantity - 1,
            });
         }

         // fetch the new product list and re-render the new list
         await fetchCart();
      } 
      catch (error) {
         console.error("Failed to update cart:", error);
      }
   };

   // Remove a product completely from the cart
   const removeFromCart = async (product) => {
      try {
         await api.delete(`/cart/${product.cartItemId}`);

         // fetch the new product list and re-render the new list
         await fetchCart();
      } 
      catch (error) {
         console.error("Failed to remove product:", error);
      }
   };

   return (
      <CartContext.Provider
         value={{
            cartItems,
            addToCart,
            minusToCart,
            removeFromCart,
         }}
      >
         {children}
      </CartContext.Provider>
   );
};

export { CartContext, CartProvider };
