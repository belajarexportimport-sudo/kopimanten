/**
 * KOPI MANTEN - UI Controller
 */

class KopiMantenApp {
    constructor() {
        this.engine = new KopiMantenEngine();
        this.cart = [];
        this.currentCat = "all";
        this.init();
    }

    init() {
        this.renderProducts();
        this.setupListeners();
    }

    setupListeners() {
        // Category Filtering (Sidebar & Tabs)
        document.querySelectorAll('[data-cat]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const cat = e.target.dataset.cat;
                this.filterCategory(cat);
                
                // Update active state
                document.querySelectorAll('[data-cat]').forEach(b => b.classList.remove('active'));
                document.querySelectorAll(`[data-cat="${cat}"]`).forEach(b => b.classList.add('active'));
            });
        });

        document.getElementById('close-cart')?.addEventListener('click', () => {
            document.getElementById('cart-drawer').classList.remove('visible');
        });
    }

    filterCategory(cat) {
        this.currentCat = cat;
        this.renderProducts();
        
        const catName = cat === "all" ? "All Menu" : KOPI_MANTEN_DB.categories.find(c => c.id == cat).name;
        document.getElementById('current-category').innerText = catName;
    }

    renderProducts() {
        const list = document.getElementById('product-list');
        if (!list) return;

        const filtered = this.currentCat === "all" 
            ? KOPI_MANTEN_DB.products 
            : KOPI_MANTEN_DB.products.filter(p => p.category_id == this.currentCat);

        list.innerHTML = filtered.map(p => `
            <div class="product-card">
                <div class="product-image" style="background-image: url('${p.image}')"></div>
                <div class="product-info">
                    <h3>${p.name}</h3>
                    <p class="product-desc">${p.description}</p>
                    
                    <div style="margin-bottom: 20px;">
                        <label style="font-size: 10px; color: var(--text-muted); display: block; margin-bottom: 5px;">SELECT SIZE</label>
                        <select id="size-${p.id}" style="width: 100%; background: #000; color: #fff; border: 1px solid rgba(255,255,255,0.1); padding: 8px; border-radius: 8px; font-size: 12px; outline: none;">
                            ${p.options.map(opt => `<option value="${opt.size}">${opt.size} - IDR ${opt.price.toLocaleString()}</option>`).join('')}
                        </select>
                    </div>

                    <div class="product-price-row">
                        <span class="price-tag" id="price-display-${p.id}">IDR ${p.options[0].price.toLocaleString()}</span>
                        <button class="buy-btn" onclick="app.addToCart('${p.id}')">ADD</button>
                    </div>
                </div>
            </div>
        `).join('');

        // Listen for size changes to update price display in card
        filtered.forEach(p => {
            const select = document.getElementById(`size-${p.id}`);
            select.addEventListener('change', (e) => {
                const opt = p.options.find(o => o.size === e.target.value);
                document.getElementById(`price-display-${p.id}`).innerText = `IDR ${opt.price.toLocaleString()}`;
            });
        });
    }

    addToCart(productId) {
        const product = KOPI_MANTEN_DB.products.find(p => p.id === productId);
        const sizeSelect = document.getElementById(`size-${productId}`);
        const selectedSize = sizeSelect.value;

        this.cart.push({
            product_id: productId,
            size: selectedSize,
            qty: 1
        });

        this.updateCartUI();
        this.showToast(`Added ${product.name} (${selectedSize})`);
    }

    updateCartUI() {
        const drawer = document.getElementById('cart-drawer');
        const content = document.getElementById('cart-content');
        const summary = document.getElementById('pricing-summary');

        if (this.cart.length === 0) {
            content.innerHTML = `<p style="text-align: center; color: var(--text-muted); padding: 20px;">Cart is empty</p>`;
            summary.innerHTML = "";
            drawer.classList.remove('visible');
            return;
        }

        content.innerHTML = this.cart.map((item, index) => {
            const p = KOPI_MANTEN_DB.products.find(prod => prod.id === item.product_id);
            const opt = p.options.find(o => o.size === item.size);
            return `
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; font-size: 13px;">
                    <div>
                        <p style="font-weight: 700;">${p.name}</p>
                        <p style="font-size: 11px; color: var(--primary);">${item.size}</p>
                    </div>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <span>IDR ${opt.price.toLocaleString()}</span>
                        <span onclick="app.removeFromCart(${index})" style="color: var(--error); cursor: pointer;">×</span>
                    </div>
                </div>
            `;
        }).join('');

        const pricing = this.engine.calculatePricing(this.cart);

        summary.innerHTML = `
            <div style="display: flex; justify-content: space-between; font-size: 12px; color: var(--text-muted); margin-bottom: 5px;">
                <span>Subtotal</span>
                <span>IDR ${pricing.subtotal.toLocaleString()}</span>
            </div>
            ${pricing.discount_applied > 0 ? `
                <div style="display: flex; justify-content: space-between; font-size: 12px; color: var(--primary); margin-bottom: 5px; font-weight: 700;">
                    <span>${pricing.promo_name}</span>
                    <span>- IDR ${pricing.discount_applied.toLocaleString()}</span>
                </div>
            ` : ''}
            <div style="display: flex; justify-content: space-between; font-size: 18px; font-weight: 800; margin-top: 10px;">
                <span>TOTAL</span>
                <span>IDR ${pricing.net_amount.toLocaleString()}</span>
            </div>
        `;

        drawer.classList.add('visible');
    }

    removeFromCart(index) {
        this.cart.splice(index, 1);
        this.updateCartUI();
    }

    showToast(msg) {
        const toast = document.createElement('div');
        toast.style = `position: fixed; top: 30px; left: 50%; transform: translateX(-50%); background: var(--primary); color: white; padding: 12px 24px; border-radius: 12px; font-size: 13px; font-weight: 700; z-index: 2000; box-shadow: 0 10px 30px rgba(0,0,0,0.5);`;
        toast.innerText = msg;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 2500);
    }
}

let app;
window.addEventListener('DOMContentLoaded', () => {
    app = new KopiMantenApp();
});
