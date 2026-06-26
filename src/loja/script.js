let produtos;
let currentPage = 1;
const itemsPerPage = 20;

window.onload = function () {
    var storageUser = localStorage.getItem('usuario');

    if (storageUser) {
        var user = JSON.parse(storageUser);

        var dataEntrada = new Date(user.dataEntrada);

        var dataFormatada = dataEntrada.toLocaleString("pt-BR", {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: 'numeric',
            minute: 'numeric',
        });

        const userElement = document.getElementById('user');
        const perfilElement = document.getElementById('perfil');
        const idPerfilElement = document.getElementById('idPerfil');

        if (userElement) userElement.textContent = user.name;
        if (perfilElement) perfilElement.textContent = dataFormatada;
        if (idPerfilElement) idPerfilElement.textContent = user.id;
    }
};

document.addEventListener('DOMContentLoaded', function () {
    const produtosContainer = document.getElementById("produtos-container");
    const pageInfo = document.getElementById('page-info');
    const prevButton = document.getElementById('prev-page');
    const nextButton = document.getElementById('next-page');

    function renderPage() {
        if (!produtosContainer || !pageInfo || !prevButton || !nextButton) return;

        produtosContainer.innerHTML = '';

        const totalPages = Math.max(1, Math.ceil(produtos.length / itemsPerPage));
        currentPage = Math.min(Math.max(currentPage, 1), totalPages);

        const startIndex = (currentPage - 1) * itemsPerPage;
        const pageItems = produtos.slice(startIndex, startIndex + itemsPerPage);

        pageItems.forEach((produto, index) => {
            const card = document.createElement("div");
            const itemIndex = startIndex + index;

            card.innerHTML = `
                <div class="card">
                    <img
                        src="${produto.imagem}"
                        class="card-img-top"
                        alt="${produto.desc}"
                    >

                    <div class="card-body">

                        <h5 class="card-title">
                            ${produto.desc}
                        </h5>

                        <p class="card-text">
                            R$ ${produto.valor.toFixed(2)}
                        </p>

                        <a
                            href="#"
                            class="btn btn-primary adicionar"
                            data-indice="${itemIndex}"
                            data-id="${produto.id}"
                            data-name="${produto.desc}"
                            data-price="${produto.valor}"
                        >
                            Adicionar ao carrinho
                        </a>

                    </div>
                </div>
            `;

            produtosContainer.appendChild(card);

            const botaoAdicionar = card.querySelector('.adicionar');
            botaoAdicionar.addEventListener('click', (e) => {
                e.preventDefault();
                const id = botaoAdicionar.dataset.id;
                const name = botaoAdicionar.dataset.name;
                const price = botaoAdicionar.dataset.price;

                if (typeof addToCart === 'function') {
                    addToCart(id, name, price);
                } else {
                    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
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

                    localStorage.setItem('cart', JSON.stringify(cart));
                    showCartNotification(`${name} adicionado ao carrinho!`);
                }
            });
        });

        pageInfo.textContent = `Página ${currentPage} de ${totalPages}`;
        prevButton.disabled = currentPage === 1;
        nextButton.disabled = currentPage === totalPages;
    }

    prevButton.addEventListener('click', (e) => {
        e.preventDefault();
        if (currentPage > 1) {
            currentPage -= 1;
            renderPage();
        }
    });

    nextButton.addEventListener('click', (e) => {
        e.preventDefault();
        const totalPages = Math.max(1, Math.ceil(produtos.length / itemsPerPage));
        if (currentPage < totalPages) {
            currentPage += 1;
            renderPage();
        }
    });

    fetch("../Dados/data.json")
        .then((response) => response.json())
        .then((data) => {

            produtos = data;

            const produtosContainer =
                document.getElementById("produtos-container");

            produtos.forEach((produto, index) => {

                const card = document.createElement("div");

                card.innerHTML = `
                    <div class="card">
                        <img
                            src="${produto.imagem}"
                            class="card-img-top"
                            alt="${produto.desc}"
                        >

                        <div class="card-body">

                            <h5 class="card-title">
                                ${produto.desc}
                            </h5>

                            <p class="card-text">
                                R$ ${produto.valor.toFixed(2)}
                            </p>

                            <a
                                href="#"
                                class="btn btn-primary adicionar"
                                data-indice="${index}"
                                data-id="${produto.id}"
                                data-name="${produto.desc}"
                                data-price="${produto.valor}"
                            >
                                Adicionar ao carrinho
                            </a>

                        </div>
                    </div>
                `;

                produtosContainer.appendChild(card);

                // Adicionar event listener para o botão de adicionar ao carrinho
                const botaoAdicionar = card.querySelector('.adicionar');
                botaoAdicionar.addEventListener('click', (e) => {
                    e.preventDefault();
                    const id = botaoAdicionar.dataset.id;
                    const name = botaoAdicionar.dataset.name;
                    const price = botaoAdicionar.dataset.price;
                    
                    // Chamar função de adicionar ao carrinho do carrinho.js
                    if (typeof addToCart === 'function') {
                        addToCart(id, name, price);
                    } else {
                        // Fallback: salvar no localStorage se a função não estiver disponível
                        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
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
                        
                        localStorage.setItem('cart', JSON.stringify(cart));
                        showCartNotification(`${name} adicionado ao carrinho!`);
                    }
                });
            });

        })
        .catch((error) =>
            console.log("Erro ao carregar dados:", error)
        );
});

// Função de notificação do carrinho
function showCartNotification(message) {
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