// Search functionality
const searchProducts = [
    { id: 'midnight-bloom', name: 'Midnight Bloom', price: 12180.00, category: 'Men', notes: 'Rose • Oud • Sandalwood', page: 'man.html' },
    { id: 'nocturne-wood', name: 'Nocturne Wood', price: 13020.00, category: 'Men', notes: 'Amber • Cedar • Leather', page: 'man.html' },
    { id: 'citrus-court', name: 'Citrus Court', price: 11340.00, category: 'Men', notes: 'Bergamot • Vetiver • Musk', page: 'man.html' },
    { id: 'dawn-petal', name: 'Dawn Petal', price: 11928.00, category: 'Women', notes: 'Peony • Jasmine • Vanilla', page: 'woman.html' },
    { id: 'velvet-rose', name: 'Velvet Rose', price: 12432.00, category: 'Women', notes: 'Rose • Amber • Musk', page: 'woman.html' },
    { id: 'luminous', name: 'Luminous', price: 11592.00, category: 'Women', notes: 'Citrus • Honey • Sandalwood', page: 'woman.html' },
    { id: 'cedar-valley', name: 'Cedar Valley', price: 11760.00, category: 'Unisex', notes: 'Cedar • Grapefruit • Tea', page: 'unisex.html' },
    { id: 'amber-coast', name: 'Amber Coast', price: 12600.00, category: 'Unisex', notes: 'Amber • Sea Salt • Musk', page: 'unisex.html' },
    { id: 'quiet-bloom', name: 'Quiet Bloom', price: 11088.00, category: 'Unisex', notes: 'Green • Floral • Mineral', page: 'unisex.html' }
];

function initSearch() {
    const searchBtn = document.getElementById('search-btn');
    const searchPanel = document.getElementById('search-panel');
    const closeSearch = document.getElementById('close-search');
    const searchInput = document.getElementById('search-input');
    const searchResults = document.getElementById('search-results');

    if (!searchBtn || !searchPanel) return;

    // Open search panel
    searchBtn.addEventListener('click', (e) => {
        e.preventDefault();
        searchPanel.classList.remove('hidden');
        searchInput.focus();
    });

    // Close search panel
    closeSearch.addEventListener('click', () => {
        searchPanel.classList.add('hidden');
        searchInput.value = '';
        searchResults.innerHTML = '';
    });

    // Close on backdrop click
    searchPanel.addEventListener('click', (e) => {
        if (e.target === searchPanel) {
            searchPanel.classList.add('hidden');
            searchInput.value = '';
            searchResults.innerHTML = '';
        }
    });

    // Search functionality
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        
        if (query.length < 2) {
            searchResults.innerHTML = '';
            return;
        }

        const filtered = searchProducts.filter(product => 
            product.name.toLowerCase().includes(query) ||
            product.category.toLowerCase().includes(query) ||
            product.notes.toLowerCase().includes(query)
        );

        if (filtered.length === 0) {
            searchResults.innerHTML = '<div class="text-gray-400 text-center py-4">No fragrances found</div>';
            return;
        }

        searchResults.innerHTML = filtered.map(product => `
            <div class="bg-gray-700 hover:bg-gray-600 p-3 rounded-lg cursor-pointer transition-colors" onclick="goToProduct('${product.page}', '${product.id}')">
                <div class="flex justify-between items-start">
                    <div>
                        <div class="font-serif text-gray-100 font-medium">${product.name}</div>
                        <div class="text-xs text-gray-400 mt-1">${product.notes}</div>
                        <div class="text-xs text-gray-500 mt-1">${product.category}</div>
                    </div>
                    <div class="text-emerald-400 font-medium">₹${product.price.toLocaleString('en-IN')}</div>
                </div>
            </div>
        `).join('');
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !searchPanel.classList.contains('hidden')) {
            searchPanel.classList.add('hidden');
            searchInput.value = '';
            searchResults.innerHTML = '';
        }
    });
}

function goToProduct(page, productId) {
    if (page.includes('product.html')) {
        window.location.href = `product.html?id=${productId}`;
    } else {
        window.location.href = page;
    }
}

// Simple cart implementation using localStorage
const CART_KEY = 'soulScentCart';

