export const orders = [
  {
    orderId: "1001",
    date: "2026-11-24",
    status: "Delivered",

    customer: {
      name: "Rahul Sharma",
      email: "rahul@gmail.com",
      phone: "9876543210",
      address: "Jaipur, Rajasthan",
    },

    products: [
      {
        id: 1,
        name: "Classic Watch",
        price: 599,
        quantity: 1,
        image: "/products/Watch.jpg",
      },
      {
        id: 2,
        name: "Leather Wallet",
        price: 200,
        quantity: 1,
        image: "",
      },
    ],

    payment: {
      method: "UPI",
      status: "Paid",
    },

    subtotal: 799,
    shipping: 0,
    amount: 799,
  },

  {
    orderId: "1002",
    date: "2026-11-23",
    status: "Pending",

    customer: {
      name: "Aman Verma",
      email: "aman@gmail.com",
      phone: "9876543211",
      address: "Kota, Rajasthan",
    },

    products: [
      {
        id: 3,
        name: "Premium Handbag",
        price: 999,
        quantity: 1,
        image: "/products/Handbag.jpg",
      },
    ],

    payment: {
      method: "Cash on Delivery",
      status: "Pending",
    },

    subtotal: 999,
    shipping: 0,
    amount: 999,
  },

  {
    orderId: "1003",
    date: "2026-11-22",
    status: "Shipped",

    customer: {
      name: "Priya Singh",
      email: "priya@gmail.com",
      phone: "9876543212",
      address: "Delhi, India",
    },

    products: [
      {
        id: 4,
        name: "Designer Scarf",
        price: 499,
        quantity: 1,
        image: "/products/scarf.jpg",
      },
      {
        id: 5,
        name: "Fashion Bracelet",
        price: 500,
        quantity: 2,
        image: "/products/Bracelete.jpg",
      },
    ],

    payment: {
      method: "Credit Card",
      status: "Paid",
    },

    subtotal: 1499,
    shipping: 0,
    amount: 1499,
  },

  {
    orderId: "1004",
    date: "2026-11-21",
    status: "Processing",

    customer: {
      name: "Neha Gupta",
      email: "neha@gmail.com",
      phone: "9876543213",
      address: "Mumbai, Maharashtra",
    },

    products: [
      {
        id: 6,
        name: "Casual Shirt",
        price: 1299,
        quantity: 2,
        image: "/products/Shirt.jpg",
      },
    ],

    payment: {
      method: "UPI",
      status: "Paid",
    },

    subtotal: 2598,
    shipping: 0,
    amount: 2598,
  },

  {
    orderId: "1005",
    date: "2026-11-20",
    status: "Cancelled",

    customer: {
      name: "Vikas Kumar",
      email: "vikas@gmail.com",
      phone: "9876543214",
      address: "Lucknow, Uttar Pradesh",
    },

    products: [
      {
        id: 7,
        name: "Sports Shoes",
        price: 1999,
        quantity: 1,
        image: "/products/Shoes.jpg",
      },
    ],

    payment: {
      method: "Cash on Delivery",
      status: "Cancelled",
    },

    subtotal: 1999,
    shipping: 0,
    amount: 1999,
  },

  {
    orderId: "1006",
    date: "2026-11-19",
    status: "Delivered",

    customer: {
      name: "Anjali Mehta",
      email: "anjali@gmail.com",
      phone: "9876543215",
      address: "Indore, Madhya Pradesh",
    },

    products: [
      {
        id: 8,
        name: "Fashion Handbag",
        price: 1499,
        quantity: 1,
        image: "/products/Handbag.jpg",
      },
      {
        id: 9,
        name: "Designer Scarf",
        price: 599,
        quantity: 1,
        image: "/products/scarf.jpg",
      },
    ],

    payment: {
      method: "Debit Card",
      status: "Paid",
    },

    subtotal: 2098,
    shipping: 0,
    amount: 2098,
  },

  {
    orderId: "1007",
    date: "2026-11-18",
    status: "Shipped",

    customer: {
      name: "Karan Malhotra",
      email: "karan@gmail.com",
      phone: "9876543216",
      address: "Chandigarh, India",
    },

    products: [
      {
        id: 10,
        name: "Classic Watch",
        price: 599,
        quantity: 1,
        image: "/products/Watch.jpg",
      },
    ],

    payment: {
      method: "UPI",
      status: "Paid",
    },

    subtotal: 599,
    shipping: 0,
    amount: 599,
  },

  {
    orderId: "1008",
    date: "2026-11-17",
    status: "Pending",

    customer: {
      name: "Sneha Joshi",
      email: "sneha@gmail.com",
      phone: "9876543217",
      address: "Pune, Maharashtra",
    },

    products: [
      {
        id: 11,
        name: "Premium Handbag",
        price: 1499,
        quantity: 1,
        image: "/products/Handbag.jpg",
      },
      {
        id: 12,
        name: "Casual Shirt",
        price: 1299,
        quantity: 1,
        image: "/products/Shirt.jpg",
      },
      {
        id: 13,
        name: "Fashion Bracelet",
        price: 1499,
        quantity: 1,
        image: "/products/Bracelete.jpg",
      },
    ],

    payment: {
      method: "Cash on Delivery",
      status: "Pending",
    },

    subtotal: 4297,
    shipping: 0,
    amount: 4297,
  },
];
  