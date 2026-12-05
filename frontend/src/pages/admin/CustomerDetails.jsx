import { useParams } from "react-router-dom";
import { customers } from "../../data/customers";
import "./CustomerDetails.css";
import { useState } from "react";
import { Link } from "react-router-dom";

const CustomerDetails = () => {
  const [customerList, setCustomerList] = useState(customers);
  const params = useParams();
  const customerId = Number(params.customerId);

  const currentCustomer = customerList.find(
    (customer) => customer.id === customerId,
  );


  if (!currentCustomer) {
    return (
      <div className="customer-not-found">
        <h2>Customer Not Found</h2>
        <p>The customer you're looking for doesn't exist.</p>
        <Link to="/admin/customers">Back to Customers</Link>
      </div>
    );
  }
  
  return (
    <>
      {/* Customer Header */}
      <div className="customer-details-header">
        <div className="customer-details-heading">
          <div>
            <h2>Customer Details</h2>
            <p>Manage and view customer information</p>
          </div>

          <Link to="/admin/customers" className="back-to-customers">
            {" "}
            ← Back to Customers{" "}
          </Link>
        </div>

        <div className="customer-profile">
          <div className="customer-avatar">
            {currentCustomer.name
              .split(" ")
              .map((word) => word[0])
              .join("")}
          </div>

          <div className="customer-profile-info">
            <h3>{currentCustomer.name}</h3>
            <p>Customer ID: #{currentCustomer.id}</p>
            <p>Joined on {currentCustomer.joinedDate}</p>
          </div>

          <span
            className={
              currentCustomer.status === "Active" ? "active" : "inactive"
            }
          >
            {currentCustomer.status}
          </span>
        </div>
      </div>

      {/* Customer Overview */}
      <div className="customer-overview">
        <div className="customer-overview-card">
          <p>Total Orders</p>
          <h3>{currentCustomer.totalOrders}</h3>
        </div>

        <div className="customer-overview-card">
          <p>Total Spent</p>
          <h3>${currentCustomer.totalSpent}</h3>
        </div>
      </div>

      {/* Personal + Address Information */}
      <div className="customer-information">
        <div className="customer-info-card">
          <h3>Personal Information</h3>

          <div className="customer-info-item">
            <span>Full Name</span>
            <p>{currentCustomer.name}</p>
          </div>

          <div className="customer-info-item">
            <span>Email Address</span>
            <p>{currentCustomer.email}</p>
          </div>

          <div className="customer-info-item">
            <span>Phone Number</span>
            <p>{currentCustomer.phone}</p>
          </div>

          <div className="customer-info-item">
            <span>Joined Date</span>
            <p>{currentCustomer.joinedDate}</p>
          </div>
        </div>

        <div className="customer-info-card">
          <h3>Address Information</h3>

          <div className="customer-info-item">
            <span>Street</span>
            <p>{currentCustomer.address.street}</p>
          </div>

          <div className="customer-info-item">
            <span>City</span>
            <p>{currentCustomer.address.city}</p>
          </div>

          <div className="customer-info-item">
            <span>State</span>
            <p>{currentCustomer.address.state}</p>
          </div>

          <div className="customer-info-item">
            <span>Postal Code</span>
            <p>{currentCustomer.address.postalCode}</p>
          </div>

          <div className="customer-info-item">
            <span>Country</span>
            <p>{currentCustomer.address.country}</p>
          </div>
        </div>
      </div>

      {/* Order History */}

      <div className="customer-order-history">
        <div className="customer-order-header">
          <h3>Order History</h3>
          <p>{currentCustomer.orderHistory.length} Orders</p>
        </div>

        <div className="customer-order-table-container">
          <table className="customer-order-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Order Date</th>
                <th>Items</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {currentCustomer.orderHistory.length > 0 ? (
                currentCustomer.orderHistory.map((order) => (
                  <tr key={order.orderId}>
                    <td>#{order.orderId}</td>
                    <td>{order.date}</td>
                    <td>{order.items}</td>
                    <td>${order.amount}</td>
                    <td>
                      <span className={`order-status ${order.status.toLowerCase()}`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">No orders found for this customer.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default CustomerDetails;
