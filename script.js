// MENU MOBILE

const menuToggle = document.getElementById("menuToggle");
const mobileMenu = document.getElementById("mobileMenu");

menuToggle?.addEventListener("click", () => {
  mobileMenu.classList.toggle("show");
});

document.querySelectorAll(".mobile-menu a").forEach(link => {
  link.addEventListener("click", () => {
    mobileMenu.classList.remove("show");
  });
});


// ELEMENTOS

const toast = document.getElementById("toast");

const searchInput = document.getElementById("searchProduct");
const filterButtons = document.querySelectorAll(".filter-btn");

const selectedItemsList = document.getElementById("selectedItems");
const cartCount = document.getElementById("cartCount");
const clearCartBtn = document.getElementById("clearCart");

const openCustomerModalBtn = document.getElementById("openCustomerModalBtn");

const productModal = document.getElementById("productModal");
const customerModal = document.getElementById("customerModal");

const modalProductName = document.getElementById("modalProductName");
const productQuantityInput = document.getElementById("productQuantity");
const confirmAddProductBtn = document.getElementById("confirmAddProduct");

const customerNameInput = document.getElementById("customerName");
const customerAddressInput = document.getElementById("customerAddress");

const sendOrderBtn = document.getElementById("sendOrderBtn");


// CARRINHO

let cart = [];
let selectedProduct = "";
let selectedPrice = 0;
let lastClickedCard = null;


// CONTROLE MODAL

function openModal(modalElement){
  modalElement.classList.add("show");
  document.body.style.overflow = "hidden";
}

function closeModal(modalElement){
  modalElement.classList.remove("show");
  document.body.style.overflow = "";
}


// FECHAR MODAL

document.querySelectorAll("[data-close-modal]").forEach(btn => {

  btn.addEventListener("click", () => {

    const id = btn.dataset.closeModal;

    closeModal(document.getElementById(id));

  });

});


[productModal, customerModal].forEach(modal => {

  modal.addEventListener("click", (e) => {

    if(e.target === modal){
      closeModal(modal);
    }

  });

});


document.addEventListener("keydown", (e) => {

  if(e.key === "Escape"){
    closeModal(productModal);
    closeModal(customerModal);
  }

});


// ========================
// CATÁLOGO PAGINADO
// ========================

const catalogSource = document.getElementById("catalogSource");
const catalogPages = document.getElementById("catalogPages");
const catalogDots = document.getElementById("catalogDots");
const catalogPrevBtn = document.getElementById("catalogPrevBtn");
const catalogNextBtn = document.getElementById("catalogNextBtn");

let currentCatalogPage = 0;
let selectedCategory = "all";
let filteredProducts = [];

function getSourceProducts() {
  return Array.from(catalogSource.querySelectorAll(".product-card"));
}

function getProductsPerPage() {
  return window.innerWidth <= 640 ? 4 : 8;
}

function applyCatalogFilters() {

  const search = searchInput.value.trim().toLowerCase();

  const sourceProducts = getSourceProducts();

  filteredProducts = sourceProducts.filter(card => {

    const name = card.dataset.product.toLowerCase();
    const category = card.dataset.category;

    const matchSearch = name.includes(search);
    const matchCategory =
      selectedCategory === "all" || category === selectedCategory;

    return matchSearch && matchCategory;

  });

  currentCatalogPage = 0;

  renderCatalogPages();

}


function chunkProducts(items, size) {

  const result = [];

  for(let i = 0; i < items.length; i += size){
    result.push(items.slice(i, i + size));
  }

  return result;

}


function renderCatalogPages(){

  const perPage = getProductsPerPage();

  const pages = chunkProducts(filteredProducts, perPage);

  catalogPages.innerHTML = "";
  catalogDots.innerHTML = "";

  pages.forEach((pageItems, pageIndex) => {

    const page = document.createElement("div");

    page.className = "catalog-page";

    pageItems.forEach(item => {

      const clone = item.cloneNode(true);

      const addBtn = clone.querySelector(".add-btn");

      addBtn.addEventListener("click", (event) => {

        event.stopPropagation();

        selectedProduct = clone.dataset.product;
        selectedPrice = Number(clone.dataset.price);

        modalProductName.textContent = selectedProduct;
        productQuantityInput.value = 1;

        lastClickedCard = clone;

        openModal(productModal);

      });

      clone.addEventListener("click", () => {

        selectedProduct = clone.dataset.product;
        selectedPrice = Number(clone.dataset.price);

        modalProductName.textContent = selectedProduct;
        productQuantityInput.value = 1;

        lastClickedCard = clone;

        openModal(productModal);

      });

      page.appendChild(clone);

    });

    catalogPages.appendChild(page);

    const dot = document.createElement("button");

    dot.className = "catalog-dot";

    if(pageIndex === 0){
      dot.classList.add("active");
    }

    dot.addEventListener("click", () => {

      currentCatalogPage = pageIndex;

      updateCatalogSlider();

    });

    catalogDots.appendChild(dot);

  });

  updateCatalogSlider();

}


