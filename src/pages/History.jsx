import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useLocation } from "react-router-dom";
import "../Styles/History.css";

const History = () => {
    const { isAuthenticated } = useAuth();
    const location = useLocation();
    const [orders, setOrders] = useState([]);
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState("orders");
    const [userEmail, setUserEmail] = useState(null);

    useEffect(() => {
        // Determine active tab from location
        if (location.pathname === "/history" && location.search === "?tab=complaints") {
            setActiveTab("complaints");
        } else {
            setActiveTab("orders");
        }
    }, [location]);

    useEffect(() => {
        const fetchHistoryData = async () => {
            try {
                const token = localStorage.getItem("userToken");
                if (!token) {
                    throw new Error("No authentication token found");
                }

                // First, fetch user profile to get email
                const profileResponse = await fetch(
                    "http://localhost/reactphp/profile.php",
                    {
                        method: "GET",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`,
                        },
                    },
                );

                if (!profileResponse.ok) {
                    throw new Error("Failed to fetch user profile");
                }

                const profileData = await profileResponse.json();
                if (profileData.status !== "success" || !profileData.user) {
                    throw new Error("Unable to retrieve user email");
                }

                const email = profileData.user.email;
                setUserEmail(email);

                // Fetch order history
                const orderResponse = await fetch(
                    `http://localhost/reactphp/get_order_history.php?email=${encodeURIComponent(email)}`,
                    {
                        method: "GET",
                        headers: {
                            "Content-Type": "application/json",
                        },
                    },
                );

                if (orderResponse.ok) {
                    const orderData = await orderResponse.json();
                    if (orderData.status === "success") {
                        setOrders(orderData.orders || []);
                    }
                }

                // Fetch complaint history
                const complaintResponse = await fetch(
                    `http://localhost/reactphp/get_messages.php?email=${encodeURIComponent(email)}`,
                    {
                        method: "GET",
                        headers: {
                            "Content-Type": "application/json",
                        },
                    },
                );

                if (complaintResponse.ok) {
                    const complaintData = await complaintResponse.json();
                    if (complaintData.status === "success") {
                        setComplaints(complaintData.messages || []);
                    }
                }
            } catch (err) {
                console.error("Error fetching history:", err);
                setError(
                    err.message || "An error occurred while fetching your history",
                );
            } finally {
                setLoading(false);
            }
        };

        fetchHistoryData();
    }, [isAuthenticated]);

    if (!isAuthenticated) {
        return (
            <div className="history-container">
                <div className="container">
                    <h1 className="text-center">Order History</h1>
                    <div className="error-message">
                        <p>Please sign in to view your order history</p>
                    </div>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="history-container">
                <div className="container">
                    <h1 className="text-center">Order History</h1>
                    <div className="loading">Loading your orders...</div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="history-container">
                <div className="container">
                    <h1 className="text-center">Order History</h1>
                    <div className="error-message">{error}</div>
                </div>
            </div>
        );
    }

    return (
        <div className="history-container">
            <div className="container">
                <h1 className="text-center">My History</h1>

                {/* Tab Navigation */}
                <div className="history-tabs">
                    <button
                        className={`tab-button ${activeTab === "orders" ? "active" : ""}`}
                        onClick={() => setActiveTab("orders")}
                    >
                        Order History
                    </button>
                    <button
                        className={`tab-button ${activeTab === "complaints" ? "active" : ""}`}
                        onClick={() => setActiveTab("complaints")}
                    >
                        Complaint History
                    </button>
                </div>

                {/* Order History Tab */}
                {activeTab === "orders" && (
                    <>
                        {orders.length === 0 ? (
                            <div className="empty-history">
                                <p>You haven't placed any orders yet</p>
                            </div>
                        ) : (
                            <div className="orders-list">
                                {(() => {
                                    // Group orders by their global order_no
                                    const groupedOrders = {};

                                    orders.forEach((order) => {
                                        const orderNo = order.order_no;
                                        if (!groupedOrders[orderNo]) {
                                            groupedOrders[orderNo] = {
                                                orderNo: orderNo,
                                                items: [],
                                                date: order.order_date,
                                            };
                                        }
                                        groupedOrders[orderNo].items.push(order);
                                    });

                                    // Convert to array and reverse to show newest first
                                    const orderedList = Object.values(groupedOrders).reverse();

                                    // Render grouped orders
                                    return orderedList.map((orderGroup) => {
                                        const totalAmount = orderGroup.items.reduce(
                                            (sum, item) => sum + parseFloat(item.total),
                                            0,
                                        );
                                        const status = orderGroup.items[0].status;

                                        return (
                                            <div
                                                key={orderGroup.orderNo}
                                                className="order-card"
                                            >
                                                <div className="order-header">
                                                    <h3>Order #{orderGroup.orderNo}</h3>
                                                    <span className="order-date">
                                                        {(() => {
                                                          const dateStr = orderGroup.date;
                                                          const date = new Date(dateStr);
                                                          const day = String(date.getDate()).padStart(2, '0');
                                                          const month = String(date.getMonth() + 1).padStart(2, '0');
                                                          const year = date.getFullYear();
                                                          const hours = String(date.getHours()).padStart(2, '0');
                                                          const minutes = String(date.getMinutes()).padStart(2, '0');
                                                          const seconds = String(date.getSeconds()).padStart(2, '0');
                                                          return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
                                                        })()}
                                                    </span>
                                                </div>

                                                <div className="order-items">
                                                    <h4>Items:</h4>
                                                    <ul>
                                                        {orderGroup.items.map(
                                                            (item, index) => (
                                                                <li key={index}>
                                                                    <span>{item.food}</span>
                                                                    <span>x{item.qty}</span>
                                                                    <span>
                                                                        Tk
                                                                        {parseFloat(
                                                                            item.total,
                                                                        ).toFixed(2)}
                                                                    </span>
                                                                </li>
                                                            ),
                                                        )}
                                                    </ul>
                                                </div>

                                                <div className="order-footer">
                                                    <div className="order-total">
                                                        <strong>
                                                            Total: Tk
                                                            {totalAmount.toFixed(2)}
                                                        </strong>
                                                    </div>
                                                    <span
                                                        className={`order-status ${status?.toLowerCase()}`}
                                                    >
                                                        {status || "Pending"}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    });
                                })()}
                            </div>
                        )}
                    </>
                )}

                {/* Complaint History Tab */}
                {activeTab === "complaints" && (
                    <>
                        {complaints.length === 0 ? (
                            <div className="empty-history">
                                <p>You haven't submitted any complaints yet</p>
                            </div>
                        ) : (
                            <div className="complaints-list">
                                {complaints.map((complaint) => (
                                    <div key={complaint.id} className="complaint-card">
                                        <div className="complaint-header">
                                            <h3>Complaint Received</h3>
                                            <span className="complaint-date">
                                                {(() => {
                                                  const dateStr = complaint.created_date;
                                                  const date = new Date(dateStr);
                                                  const day = String(date.getDate()).padStart(2, '0');
                                                  const month = String(date.getMonth() + 1).padStart(2, '0');
                                                  const year = date.getFullYear();
                                                  const hours = String(date.getHours()).padStart(2, '0');
                                                  const minutes = String(date.getMinutes()).padStart(2, '0');
                                                  const seconds = String(date.getSeconds()).padStart(2, '0');
                                                  return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
                                                })()}
                                            </span>
                                        </div>
                                        <div className="complaint-body">
                                            <p><strong>Your Complaint:</strong></p>
                                            <p className="complaint-message">{complaint.message}</p>
                                            <p><strong>Resolution Date:</strong> {complaint.resolution_date ? (() => {
                                                const dateStr = complaint.resolution_date;
                                                const date = new Date(dateStr);
                                                const day = String(date.getDate()).padStart(2, '0');
                                                const month = String(date.getMonth() + 1).padStart(2, '0');
                                                const year = date.getFullYear();
                                                return `${day}-${month}-${year}`;
                                              })() : 'Pending'}</p>
                                        </div>
                                        <div className="complaint-footer">
                                            <span className={`complaint-status resolved`}>
                                                {complaint.status || "Resolved"}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default History;
