# LuxeCart – E-Commerce Website

A full-stack e-commerce application built to understand and implement real-world e-commerce functionality using the MERN stack.

**Tagline:** Everything, All at One Place!

## Tech Stack

### Frontend
- React.js
- React Router DOM
- JavaScript
- HTML5
- CSS3
- Context API

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose

*Backend development and frontend-backend integration are planned for upcoming phases.*

## Features Implemented

### Customer Side
- Home page with featured products
- Products listing page
- Product search and category filtering
- Individual product details page
- Add products to cart
- Increase/decrease product quantity
- Remove products from cart
- Dynamic cart subtotal and total calculation
- Checkout form with validation
- Cash on Delivery and Online payment options (UI)
- Order confirmation page
- Login and registration
- Logout functionality
- Protected routes for authenticated users

### Admin Side
- Admin dashboard UI
- Admin products page UI
- Admin orders page UI
- Admin customers page UI
- Admin layout with sidebar navigation
- Nested routing using React Router

*Admin CRUD operations, role-based authorization and backend integration are pending.*

## Important Concepts Learned

### React Fundamentals
- Components, props and state
- `useState` and controlled inputs
- `useEffect` and dependency arrays
- `useContext` and Context API
- Sharing state between components
- Reusable components
- Handling forms and form submissions

### React Router
- `BrowserRouter`, `Routes` and `Route`
- Dynamic routes using URL parameters
- `useNavigate()` for programmatic navigation
- `useLocation()` for accessing current route information
- `<Navigate />` for conditional redirects
- Nested routes and `<Outlet />`
- Protected routes
- Navigation state using the `state` prop
- `replace` option in navigation

### Authentication & Protected Routing

Implemented a basic frontend authentication flow using React Context API and LocalStorage.

Important concepts learned:

- Registration and login flow
- Storing and retrieving user data using LocalStorage
- Managing authentication state through Context API
- Restoring login state after page refresh using `useEffect`
- Handling initial authentication checks using `authLoading`
- Preventing premature redirects while authentication is being restored
- Creating a reusable `ProtectedRoute` component
- Redirecting unauthenticated users to the login page
- Preserving the originally requested route using navigation state
- Redirecting users back to their requested page after successful login
- Using optional chaining (`?.`) and fallback values (`||`) while accessing navigation state

**Example:** If a logged-out user opens `/admin`, they are redirected to `/login`. After successful login, they are redirected back to `/admin`.

### Cart & Checkout
- Managing global cart state using Context API
- Adding, removing and updating cart quantities
- Calculating subtotal, shipping and total dynamically
- Form validation using HTML attributes and JavaScript
- Passing form data between pages using sessionStorage
- Clearing cart after placing an order

### CSS & UI
- CSS Flexbox and Grid
- Responsive layout basics
- Reusable CSS styling
- Admin dashboard layout
- Two-column checkout and order confirmation layouts

## Current Project Status

| Phase | Status |
|---|---|
| Frontend UI | Completed |
| Reusable Components | Completed |
| Product Listing & Search | Completed |
| Cart Functionality | Completed |
| Checkout & Order Confirmation | Completed |
| Authentication | Completed (Frontend Demo) |
| Protected Routing | Completed (Frontend Demo) |
| Admin CRUD Functionality | Pending |
| Backend Development | Pending |
| Database Integration | Pending |
| Frontend-Backend Integration | Pending |
| Testing & Deployment | Pending |

## Upcoming Improvements

- Implement admin-only role-based authorization
- Complete Admin Products CRUD operations
- Implement Admin Orders and Customers functionality
- Build REST APIs using Node.js and Express.js
- Connect MongoDB using Mongoose
- Implement secure authentication and password hashing
- Integrate frontend with backend APIs
- Add proper order and product management
- Test and deploy the application

## Important Note

The current authentication system is implemented using LocalStorage for learning and frontend demonstration purposes only. It is not production-ready.

Secure authentication, password hashing, server-side authorization and admin role verification will be implemented during backend development.

## Project Goal

The goal of LuxeCart is to build a complete e-commerce application while learning React, state management, routing, authentication, backend development, database operations and full-stack application architecture.