function updateCatalogSlider(){

  catalogPages.style.transform = `translateX(-${currentCatalogPage * 100}%)`;

  const dots = catalogDots.querySelectorAll(".catalog-dot");

  dots.forEach((dot,index) => {

    dot.classList.toggle("active", index === currentCatalogPage);

  });

}


catalogPrevBtn.addEventListener("click", () => {

  if(currentCatalogPage > 0){

    currentCatalogPage--;

    updateCatalogSlider();

  }

});


catalogNextBtn.addEventListener("click", () => {

  const totalPages = catalogPages.children.length;

  if(currentCatalogPage < totalPages - 1){

    currentCatalogPage++;

    updateCatalogSlider();

  }

});


searchInput.addEventListener("input", applyCatalogFilters);

filterButtons.forEach(btn => {

  btn.addEventListener("click", () => {

    filterButtons.forEach(b => b.classList.remove("active"));

    btn.classList.add("active");

    selectedCategory = btn.dataset.filter;

    applyCatalogFilters();

  });

});


window.addEventListener("resize", applyCatalogFilters);


// ========================
// CARRINHO
// ========================

confirmAddProductBtn.addEventListener("click", () => {

  const quantity = Number(productQuantityInput.value);

  if(!quantity || quantity < 1){
    alert("Quantidade inválida");
    return;
  }

  cart.push({
    name: selectedProduct,
    price: selectedPrice,
    quantity: quantity
  });

  renderCart();

  showToast("Produto adicionado ao carrinho ✔");

  if(lastClickedCard){
    lastClickedCard.classList.add("added");

    setTimeout(()=>{
      lastClickedCard.classList.remove("added");
    },450);
  }

  closeModal(productModal);

});


clearCartBtn.addEventListener("click", () => {

  cart = [];

  renderCart();

});


openCustomerModalBtn.addEventListener("click", () => {

  if(cart.length === 0) return;

  openModal(customerModal);

});


function renderCart(){

  selectedItemsList.innerHTML = "";

  if(cart.length === 0){

    selectedItemsList.innerHTML =
      `<li class="empty-cart">Nenhum item selecionado ainda.</li>`;

    cartCount.textContent = "0 itens";

    openCustomerModalBtn.classList.add("disabled");

    return;

  }

  let totalItems = 0;
  let totalPrice = 0;

  cart.forEach((item,index)=>{

    const itemTotal = item.price * item.quantity;

    totalItems += item.quantity;
    totalPrice += itemTotal;

    const li = document.createElement("li");

    li.innerHTML = `
      <div class="selected-item-text">
        <span>${item.name}</span>
        <small>${item.quantity} un • R$ ${itemTotal.toFixed(2).replace(".",",")}</small>
      </div>
      <button data-remove="${index}">×</button>
    `;

    selectedItemsList.appendChild(li);

  });

  const totalLi = document.createElement("li");

  totalLi.innerHTML = `
    <div class="selected-item-text">
      <strong>Total</strong>
      <small>R$ ${totalPrice.toFixed(2).replace(".",",")}</small>
    </div>
  `;

  selectedItemsList.appendChild(totalLi);

  cartCount.textContent = `${totalItems} itens`;

  cartCount.classList.add("cart-bounce");

  setTimeout(()=>{
    cartCount.classList.remove("cart-bounce");
  },400);

  openCustomerModalBtn.classList.remove("disabled");

}


// REMOVER ITEM

selectedItemsList.addEventListener("click",(e)=>{

  const btn = e.target.closest("button[data-remove]");

  if(!btn) return;

  const index = btn.dataset.remove;

  cart.splice(index,1);

  renderCart();

});


// ENVIAR PEDIDO

sendOrderBtn.addEventListener("click",()=>{

  if(cart.length === 0){
    alert("Adicione itens ao pedido");
    return;
  }

  const name = customerNameInput.value.trim();
  const address = customerAddressInput.value.trim();

  if(!name || !address){
    alert("Preencha seus dados");
    return;
  }

  let total = 0;

  let message = `Olá! Gostaria de fazer um pedido na Droga Lima:\n\n`;

  cart.forEach(item=>{

    const itemTotal = item.price * item.quantity;

    total += itemTotal;

    message += `• ${item.name} — ${item.quantity} un — R$ ${itemTotal.toFixed(2).replace(".",",")}\n`;

  });

  message += `\nTotal: R$ ${total.toFixed(2).replace(".",",")}`;
  message += `\n\nNome: ${name}`;
  message += `\nEndereço: ${address}`;

  const url = `https://wa.me/5515997879818?text=${encodeURIComponent(message)}`;

  window.open(url,"_blank");

});


// TOAST

function showToast(message){

  toast.textContent = message;

  toast.classList.add("show");

  setTimeout(()=>{

    toast.classList.remove("show");

  },2500);

}


// INICIALIZA

applyCatalogFilters();
renderCart();