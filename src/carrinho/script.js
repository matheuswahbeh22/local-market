
function getCart() {
    const cart = localStorage.getItem('cart');
    return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function formatPrice(price) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(price);
}

function renderCart() {
    const cart = getCart();
    console.log('Renderizando carrinho. Dados:', cart);
    
    const cartItemsList = document.getElementById('cart-items');
    const emptyMessage = document.getElementById('cart-empty');
    const cartContent = document.getElementById('cart-content');

    if (cart.length === 0) {
        emptyMessage.style.display = 'block';
        cartContent.style.display = 'none';
        console.log('Carrinho vazio');
        return;
    }

    emptyMessage.style.display = 'none';
    cartContent.style.display = 'block';
    cartItemsList.innerHTML = '';

    cart.forEach((item, index) => {
        const subtotal = item.price * item.quantity;
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="product-name">${item.name}</td>
            <td class="price">${formatPrice(item.price)}</td>
            <td>
                <div class="quantity-controls">
                    <button class="qty-btn" data-index="${index}" data-action="decrease">−</button>
                    <input type="number" class="qty-input" value="${item.quantity}" data-index="${index}" min="1">
                    <button class="qty-btn" data-index="${index}" data-action="increase">+</button>
                </div>
            </td>
            <td class="price">${formatPrice(subtotal)}</td>
            <td>
                <button class="remove-btn" data-index="${index}">Remover</button>
            </td>
        `;
        cartItemsList.appendChild(row);
    });

    document.querySelectorAll('.qty-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.target.dataset.index);
            const action = e.target.dataset.action;
            updateQuantity(index, action);
        });
    });

    document.querySelectorAll('.qty-input').forEach(input => {
        input.addEventListener('change', (e) => {
            const index = parseInt(e.target.dataset.index);
            const quantity = parseInt(e.target.value);
            if (quantity > 0) {
                const updatedCart = getCart();
                updatedCart[index].quantity = quantity;
                saveCart(updatedCart);
                renderCart();
            }
        });
    });

    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.target.dataset.index);
            removeFromCart(index);
        });
    });

    updateTotals();
}

function updateQuantity(index, action) {
    const cart = getCart();
    if (action === 'increase') {
        cart[index].quantity++;
    } else if (action === 'decrease' && cart[index].quantity > 1) {
        cart[index].quantity--;
    }
    saveCart(cart);
    renderCart();
}

function removeFromCart(index) {
    const cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
    renderCart();
}

function updateTotals() {
    const cart = getCart();
    
    let subtotal = 0;
    cart.forEach(item => {
        subtotal += item.price * item.quantity;
    });

    const shipping = subtotal > 100 ? 0 : 10;
    const total = subtotal + shipping;

    document.getElementById('subtotal').textContent = formatPrice(subtotal);
    document.getElementById('shipping').textContent = formatPrice(shipping);
    document.getElementById('total').textContent = formatPrice(total);
}

function addToCart(id, name, price) {
    const cart = getCart();
    console.log('Adicionando produto:', { id, name, price });
    console.log('Carrinho atual:', cart);
    
    const existingItem = cart.find(item => item.id == id);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: id,
            name: name,
            price: parseFloat(price),
            quantity: 1
        });
    }

    saveCart(cart);
    console.log('Carrinho após adicionar:', cart);
    
    showNotification(`${name} adicionado ao carrinho!`);
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background-color: #2d5016;
        color: white;
        padding: 15px 20px;
        border-radius: 5px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        font-size: 14px;
        animation: slideIn 0.3s ease-in-out;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in-out';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

function proceedToPayment() {
    const cart = getCart();
    if (cart.length === 0) {
        alert('Seu carrinho está vazio');
        return;
    }
    
    let subtotal = 0;
    cart.forEach(item => {
        subtotal += item.price * item.quantity;
    });
    
    const shipping = subtotal > 100 ? 0 : 10;
    const total = subtotal + shipping;
    
    localStorage.setItem('paymentData', JSON.stringify({
        items: cart,
        subtotal: subtotal,
        shipping: shipping,
        total: total
    }));
    
    window.location.href = '../pagamento/';
}

const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

document.addEventListener('DOMContentLoaded', () => {
    console.log('Página do carrinho carregada');
    
    if (document.getElementById('cart-items')) {
        console.log('Elemento #cart-items encontrado, renderizando carrinho');
        renderCart();
    } else {
        console.log('ERRO: Elemento #cart-items não encontrado!');
    }

    const paymentBtn = document.querySelector('.btn-primary');
    if (paymentBtn) {
        paymentBtn.addEventListener('click', (e) => {
            e.preventDefault();
            proceedToPayment();
        });
    }
});