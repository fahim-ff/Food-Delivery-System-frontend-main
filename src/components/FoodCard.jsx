import { useState } from 'react';
import '../Styles/FoodCard.css';
import { useAuth } from '../contexts/AuthContext';

const FoodCard = ({ image, title, price, description, food, addToCart, onSignInRequest }) => {
    const [addedToCart, setAddedToCart] = useState(false);  //notification
    const { isAuthenticated } = useAuth();

    const [stockOut, setStockOut] = useState(false);

    const handleAddToCart = () => {
        if (!isAuthenticated) {
            onSignInRequest(); // Request sign-in if not authenticated
            return;
        }

        const success = addToCart(food);
        if (success) {
            setAddedToCart(true);

            setTimeout(() => {
                setAddedToCart(false);
            }, 2000);
        } else {
            setStockOut(true);
            setTimeout(() => setStockOut(false), 2000);
        }
    };

    return (
        <div className="food-menu-box">
            <div className="food-menu-img">
                {image ? (
                    <img
                        src={image}
                        alt={title}
                        className="img-responsive img-curve"
                    />
                ) : (
                    <div className="error">Image not Available.</div>
                )}
            </div>

            <div className="food-menu-desc">
                <h4>{title}</h4>
                <p className="food-price">Tk{price}</p>
                <p className="food-detail">
                    {description}
                </p>
                <br />
                <button className="btn btn-primary" onClick={handleAddToCart}>
                    Add to Cart
                </button>
                {addedToCart && (
                    <div className={`cart-notification ${addedToCart ? 'show' : ''}`}>
                        Added to Cart ✓
                    </div>
                )}
                {stockOut && (
                    <div className={`cart-notification stock-out ${stockOut ? 'show' : ''}`}>
                        Stock out
                    </div>
                )}
            </div>
        </div>
    );
};

export default FoodCard;
