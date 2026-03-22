import { Link, useLocation } from "react-router-dom";
import '../Styles/ProceedOrder.css';

function ProceedOrder() {
    const location = useLocation();
    const { cartItems, totalAmount } = location.state || { cartItems: [], totalAmount: 0 };

    return (
        <div className="proceed-order-container">
            <h6 className="order-received-title">Order Received</h6>
            <h2 className="pickup-message">Come to pick up your order</h2>
            
            <div className="order-summary">
                <h3>ORDER SUMMARY</h3>
                <div className="order-items-list">
                    {cartItems && cartItems.length > 0 ? (
                        <>
                            {cartItems.map(item => (
                                <div key={item.id} className="order-item-line">
                                    <span className="item-name">{item.title}</span>
                                    <span className="item-price">
                                        Tk{item.price} × {item.quantity} = <strong>Tk{(item.price * item.quantity).toFixed(2)}</strong>
                                    </span>
                                </div>
                            ))}
                            <div className="order-item-divider"></div>
                            <div className="order-total-line">
                                <span className="total-label">Total Amount:</span>
                                <span className="total-price">Tk{totalAmount}</span>
                            </div>
                        </>
                    ) : (
                        <p className="no-items">No items in order</p>
                    )}
                </div>
            </div>

            <button className="hero-btn">
                <Link to='/'><span>Return Home</span></Link>
            </button>
        </div>
    )
}

export default ProceedOrder