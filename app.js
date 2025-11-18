document.addEventListener('DOMContentLoaded', () => {
    const screens = {
        home: document.getElementById('home-screen'),
        productListing: document.getElementById('product-listing-screen'),
        shoppingCart: document.getElementById('shopping-cart-screen'),
    };

    const shoppingCart = [];

    function showScreen(screenName) {
        for (const screen in screens) {
            screens[screen].classList.add('hidden');
        }
        screens[screenName].classList.remove('hidden');
    }

    // --- Navigation ---
    function setupNavigation() {
        // Navigate to Home
        document.querySelector('#home-screen h1').addEventListener('click', () => showScreen('home'));
        document.querySelector('#home-screen a[href="#"]').addEventListener('click', (e) => {
            e.preventDefault();
            showScreen('home');
        });

        // Navigate to Product Listing
        const espressoLink = document.querySelector('[data-testid="espresso-machines-link"]');
        if (espressoLink) {
            espressoLink.addEventListener('click', (e) => {
                e.preventDefault();
                showScreen('productListing');
            });
        }

        // Navigate to Shopping Cart
        document.querySelectorAll('.material-symbols-outlined').forEach(icon => {
            if (icon.textContent.trim() === 'shopping_cart') {
                icon.closest('button, a').addEventListener('click', (e) => {
                    e.preventDefault();
                    showScreen('shoppingCart');
                });
            }
        });

        // Shopping Cart Back Button
        const backButton = document.querySelector('#shopping-cart-screen button span.material-symbols-outlined');
        if (backButton && backButton.textContent.trim() === 'arrow_back') {
            backButton.closest('button').addEventListener('click', () => showScreen('productListing'));
        }
    }

    // --- Cart Actions (Quantity Change & Removal) ---
    function setupCartActions() {
        const cartContainer = document.querySelector('#shopping-cart-screen main');
        cartContainer.addEventListener('click', (e) => {
            const button = e.target.closest('button');
            if (!button) return;

            const productElement = button.closest('.flex.gap-4');
            if(!productElement) return;

            const productName = productElement.querySelector('[data-product-name]').textContent;
            const product = shoppingCart.find(item => item.name === productName);
            if (!product) return;

            if (button.textContent.trim() === '+') {
                product.quantity++;
            } else if (button.textContent.trim() === '-') {
                product.quantity--;
                if (product.quantity <= 0) {
                    const productIndex = shoppingCart.indexOf(product);
                    shoppingCart.splice(productIndex, 1);
                }
            } else if (button.classList.contains('remove-item')) {
                const productIndex = shoppingCart.indexOf(product);
                shoppingCart.splice(productIndex, 1);
            }

            renderShoppingCart();
        });
    }

    // --- Add to Cart ---
    function setupAddToCart() {
        document.body.addEventListener('click', function(e) {
            const button = e.target.closest('button');
            if (!button) return;

            const isAddToCart = button.textContent.trim().includes('Add to Cart') || button.querySelector('.material-symbols-outlined')?.textContent.trim().includes('add_shopping_cart');

            if (isAddToCart) {
                const productCard = button.closest('[data-testid="product-card"]');
                const productName = productCard.querySelector('[data-product-name]').textContent;
                const productPrice = productCard.querySelector('[data-product-price]').textContent;
                const productImageSrc = productCard.querySelector('[data-image-src]').getAttribute('data-image-src');
                const productImage = `url('${productImageSrc}')`;
                const productColor = "Not specified";

                const product = { name: productName, price: productPrice, image: productImage, color: productColor, quantity: 1 };

                const existingProduct = shoppingCart.find(item => item.name === product.name);
                if (existingProduct) existingProduct.quantity++;
                else shoppingCart.push(product);

                renderShoppingCart();
                showScreen('shoppingCart');
            }
        });
    }

    // --- Render Cart ---
    function renderShoppingCart() {
        const cartContainer = document.querySelector('#shopping-cart-screen main .space-y-4');
        const footer = document.querySelector('#shopping-cart-screen footer');
        cartContainer.innerHTML = '';

        if (shoppingCart.length === 0) {
            cartContainer.innerHTML = '<p class="text-center text-gray-500">Your cart is empty.</p>';
            footer.classList.add('hidden');
            return;
        }

        footer.classList.remove('hidden');
        let subtotal = 0;

        shoppingCart.forEach(product => {
            const price = parseFloat(product.price.replace(/[^0-9.-]+/g,""));
            subtotal += price * product.quantity;

            const productElement = document.createElement('div');
            productElement.className = 'flex gap-4 bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm';
            productElement.innerHTML = `
                <div class="bg-center bg-no-repeat bg-cover rounded-lg h-24 w-24 shrink-0" style="background-image: ${product.image};"></div>
                <div class="flex flex-1 flex-col gap-2">
                    <div>
                        <p class="text-slate-900 dark:text-white text-base font-medium leading-normal" data-product-name="${product.name}">${product.name}</p>
                        <p class="text-slate-500 dark:text-slate-400 text-sm font-normal leading-normal">Color: ${product.color}</p>
                    </div>
                    <div class="flex items-center justify-between mt-auto">
                        <p class="text-slate-900 dark:text-white text-base font-bold leading-normal">${product.price}</p>
                        <div class="flex items-center gap-2 text-slate-900 dark:text-white">
                            <button class="text-base font-medium leading-normal flex h-7 w-7 items-center justify-center rounded-full bg-background-light dark:bg-background-dark cursor-pointer">-</button>
                            <span class="text-base font-medium leading-normal w-4 text-center">${product.quantity}</span>
                            <button class="text-base font-medium leading-normal flex h-7 w-7 items-center justify-center rounded-full bg-background-light dark:bg-background-dark cursor-pointer">+</button>
                        </div>
                    </div>
                </div>
                <button class="remove-item text-red-500 hover:text-red-700">&times;</button>
            `;
            cartContainer.appendChild(productElement);
        });

        const shipping = 25.00;
        const total = subtotal + shipping;

        const summaryPoints = footer.querySelectorAll('p.text-right');
        if(summaryPoints.length === 3) {
            summaryPoints[0].textContent = `$${subtotal.toFixed(2)}`;
            summaryPoints[1].textContent = `$${shipping.toFixed(2)}`;
            summaryPoints[2].textContent = `$${total.toFixed(2)}`;
        }
    }

    // --- Init ---
    setupNavigation();
    setupAddToCart();
    setupCartActions();
    showScreen('home');
});