function getCart() {
    try {
        return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch (e) {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function updateCartCount() {
    const cart = getCart();
    const count = cart.reduce((s, i) => s + (i.quantity || 0), 0);
    const el = document.getElementById('cart-count');
    if (el) el.textContent = count;
}

function addToCart(item) {
    const cart = getCart();
    const idx = cart.findIndex(i => i.id === item.id);
    if (idx > -1) {
        cart[idx].quantity = (cart[idx].quantity || 1) + (item.quantity || 1);
    } else {
        cart.push(Object.assign({ quantity: 1 }, item));
    }
    saveCart(cart);
    updateCartCount();

    // Smooth scroll for same-page anchors and click feedback for nav links
    document.querySelectorAll('nav a').forEach(link => {
        // add feedback class so all nav links get the small scale animation
        link.classList.add('click-feedback');
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href') || '';
            // If it's a same-page anchor like "#collection", perform smooth scroll
            if (href.startsWith('#')) {
                e.preventDefault();
                const id = href.slice(1);
                const target = document.getElementById(id);
                if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            // brief click animation
            this.classList.add('click-feedback--active');
            setTimeout(() => this.classList.remove('click-feedback--active'), 180);
        });
    });
}

// Helper: find an image element related to a clicked button
function findRelatedImage(button) {
    // look for common containers first
    let container = button.closest('.product-image-hover') || button.closest('.bg-brand-card') || button.closest('a') || button.closest('div');
    if (container) {
        const img = container.querySelector('img');
        if (img) return img;
    }
    // fallback: nearest image in document
    return document.querySelector('.product-thumb') || document.querySelector('img');
}

// Animate a cloned image flying to the cart link
function animateImageToCart(imgEl, done) {
    if (!imgEl) {
        if (done) done();
        return;
    }
    const cartLink = document.querySelector('a[href$="cart.html"]') || document.querySelector('a[href*="cart"]');
    const imgRect = imgEl.getBoundingClientRect();
    const clone = imgEl.cloneNode(true);
    
    // Enhanced styling for the flying image
    clone.style.position = 'fixed';
    clone.style.left = imgRect.left + 'px';
    clone.style.top = imgRect.top + 'px';
    clone.style.width = imgRect.width + 'px';
    clone.style.height = imgRect.height + 'px';
    clone.style.transition = 'all 1.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    clone.style.zIndex = 9999;
    clone.style.pointerEvents = 'none';
    clone.style.borderRadius = '12px';
    clone.style.boxShadow = '0 20px 40px rgba(197, 160, 89, 0.4)';
    clone.style.border = '3px solid #C5A059';
    document.body.appendChild(clone);

    const targetRect = cartLink ? cartLink.getBoundingClientRect() : { left: window.innerWidth - 40, top: 20, width: 24, height: 24 };
    const imgCenterX = imgRect.left + imgRect.width / 2;
    const imgCenterY = imgRect.top + imgRect.height / 2;
    const targetCenterX = targetRect.left + targetRect.width / 2;
    const targetCenterY = targetRect.top + targetRect.height / 2;
    const translateX = targetCenterX - imgCenterX;
    const translateY = targetCenterY - imgCenterY;

    // Add pulsing effect to cart link
    if (cartLink) {
        cartLink.style.transition = 'transform 0.3s ease';
        cartLink.style.transform = 'scale(1.2)';
        setTimeout(() => {
            cartLink.style.transform = 'scale(1)';
        }, 300);
    }

    // start animation on next frame
    requestAnimationFrame(() => {
        clone.style.transform = `translate(${translateX}px, ${translateY}px) scale(0.15) rotate(360deg)`;
        clone.style.opacity = '0';
        clone.style.filter = 'blur(2px)';
    });

    setTimeout(() => {
        clone.remove();
        if (done) done();
    }, 1200);
}

function formatPrice(p) {
    return '₹' + Number(p).toLocaleString('en-IN');
}

function renderCartPage() {
    const container = document.getElementById('cart-container');
    const emptyState = document.getElementById('cart-empty');
    if (!container) return;
    const cart = getCart();
    container.innerHTML = '';
    if (!cart.length) {
        if (emptyState) emptyState.style.display = 'block';
        return;
    }
    if (emptyState) emptyState.style.display = 'none';

    cart.forEach(item => {
        const row = document.createElement('div');
        row.className = 'cart-item bg-gradient-to-r from-gray-900 to-gray-800 p-4 md:p-6 rounded-xl mb-4 md:mb-6 border border-gray-700 shadow-lg hover:shadow-xl transition-all duration-300';
        row.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="rounded-lg shadow-md w-full max-w-[200px] md:max-w-none md:w-[120px] h-[200px] md:h-[120px] object-cover mx-auto md:mx-0">
            <div class="flex-1 text-center md:text-left">
                <div class="font-serif text-lg md:text-xl text-gray-100 mb-2">${item.name}</div>
                <div class="text-sm text-gray-400 mb-3">${item.variant || 'Premium Collection'}</div>
                <div class="text-lg font-medium text-emerald-400">${formatPrice(item.price)}</div>
            </div>
            <div class="w-full md:w-auto text-center md:text-right">
                <div class="mb-4 flex flex-col md:flex-row items-center justify-center md:justify-end gap-3">
                    <span class="text-gray-300 text-sm">Qty:</span>
                    <div class="flex items-center bg-gray-700 rounded-lg border border-gray-600">
                        <button data-id="${item.id}" class="decrease-qty px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-600 rounded-l-lg transition-colors font-bold min-h-[44px]">−</button>
                        <span class="px-4 py-2 bg-gray-600 text-gray-100 font-bold min-w-[3rem] text-center border-x border-gray-500 min-h-[44px] flex items-center justify-center">${item.quantity}</span>
                        <button data-id="${item.id}" class="increase-qty px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-600 rounded-r-lg transition-colors font-bold min-h-[44px]">+</button>
                    </div>
                </div>
                <button data-id="${item.id}" class="remove-from-cart px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors duration-200 font-medium w-full md:w-auto min-h-[44px]">Remove</button>
            </div>
        `;
        container.appendChild(row);
    });

    // summary
    const total = cart.reduce((s, i) => s + (i.price * (i.quantity || 1)), 0);
    const summary = document.createElement('div');
    summary.className = 'cart-summary bg-gradient-to-br from-gray-900 to-black p-6 md:p-8 rounded-xl border border-gray-700 shadow-xl';
    summary.innerHTML = `
        <div class="text-center mb-6">
            <div class="text-xl md:text-2xl font-serif text-gray-100 mb-2">Order Summary</div>
            <div class="h-px bg-gradient-to-r from-transparent via-gray-600 to-transparent mb-4"></div>
            <div class="text-2xl md:text-3xl font-bold text-emerald-400">Total: ${formatPrice(total)}</div>
        </div>
        <div class="text-center">
            <a href="#" class="inline-block bg-gray-700 hover:bg-gray-600 text-gray-100 px-6 md:px-8 py-3 md:py-4 rounded-lg uppercase tracking-widest font-bold transition-all duration-300 transform hover:scale-105 shadow-lg border border-gray-600 w-full md:w-auto min-h-[44px] text-sm md:text-base">Proceed to Checkout</a>
        </div>
    `;
    container.appendChild(summary);

    // attach quantity handlers
    document.querySelectorAll('.increase-qty').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = btn.getAttribute('data-id');
            let cart = getCart();
            const item = cart.find(i => i.id === id);
            if (item) {
                item.quantity = (item.quantity || 1) + 1;
                saveCart(cart);
                renderCartPage();
                updateCartCount();
            }
        });
    });

    document.querySelectorAll('.decrease-qty').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = btn.getAttribute('data-id');
            let cart = getCart();
            const item = cart.find(i => i.id === id);
            if (item && item.quantity > 1) {
                item.quantity -= 1;
                saveCart(cart);
                renderCartPage();
                updateCartCount();
            }
        });
    });

    // attach remove handlers
    document.querySelectorAll('.remove-from-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = btn.getAttribute('data-id');
            let cart = getCart();
            cart = cart.filter(i => i.id !== id);
            saveCart(cart);
            renderCartPage();
            updateCartCount();
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    // Initialize AOS
    if (typeof AOS !== 'undefined' && AOS && typeof AOS.init === 'function') {
        AOS.init({
            offset: 120,
            duration: 1000,
            easing: 'ease-in-out',
            once: true,
            mirror: false,
        });
    }

    // Initialize search
    initSearch();

    // wire up add-to-cart buttons
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Button animation feedback
            btn.style.transform = 'scale(0.95)';
            btn.style.transition = 'all 0.15s ease';
            
            setTimeout(() => {
                btn.style.transform = 'scale(1)';
            }, 150);

            const id = btn.getAttribute('data-id');
            const name = btn.getAttribute('data-name') || '';
            const price = parseFloat(btn.getAttribute('data-price') || 0);
            const image = btn.getAttribute('data-image') || '';
            const item = { id, name, price, image };
            
            addToCart(item);
            
            // Enhanced button feedback with success state
            const prev = btn.textContent;
            const prevBg = btn.style.background;
            
            btn.textContent = '✓ Added!';
            btn.style.background = 'linear-gradient(135deg, #10B981, #059669)';
            btn.style.color = 'white';
            btn.style.transform = 'scale(1.05)';
            
            // animate image to cart
            const relatedImg = findRelatedImage(btn);
            animateImageToCart(relatedImg);
            
            setTimeout(() => {
                btn.textContent = prev;
                btn.style.background = prevBg;
                btn.style.color = '';
                btn.style.transform = 'scale(1)';
            }, 2000);
        });
    });

    updateCartCount();

    if (document.getElementById('cart-container')) {
        renderCartPage();
    }

    // product page: populate if present
    const productRoot = document.getElementById('product-root');
    if (productRoot) {
        const params = new URLSearchParams(location.search);
        const id = params.get('id');
        const products = {
            'midnight-bloom': { name: 'Midnight Bloom', price: 12180.00, image: './assets/unisex.jpg', desc: 'Rose • Oud • Sandalwood' },
            'dawn-petal': { name: 'Dawn Petal', price: 11928.00, image: './assets/unisex.jpg', desc: 'Peony • Jasmine • Vanilla' },
            'cedar-valley': { name: 'Cedar Valley', price: 11760.00, image: './assets/unisex.jpg', desc: 'Cedar • Grapefruit • Tea' }
        };
        const p = products[id] || Object.values(products)[0];
        productRoot.innerHTML = `
            <div class="grid md:grid-cols-2 gap-8 items-start">
                <img src="${p.image}" class="w-full rounded" alt="${p.name}">
                <div>
                    <h1 class="font-serif text-4xl mb-2">${p.name}</h1>
                    <div class="muted mb-4">${p.desc}</div>
                    <div class="text-2xl mb-6">${formatPrice(p.price)}</div>
                    <button class="add-to-cart button-primary" data-id="${id}" data-name="${p.name}" data-price="${p.price}" data-image="${p.image}">Add to Bag</button>
                </div>
            </div>
        `;
        // re-run binding for the product add button (product page)
        document.querySelectorAll('.add-to-cart').forEach(btn => {
            btn.addEventListener('click', () => {
                // Button animation feedback
                btn.style.transform = 'scale(0.95)';
                btn.style.transition = 'all 0.15s ease';
                
                setTimeout(() => {
                    btn.style.transform = 'scale(1)';
                }, 150);

                const id = btn.getAttribute('data-id');
                const item = {
                    id,
                    name: btn.getAttribute('data-name'),
                    price: parseFloat(btn.getAttribute('data-price')),
                    image: btn.getAttribute('data-image')
                };
                
                addToCart(item);
                
                // Enhanced button feedback
                const prev = btn.textContent;
                const prevBg = btn.style.background;
                
                btn.textContent = '✓ Added!';
                btn.style.background = 'linear-gradient(135deg, #10B981, #059669)';
                btn.style.color = 'white';
                btn.style.transform = 'scale(1.05)';
                
                const relatedImg = findRelatedImage(btn);
                animateImageToCart(relatedImg);
                
                setTimeout(() => {
                    btn.textContent = prev;
                    btn.style.background = prevBg;
                    btn.style.color = '';
                    btn.style.transform = 'scale(1)';
                }, 2000);
            });
        });
    }
});
