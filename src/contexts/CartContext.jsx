import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState(() => {
        const storedCartItems = localStorage.getItem('cartItems');
        return storedCartItems ? JSON.parse(storedCartItems) : [];
    });

    useEffect(() => {
        console.log('cartItems updated:', cartItems);
        localStorage.setItem('cartItems', JSON.stringify(cartItems));
    }, [cartItems]);

    // Returns true if added, false if out of stock
    const addToCart = item => {
        const stock = typeof item.quantity !== 'undefined' ? parseInt(item.quantity) : null;
        let added = false;

        setCartItems(prevItems => {
            const existingItem = prevItems.find(i => i.id === item.id);
            if (existingItem) {
                const newQty = existingItem.quantity + 1;
                if (stock !== null && newQty > stock) {
                    added = false;
                    return prevItems;
                }
                added = true;
                return prevItems.map(i =>
                    i.id === item.id
                        ? { ...i, quantity: i.quantity + 1 }
                        : i
                );
            }

            if (stock !== null && stock < 1) {
                added = false;
                return prevItems;
            }

            added = true;
            return [...prevItems, { ...item, quantity: 1 }];
        });

        return added;
    };

    const removeFromCart = id => {
        setCartItems(prevItems => prevItems.filter(item => item.id !== id));
    };

    const updateQuantity = (id, quantity) => {
        setCartItems(prevItems =>
            prevItems.map(item =>
                item.id === id
                    ? { ...item, quantity: parseInt(quantity) }
                    : item
            )
        );
    };

    const clearCart = () => {
        setCartItems([]);
        localStorage.removeItem('cartItems');
    };

    return (
        <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQuantity, clearCart }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
