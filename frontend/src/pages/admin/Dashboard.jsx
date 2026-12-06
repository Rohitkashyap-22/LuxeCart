import "./Dashboard.css";
import { NavLink } from "react-router-dom";
import { orders } from "../../data/orders";
import { products } from "../../data/product";

const Dashboard = () => {
  const totalProducts = products.length;

  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) => order.status === "Pending",
  ).length;

  const totalRevenue = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce((total, order) => total + order.amount, 0);

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  return (
    <div className="dashboard">
      <div className="dashboard-heading">
        <h2>Dashboard</h2>
        <p>Welcome back, Admin! Here's what's happening with your store.</p>
      </div>

      <div className="store-summary">
        <div className="store-summary-card">
          <p>Total Products</p>
          <h3>{totalProducts}</h3>
          <p>Products in store</p>
        </div>

        <div className="store-summary-card">
          <p>Total Orders</p>
          <h3>{totalOrders}</h3>
          <p>All orders</p>
        </div>

        <div className="store-summary-card">
          <p>Pending Orders</p>
          <h3>{pendingOrders}</h3>
          <p>Awaiting processing</p>
        </div>

        <div className="store-summary-card">
          <p>Total Revenue</p>
          <h3>${totalRevenue.toLocaleString("en-US")}</h3>
          <p>Sales excluding cancelled orders</p>
        </div>
      </div>

      <h3 className="table-heading">Recent Orders</h3>

      <table className="recent-orders">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Customer</th>
            <th>Date</th>
            <th>Amount</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {recentOrders.map((elem) => {
            return (
              <tr key={elem.orderId}>
                <td>#{elem.orderId}</td>
                <td>{elem.customer.name}</td>
                <td>
                  {new Date(elem.date).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </td>
                <td>${elem.amount.toLocaleString("en-US")}</td>
                <td>{elem.status}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="quick-action">
        <NavLink to="/admin/orders">View All Orders</NavLink>
        <NavLink to="/admin/products">+Add Product</NavLink>
      </div>
    </div>
  );
};

export default Dashboard;
