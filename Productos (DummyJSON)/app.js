const state = {
    skip: 0,
    limit: 10,
    total: 0,
    searchQuery: '',
    category: '',
    sortBy: '',
    order: ''
};

const tableBody = document.getElementById('productsTableBody');
const pageInfo = document.getElementById('pageInfo');
const categorySelect = document.getElementById('categorySelect');
const editModal = new bootstrap.Modal(document.getElementById('editModal'));

document.addEventListener('DOMContentLoaded', () => {
    fetchCategories();
    fetchProducts();
});

async function fetchCategories() {
    try {
        const res = await fetch('https://dummyjson.com/products/category-list');
        const categories = await res.json();
        
        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
            categorySelect.appendChild(option);
        });
    } catch (error) {
        console.error("Error cargando categorías:", error);
    }
}

async function fetchProducts() {
    let url = '';

    if (state.searchQuery) {
        url = `https://dummyjson.com/products/search?q=${state.searchQuery}&limit=${state.limit}&skip=${state.skip}`;
    } else if (state.category) {
        url = `https://dummyjson.com/products/category/${state.category}?limit=${state.limit}&skip=${state.skip}`;
    } else {
        url = `https://dummyjson.com/products?limit=${state.limit}&skip=${state.skip}`;
    }

    if (state.sortBy) {
        url += `&sortBy=${state.sortBy}&order=${state.order}`;
    }

    try {
        tableBody.innerHTML = '<tr><td colspan="7" class="text-center">Cargando...</td></tr>';

        const res = await fetch(url);
        const data = await res.json();

        state.total = data.total;
        renderTable(data.products);
        updatePagination();

    } catch (error) {
        console.error("Error cargando productos:", error);
        tableBody.innerHTML = '<tr><td colspan="7" class="text-center text-danger">Error al cargar datos</td></tr>';
    }
}

function renderTable(products) {
    tableBody.innerHTML = '';

    if (products.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="7" class="text-center">No se encontraron productos</td></tr>';
        return;
    }

    products.forEach(product => {
        const row = document.createElement('tr');
        row.id = `row-${product.id}`; 
        
        row.innerHTML = `
            <td>${product.id}</td>
            <td><img src="${product.thumbnail}" alt="${product.title}" class="img-thumbnail" style="width: 50px; height: 50px; object-fit: cover;"></td>
            <td>${product.title}</td>
            <td><span class="badge bg-info text-dark">${product.category}</span></td>
            <td>$${product.price}</td>
            <td>${product.stock}</td>
            <td class="text-end">
                <button class="btn btn-sm btn-warning me-1" onclick="prepareEditMode(${product.id}, '${product.title}', ${product.price}, '${product.category}')">
                    Editar
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteProduct(${product.id})">
                    Eliminar
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function updatePagination() {
    const start = state.skip + 1;
    const end = Math.min(state.skip + state.limit, state.total);
    pageInfo.textContent = `Mostrando ${start}-${end} de ${state.total}`;

    document.getElementById('btnPrev').classList.toggle('disabled', state.skip === 0);
    document.getElementById('btnNext').classList.toggle('disabled', (state.skip + state.limit) >= state.total);
}

function handleSearch() {
    const input = document.getElementById('searchInput').value;
    state.searchQuery = input;
    state.category = ''; 
    categorySelect.value = ''; 
    state.skip = 0; 
    fetchProducts();
}

document.getElementById('searchInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch();
});

function handleCategoryChange() {
    state.category = categorySelect.value;
    state.searchQuery = ''; 
    document.getElementById('searchInput').value = '';
    state.skip = 0;
    fetchProducts();
}

function handleSortChange() {
    const value = document.getElementById('sortSelect').value;
    if (value) {
        const [sortBy, order] = value.split('-');
        state.sortBy = sortBy;
        state.order = order;
    } else {
        state.sortBy = '';
        state.order = '';
    }
    fetchProducts();
}

function changePage(direction) {
    const newSkip = state.skip + (direction * state.limit);
    if (newSkip >= 0 && newSkip < state.total) {
        state.skip = newSkip;
        fetchProducts();
    }
}

function resetFilters() {
    document.getElementById('searchInput').value = '';
    categorySelect.value = '';
    document.getElementById('sortSelect').value = '';
    state.searchQuery = '';
    state.category = '';
    state.sortBy = '';
    state.skip = 0;
    fetchProducts();
}

function prepareEditMode(id, title, price, category) {
    document.getElementById('editId').value = id;
    document.getElementById('editTitle').value = title;
    document.getElementById('editPrice').value = price;
    document.getElementById('editCategory').value = category;
    
    editModal.show();
}

async function updateProduct() {
    const id = document.getElementById('editId').value;
    const title = document.getElementById('editTitle').value;
    const price = document.getElementById('editPrice').value;
    
    try {
        const res = await fetch(`https://dummyjson.com/products/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, price }) 
        });
        const data = await res.json();
        
        alert(`Éxito: Producto actualizado (Simulación)\nID: ${data.id}\nTítulo: ${data.title}`);
        editModal.hide();
        
        const row = document.getElementById(`row-${id}`);
        if(row) {
            row.children[2].textContent = title;
            row.children[4].textContent = `$${price}`;
        }

    } catch (error) {
        alert("Error al actualizar");
    }
}

async function deleteProduct(id) {
    if(!confirm("¿Estás seguro de eliminar este producto?")) return;

    try {
        const res = await fetch(`https://dummyjson.com/products/${id}`, {
            method: 'DELETE',
        });
        const data = await res.json();

        if(data.isDeleted || data.id) {
            alert("Producto eliminado (Simulación)");
            const row = document.getElementById(`row-${id}`);
            if(row) row.remove();
        }
    } catch (error) {
        console.error(error);
        alert("Error al eliminar");
    }
}