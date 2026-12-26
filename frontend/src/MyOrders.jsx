
import { useEffect, useState } from "react";
import "./MyOrders.css";

const API_URL = `${import.meta.env.VITE_API_URL}/api/orders/my-orders`;

function formatPrice(price) {
  return `₹${Number(price || 0).toLocaleString("en-IN")}`;
}

function formatDate(date) {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function MyOrders({ onBack }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMyOrders = async () => {
      try {
        const token = localStorage.getItem("shopeaseToken");

        if (!token) {
          throw new Error("Please login to view your orders.");
        }

        const response = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load your orders.");
        }

        setOrders(data.orders || []);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchMyOrders();
  }, []);

  const getStatusClass = (status) => {
    return (status || "Pending").toLowerCase();
  };

  return (
    <div className="my-orders-page">
      <header className="my-orders-header">
        <button className="orders-back-btn" onClick={onBack}>
          ← Continue Shopping
        </button>

        <div className="orders-brand">
          shop<span>ease.</span>
        </div>

        <div className="orders-header-label">MY ACCOUNT</div>
      </header>

      <main className="my-orders-container">
        <div className="orders-heading">
          <div>
            <p className="orders-eyebrow">YOUR SHOPPING HISTORY</p>
            <h1>My Orders</h1>
            <p className="orders-subtitle">
              Track and manage all your ShopEase purchases.
            </p>
          </div>

          {!loading && !error && (
            <div className="orders-count">
              <strong>{orders.length}</strong>
              <span>{orders.length === 1 ? "Order" : "Orders"}</span>
            </div>
          )}
        </div>

        {loading ? (
          <div className="orders-message">
            <div className="orders-loader"></div>
            <p>Loading your orders...</p>
          </div>
        ) : error ? (
          <div className="orders-message orders-error">
            <h2>Unable to load orders</h2>
            <p>{error}</p>
            <button onClick={onBack}>Back to Shopping</button>
          </div>
        ) : orders.length === 0 ? (
          <div className="orders-empty">
            <div className="empty-order-icon">□</div>
            <h2>No orders yet</h2>
            <p>
              You haven't placed any orders yet. Explore our collection
              and find something you love.
            </p>
            <button onClick={onBack}>START SHOPPING</button>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <article className="order-card" key={order.id}>
                <div className="order-card-top">
                  <div>
                    <span className="order-label">ORDER ID</span>
                    <h3>#{order.id}</h3>
                    <p className="order-date">
                      Placed on {formatDate(order.created_at)}
                    </p>
                  </div>

                  <span
                    className={`order-status ${getStatusClass(order.status)}`}
                  >
                    {order.status || "Pending"}
                  </span>
                </div>

                <div className="order-items">
                  {(order.items || []).map((item) => (
                    <div className="order-item" key={item.id}>
                      <img
                        src={item.image || "https://placehold.co/100x100?text=Product"}
                        alt={item.name}
                      />

                      <div className="order-item-details">
                        <h4>{item.name}</h4>
                        <p>Quantity: {item.quantity}</p>

                        {item.size && <p>Size: {item.size}</p>}
                        {item.color && <p>Color: {item.color}</p>}
                      </div>

                      <strong>{formatPrice(item.price * item.quantity)}</strong>
                    </div>
                  ))}
                </div>

                <div className="order-card-bottom">
                  <div className="order-payment">
                    <span>PAYMENT METHOD</span>
                    <strong>{order.payment_method || "Not specified"}</strong>
                  </div>

                  <div className="order-total">
                    <span>ORDER TOTAL</span>
                    <strong>{formatPrice(order.total)}</strong>
                  </div>
                </div>

                <div className="order-delivery-address">
                  <span>DELIVERY ADDRESS</span>
                  <p>
                    {[
                      order.address,
                      order.city,
                      order.state,
                      order.pincode,
                    ]
                      .filter(Boolean)
                      .join(", ") || "Address unavailable"}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <footer className="my-orders-footer">
        <span>shop<span>ease.</span></span>
        <p>Thoughtfully selected for your everyday life.</p>
      </footer>
    </div>
  );
}

export default MyOrders;
