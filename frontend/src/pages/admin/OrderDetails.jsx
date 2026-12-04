import "./OrderDetails.css";
import { orders } from "../../data/orders";
import { useState } from "react";
import { useParams } from "react-router-dom";

const OrderDetails = () => {
  const [orderList, setOrderList] = useState(orders);
  const params = useParams();
  const orderId = params.orderId;

  const order = orderList.find((elem) => elem.orderId === orderId);

  const [currentStatus, setCurrentStatus] = useState(order?.status || "");

  if (!order) {
    return (
      <div className="order-not-found">
        <h2>Order Not Found</h2>
        <p>The order you're looking for doesn't exist.</p>
      </div>
    );
  }

  const totalProducts = order.products.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  const updateStatus = () => {
    const updatedOrders = orderList.map((item) =>
      item.orderId === orderId ? { ...item, status: currentStatus } : item,
    );

    setOrderList(updatedOrders);
  };

  return (
    <>
      <div className="order-details-header">
        <div>
          <h3>Order #{order.orderId}</h3>
          <p>{order.status}</p>
        </div>
        <p>Order Date: {order.date}</p>
      </div>

      {/* Customer Information */}

      <div className="order-customer-section">
        <h3>Customer Information</h3>

        <div className="order-customer-details">
          <div className="order-customer-item">
            <span>Customer Name</span>
            <p>{order.customer.name}</p>
          </div>

          <div className="order-customer-item">
            <span>Email Address</span>
            <p>{order.customer.email}</p>
          </div>

          <div className="order-customer-item">
            <span>Phone Number</span>
            <p>{order.customer.phone}</p>
          </div>

          <div className="order-customer-item">
            <span>Shipping Address</span>
            <p>{order.customer.address}</p>
          </div>
        </div>
      </div>

      {/* Ordered Products */}

      <div className="order-products-section">
        <div className="order-products-header">
          <h3>Order #{order.orderId}</h3>
          <h5>{order.status}</h5>
        </div>

        <div className="order-products-list">
          {order.products.map((item) => (
            <div className="order-product-item" key={item.id}>
              <img src={item.image} alt={item.name} />

              <div className="order-product-details">
                <h3>{item.name}</h3>
                <p>Price: ${item.price}</p>
                <p>Quantity: {item.quantity}</p>
                <p>Total: ${item.price * item.quantity}</p>
              </div>
            </div>
          ))}
        </div>

        <h3>Total Items: {totalProducts}</h3>
        <h3>Total Amount: ${order.amount}</h3>
      </div>

      {/* Payment Information */}

      <div className="order-payment-section">
        <h3>Payment Information</h3>

        <div className="order-payment-details">
          <div>
            <span>Subtotal</span>
            <h3>${order.subtotal}</h3>
          </div>

          <div>
            <span>Shipping</span>
            <h3>${order.shipping}</h3>
          </div>

          <div>
            <span>Transaction Amount</span>
            <h3>${order.amount}</h3>
          </div>

          <div>
            <span>Payment Method</span>
            <h3>{order.payment.method}</h3>
          </div>

          <div>
            <span>Payment Status</span>
            <h3>{order.payment.status}</h3>
          </div>
        </div>
      </div>

      {/* Update Order Status */}

      <div className="order-status-section">
        <h3>Update Order Status</h3>

        <div className="order-current-status">
          <span>Current Status</span>
          <p>{order.status}</p>
        </div>

        <label htmlFor="statusUpdate">Change Order Status</label>

        <select
          name="statusUpdate"
          id="statusUpdate"
          value={currentStatus}
          onChange={(e) => setCurrentStatus(e.target.value)}
        >
          <option value="Pending">Pending</option>
          <option value="Processing">Processing</option>
          <option value="Shipped">Shipped</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>

        <button
          onClick={updateStatus}
          disabled={currentStatus === order.status}
        >
          Update Status
        </button>
      </div>
    </>
  );
};

export default OrderDetails;
