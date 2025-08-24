
class ShoppingCart {
    constructor() {
        this.items = [];
        this.shippingCost = 50;
        this.init();
    }

    init() {
        this.loadCart();
        this.bindEvents();
        this.updateCartDisplay();
    }

    bindEvents() {
        document.getElementById('cartIcon').addEventListener('click', () => {
            this.toggleCart();
        });
        document.getElementById('closeCart').addEventListener('click', () => {
            this.toggleCart();
        });
        document.getElementById('cartOverlay').addEventListener('click', () => {
            this.toggleCart();
        });
        document.getElementById('clearCart').addEventListener('click', () => {
            this.clearCart();
        });

        document.getElementById('continueShopping').addEventListener('click', () => {
            this.toggleCart();
        });

        
        document.getElementById('checkoutBtn').addEventListener('click', () => {
            this.checkout();
        });

        
        document.querySelectorAll('.add-to-cart-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const name = e.target.dataset.name;
                const price = parseFloat(e.target.dataset.price);
                const packaging = e.target.dataset.packaging;
                this.addItem(name, price, packaging);
            });
        });
    }

    toggleCart() {
        const cartPanel = document.getElementById('cartPanel');
        const overlay = document.getElementById('cartOverlay');
        
        cartPanel.classList.toggle('active');
        overlay.classList.toggle('active');
        
        
        document.body.style.overflow = cartPanel.classList.contains('active') ? 'hidden' : 'auto';
    }

    addItem(name, price, packaging) {
        const existingItem = this.items.find(item => 
            item.name === name && item.packaging === packaging
        );

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.items.push({
                id: Date.now() + Math.random(),
                name: name,
                price: price,
                packaging: packaging,
                quantity: 1
            });
        }

        this.saveCart();
        this.updateCartDisplay();
        this.showAddToCartAnimation();
    }

    removeItem(itemId) {
        this.items = this.items.filter(item => item.id !== itemId);
        this.saveCart();
        this.updateCartDisplay();
    }

    updateQuantity(itemId, newQuantity) {
        if (newQuantity <= 0) {
            this.removeItem(itemId);
            return;
        }

        const item = this.items.find(item => item.id === itemId);
        if (item) {
            item.quantity = newQuantity;
            this.saveCart();
            this.updateCartDisplay();
        }
    }

    clearCart() {
        this.items = [];
        this.saveCart();
        this.updateCartDisplay();
    }

    getSubtotal() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    getTotal() {
        return this.getSubtotal() + this.shippingCost;
    }

    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.items));
    }

    loadCart() {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
            this.items = JSON.parse(savedCart);
        }
    }

    updateCartDisplay() {
        const cartCount = document.getElementById('cartCount');
        const cartItems = document.getElementById('cartItems');
        const emptyCart = document.getElementById('emptyCart');
        const cartSummary = document.querySelector('.cart-summary');

        
        const totalItems = this.items.reduce((total, item) => total + item.quantity, 0);
        cartCount.textContent = totalItems;

       
        if (this.items.length === 0) {
            emptyCart.classList.add('active');
            cartSummary.style.display = 'none';
            cartItems.innerHTML = '';
        } else {
            emptyCart.classList.remove('active');
            cartSummary.style.display = 'block';
            this.renderCartItems();
        }

        
        this.updateTotals();
    }

    renderCartItems() {
        const cartItems = document.getElementById('cartItems');
        cartItems.innerHTML = '';

        this.items.forEach(item => {
            const itemElement = document.createElement('div');
            itemElement.className = 'cart-item';
            itemElement.innerHTML = `
                <div class="cart-item-header">
                    <div class="cart-item-name">${item.name}</div>
                    <button class="remove-item" onclick="cart.removeItem(${item.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
                <div class="cart-item-packaging">${item.packaging}</div>
                <div class="cart-item-price">₹${item.price.toFixed(2)}</div>
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="cart.updateQuantity(${item.id}, ${item.quantity - 1})" ${item.quantity <= 1 ? 'disabled' : ''}>
                        <i class="fas fa-minus"></i>
                    </button>
                    <div class="quantity-display">${item.quantity}</div>
                    <button class="quantity-btn" onclick="cart.updateQuantity(${item.id}, ${item.quantity + 1})">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
                <div class="cart-item-total">Total: ₹${(item.price * item.quantity).toFixed(2)}</div>
            `;
            cartItems.appendChild(itemElement);
        });
    }

    updateTotals() {
        const subtotal = document.getElementById('subtotal');
        const total = document.getElementById('total');

        const subtotalValue = this.getSubtotal();
        const totalValue = this.getTotal();

        subtotal.textContent = `₹${subtotalValue.toFixed(2)}`;
        total.textContent = `₹${totalValue.toFixed(2)}`;
    }

    showAddToCartAnimation() {
        const cartCount = document.getElementById('cartCount');
        cartCount.style.animation = 'none';
        cartCount.offsetHeight; 
        cartCount.style.animation = 'bounce 0.6s ease';
    }

    checkout() {
        if (this.items.length === 0) {
            alert('Your cart is empty!');
            return;
        }

        const total = this.getTotal();
        const itemCount = this.items.reduce((total, item) => total + item.quantity, 0);
        
        const message = `Proceeding to checkout with ${itemCount} item(s) for a total of ₹${total.toFixed(2)}`;
        alert(message);
        
        
        this.toggleCart();
    }
}


document.addEventListener('DOMContentLoaded', () => {
    window.cart = new ShoppingCart();
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});


const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);


document.querySelectorAll('.product-card, .collection-card, .arrival-card, .feature-card, .brand-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});


document.querySelectorAll('.nav-link, .add-to-cart-btn, .view-all-btn, .shop-all-btn, .explore-btn').forEach(element => {
    element.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-2px)';
    });
    
    element.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0)';
    });
});


document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const cartPanel = document.getElementById('cartPanel');
        if (cartPanel.classList.contains('active')) {
            window.cart.toggleCart();
        }
    }
});


document.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', function() {
        if (!this.classList.contains('quantity-btn') && !this.classList.contains('remove-item')) {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);
        }
    });
});
