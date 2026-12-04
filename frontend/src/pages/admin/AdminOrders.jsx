import "./AdminOrders.css";
import { Link } from "react-router-dom";
import { orders } from "../../data/orders";
import { useState } from "react";

const AdminOrders = () => {
  const [orderList, setOrderList] = useState(orders);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("allStatus");
  const [dateFilter, setDateFilter] = useState("allDates");

  const handleSearch = (e) => {
    setSearch(e.target.value);
  };

  const handleStatus = (e) => {
    setStatusFilter(e.target.value);
  };

  const handleDateFilter = (e) => {
    setDateFilter(e.target.value);
  };

  // Format date as YYYY-MM-DD
  const formatDate = (date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  };

  // Date calculations
  const today = new Date();
  const todayString = formatDate(today);

  const last7Days = new Date();
  last7Days.setDate(today.getDate() - 7);

  const last30Days = new Date();
  last30Days.setDate(today.getDate() - 30);

  const last7DaysString = formatDate(last7Days);
  const last30DaysString = formatDate(last30Days);

  // Search and filters
  const filteredOrders = orderList.filter((order) => {
    const searchKey = search.trim().toLowerCase();

    const matchSearch =
      order.orderId.toLowerCase().includes(searchKey) ||
      order.customer.name.toLowerCase().includes(searchKey);

    const matchStatus =
      statusFilter === "allStatus" ||
      (order.status === "Pending" && statusFilter === "pending") ||
      (order.status === "Processing" && statusFilter === "processing") ||
      (order.status === "Shipped" && statusFilter === "shipped") ||
      (order.status === "Delivered" && statusFilter === "delivered") ||
      (order.status === "Cancelled" && statusFilter === "cancelled");

    const matchDate =
      dateFilter === "allDates" ||
      (dateFilter === "today" && order.date === todayString) ||
      (dateFilter === "last-7-days" &&
        order.date >= last7DaysString &&
        order.date <= todayString) ||
      (dateFilter === "last-30-days" &&
        order.date >= last30DaysString &&
        order.date <= todayString);

    return matchSearch && matchStatus && matchDate;
  });

  // Statistics
  const pending = orderList.filter(
    (order) => order.status === "Pending",
  ).length;

  const processing = orderList.filter(
    (order) => order.status === "Processing",
  ).length;

  const delivered = orderList.filter(
    (order) => order.status === "Delivered",
  ).length;

  return (
    <div className="orders-page">
      {/* Page Heading */}
      <div className="orders-header">
        <h2>Orders</h2>
        <p>Manage and track all customer orders</p>
      </div>

      {/* Order Summary */}
      <div className="orders-stats">
        <div className="orders-stat-card">
          <p>Total Orders</p>
          <h3>{orderList.length}</h3>
        </div>

        <div className="orders-stat-card">
          <p>Pending</p>
          <h3>{pending}</h3>
        </div>

        <div className="orders-stat-card">
          <p>Processing</p>
          <h3>{processing}</h3>
        </div>

        <div className="orders-stat-card">
          <p>Delivered</p>
          <h3>{delivered}</h3>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="orders-filters">
        <input
          type="text"
          name="orders-search"
          id="orders-search"
          placeholder="Search Order ID or Customer..."
          value={search}
          onChange={handleSearch}
        />

        <div className="orders-sort">
          <select
            name="status"
            id="status"
            value={statusFilter}
            onChange={handleStatus}
          >
            <option value="allStatus">All Status</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            name="dates"
            id="dates"
            value={dateFilter}
            onChange={handleDateFilter}
          >
            <option value="allDates">All Dates</option>
            <option value="today">Today</option>
            <option value="last-7-days">Last 7 Days</option>
            <option value="last-30-days">Last 30 Days</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="order-table-container">
        <table className="order-table">
          <thead>
            <tr>
              <th>Order Id</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Items</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredOrders.length > 0 ? (
              filteredOrders.map((elem) => (
                <tr key={elem.orderId}>
                  <td>{elem.orderId}</td>
                  <td>{elem.customer.name}</td>
                  <td>{elem.date}</td>
                  <td>
                    {elem.products.reduce((total, product) => {
                      return (total + product.quantity)
                    },0)}
                  </td>
                  <td>${elem.amount}</td>
                  <td>{elem.status}</td>
                  <td>
                    <Link to={`/admin/orders/${elem.orderId}`}>View</Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7">No orders found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminOrders;
