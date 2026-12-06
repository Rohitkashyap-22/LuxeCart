import { useState } from "react";
import { customers } from "../../data/customers";
import { Link } from "react-router-dom";
import "./AdminCustomers.css";

const AdminCustomers = () => {
  const [customerList, setCustomerList] = useState(customers);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const handleStatus = (e) => {
    setStatusFilter(e.target.value);
  };
  const handleSearch = (e) => {
    setSearch(e.target.value);
  };

  const searchKey = search.trim().toLowerCase();
  const filteredCustomers = customerList.filter((customer) => {
    const matchSearch =
      search === "" ||
      customer.name.toLowerCase().includes(searchKey) ||
      customer.email.toLowerCase().includes(searchKey) ||
      customer.phone.includes(searchKey);
    const matchStatus =
      statusFilter === customer.status || statusFilter === "all";
    return matchSearch && matchStatus;
  });

  let activeCustomers = 0;
  let totalOrders = 0;
  customerList.forEach((customer) => {
    if (customer.status === "Active") {
      activeCustomers++;
    }
    totalOrders = totalOrders + customer.totalOrders;
  });
  const inActiveCustomers = customerList.length - activeCustomers;

  return (
    <div className="customers-page">
      {/* Page Heading */}
      <div className="customers-header">
        <h2>Customers</h2>
        <p>Manage and view your store customers</p>
      </div>

      {/* Customer Summary */}
      <div className="customer-stats">
        <div className="customer-stat-card">
          <p>Total Customers</p>
          <h3>{customerList.length}</h3>
        </div>

        <div className="customer-stat-card">
          <p>Active Customers</p>
          <h3>{activeCustomers}</h3>
        </div>

        <div className="customer-stat-card">
          <p>Inactive Customers</p>
          <h3>{inActiveCustomers}</h3>
        </div>

        <div className="customer-stat-card">
          <p>Total Orders</p>
          <h3>{totalOrders}</h3>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="customers-filters">
        <input
          type="text"
          name="customer-search"
          id="customer-search"
          placeholder="Search Customer Name or Email..."
          value={search}
          onChange={handleSearch}
        />

        <div className="customer-sort">
          <select
            name="status"
            id="customer-status"
            value={statusFilter}
            onChange={handleStatus}
          >
            <option value="all">All Customers</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Customers Table */}
      <div className="customer-table-container">
        <table className="customer-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Joined Date</th>
              <th>Total Orders</th>
              <th>Total Spent</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredCustomers.length > 0 ? (
              filteredCustomers.map((elem) => (
                <tr key={elem.id}>
                  <td>{elem.name}</td>
                  <td>{elem.email}</td>
                  <td>{elem.phone}</td>
                  <td>{elem.joinedDate}</td>
                  <td>{elem.totalOrders}</td>
                  <td>${elem.totalSpent}</td>
                  <td>{elem.status}</td>
                  <td>
                    <Link className="customer-view-btn" to={`/admin/customers/${elem.id}`}>View</Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8">No customers found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminCustomers;
