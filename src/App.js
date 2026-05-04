import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [products, setProducts] = useState([]);
  const [filter, setFilter] = useState('all');
  
  // --- NEW BRAIN PIECES ---
  const [searchTerm, setSearchTerm] = useState(''); // Remembers what you typed in Search
  const [cart, setCart] = useState([]); // Remembers what toys are in your basket
  // ------------------------
  //login info
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  //selected items
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState('M');
  const [currentSlide, setCurrentSlide] = useState(0);

// This magic timer flips the slide every 4 seconds
useEffect(() => {
  const timer = setInterval(() => {
    setCurrentSlide((prev) => (prev === banners.length - 1 ? 0 : prev + 1));
  }, 4000);
  return () => clearInterval(timer); // Clean up the timer
}, []);
  const banners = [
  {
    image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1200',
    title: 'END OF SEASON SALE',
    subtitle: 'Flat 50% OFF on all Winter Wear',
    color: '#b21f1f'
  },
  {
    image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=1200',
    title: 'SUMMER ARRIVALS',
    subtitle: 'Fresh Linens for the Indian Heat',
    color: '#1a2a6c'
  },
  {
    image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200',
    title: 'FESTIVE VIBES',
    subtitle: 'Traditional Wear starting from ₹999',
    color: '#fdbb2d'
  }
];
  useEffect(() => {
    // Make sure this is 5000, not 3000!
    axios.get('http://localhost:5000/products')
      .then(res => {
        console.log("I found the clothes!", res.data);
        setProducts(res.data);
      })
      .catch(err => {
        console.error("The Waiter tripped!", err);
      });
  }, []);
  const handleSignUp = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/register', { name, email, password });
      setIsLoggedIn(true);
    } catch (err) { alert("Error joining."); }
  };

  // --- NEW FUNCTION: Add to Cart ---
  const addToCart = (product) => {
    setCart([...cart, product]); // Keeps the old items and adds the new one
    alert(`${product.name} added to your basket!`);
  };

  if (!isLoggedIn) {
    return (
      <div className="main-container">
        <form className="shop-form" onSubmit={handleSignUp}>
          <h1>STYLE IT</h1>
          <input type="text" placeholder="Name" onChange={(e) => setName(e.target.value)} />
          <input type="email" placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} />
          <button type="submit">Enter Shop</button>
        </form>
      </div>
    );
  }

  // --- FILTER & SEARCH LOGIC ---
  const filteredProducts = products.filter(item => {
    // 1. If 'all' is selected, show everything
    if (filter === 'all') return item.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    // 2. Check if the category (male/female) matches OR if the collection (summer/sale) matches
    const matchesFilter = 
      (item.category && item.category.toLowerCase() === filter.toLowerCase()) || 
      (item.collection && item.collection.toLowerCase() === filter.toLowerCase());

    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });
  const removeFromCart = (indexToRemove) => {
    // We filter out the item that matches the index we clicked
    const newCart = cart.filter((_, index) => index !== indexToRemove);
    setCart(newCart);
  };

  return (
    <div className="shop-container">
      <nav className="navbar">
        <h1>STYLE IT</h1>
        
        {/* NEW SEARCH BAR */}
        <input 
          type="text" 
          className="search-input" 
          placeholder="Search for clothes..." 
          onChange={(e) => setSearchTerm(e.target.value)}/>
        <div className="filters">
          <button onClick={() => setFilter('all')}>All</button>
          <button onClick={() => setFilter('male')}>Men</button>
          <button onClick={() => setFilter('female')}>Women</button>
          <button onClick={() => setFilter('child')}>Kids</button>
          <button className="summer-btn" onClick={() => setFilter('summer')}>☀️ Summer '26</button>
           <button className="sale-btn" onClick={() => setFilter('sale')}>🔥 HOT SALE</button>
        </div>

        {/* NEW CART ICON */}
        <div className="cart-icon">
          🛒 <span>{cart.length}</span>
        </div>
      </nav>
      {/* THE POP-UP DETAIL WINDOW */}
    {selectedProduct && (
      <div className="modal-overlay" onClick={()=>setSelectedProduct(null)}>
        <div className="product-modal" onClick={(e)=>e.stopPropagation()}>
          <button className="close-btn" onClick={() => setSelectedProduct(null)}>X</button>
          <img src={selectedProduct.image_url} alt={selectedProduct.name} />
          <h2>{selectedProduct.name}</h2>
          <p className="quality-tag">✨ Premium Quality Guaranteed</p>
          <p style={{ color: '#666', margin: '15px 0' }}>{selectedProduct.description}</p>
          
          <div className="size-picker">
            <h4>Select Size:</h4>
            {['XS', 'S', 'M', 'L', 'XL'].map(size => (
              <button 
                key={size} 
                className={selectedSize === size ? 'active' : ''} 
                onClick={() => setSelectedSize(size)}
                style={{padding:'10px',minWidth:'45px'}}
              >
                {size}
              </button>
            ))}
          </div>

          <button className="add-btn-large" onClick={() => {
            addToCart({...selectedProduct, size: selectedSize});
            setSelectedProduct(null);
          }}>
            Add to Bag - ${selectedProduct.price}
          </button>
        </div>
      </div>
    )}
        {/* Change your Product Card onClick so it opens the modal */}
     <div className="product-grid">
      {filteredProducts.map(item => (
        <div key={item.id} className="card" onClick={() => setSelectedProduct(item)}>
          <img src={item.image_url} alt={item.name} />
          <h3>{item.name}</h3>
          <p className="price">${item.price}</p>
        </div>
        ))}
      </div>
      {/* THE CHECKOUT DRAWER */}
      <div className="checkout-drawer">
        <h2>Your Basket 🛒</h2>
        {cart.length === 0 ? <p>Your basket is empty!</p> : (
          <div>
            {cart.map((item, index) => (
              <div key={index} className="cart-item">
                <span>{item.name}</span>
                <span>${item.price}</span>
                {/*NEW REMOVE BUTTON*/}
                <button onClick={()=>removeFromCart(index)} style={{color:'red',border:'none',background:'none',cursor:'pointer'}}>X</button>
              </div>
            ))}
            <div className="total-section">
              <hr />
              <h3>Total: ${cart.reduce((sum, item) => sum + Number(item.price), 0).toFixed(2)}</h3>
              <button className="buy-btn" onClick={() => alert("Yay! You bought it!")}>
                Checkout Now
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;