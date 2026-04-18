let mapPicker, mapViewer, pickerMarker, viewerMarker;

// Banco de Dados Simulado
let items = [
    { id: 1, type: 'perdido', title: 'Mochila Preta Dell', locName: 'Cantina IFS', date: 'Há 10 min', lat: -11.1865, lng: -37.9945, status: 'andamento' },
    { id: 2, type: 'achado', title: 'iPhone 13 Branco', locName: 'Auditório', date: 'Há 1h', lat: -11.1872, lng: -37.9952, status: 'devolvido' },
    { id: 3, type: 'perdido', title: 'Chave Carro Gol', locName: 'Praça Alimentação', date: 'Há 45 min', lat: -11.1865, lng: -37.9945, status: 'andamento' },
    { id: 4, type: 'achado', title: 'Documento RG', locName: 'Bilheteria Principal', date: 'Há 23 min', lat: -11.1865, lng: -37.9945, status: 'andamento' }
];

let kiosks = [
    { id: 101, title: 'CarnaTobias: Quiosque Norte - Entrada A', locName: 'Ao lado da Bilheteria', status: 'available', lat: -11.1855, lng: -37.9940, capacity: '85% disponível' },
    { id: 102, title: 'CarnaTobias: Quiosque Arena - Setor Sul', locName: 'Praça de Alimentação', status: 'available', lat: -11.1880, lng: -37.9960, capacity: '12% disponível' },
    { id: 103, title: 'CarnaTobias: Quiosque Central', locName: 'Ponto de Encontro Principal', status: 'available', lat: -11.1868, lng: -37.9948, capacity: 'Disponível' }
];

// Alternar entre abas (Início / Quiosques)
function switchView(viewName, el) {
    document.querySelectorAll('.view-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.getElementById(`view-${viewName}`).classList.add('active');
    el.classList.add('active');
    document.getElementById('fabAdd').style.display = (viewName === 'kiosks') ? 'none' : 'flex';
    if(viewName === 'kiosks') renderKiosks();
}

// Lógica de seleção de tipo no Cadastro
function selectType(type) {
    document.querySelectorAll('.type-opt').forEach(opt => opt.classList.remove('selected'));
    document.querySelector(`.type-opt[data-type="${type}"]`).classList.add('selected');
    document.getElementById('selectedType').value = type;
}

// Inicializar Mapa de Seleção (Picker)
function initPickerMap() {
    if (!mapPicker) {
        mapPicker = L.map('map-picker').setView([-11.1865, -37.9945], 16);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(mapPicker);
        mapPicker.on('click', (e) => {
            if (pickerMarker) mapPicker.removeLayer(pickerMarker);
            pickerMarker = L.marker(e.latlng).addTo(mapPicker);
            document.getElementById('lat').value = e.latlng.lat;
            document.getElementById('lng').value = e.latlng.lng;
        });
    }
}

// Mostrar localização no Mapa (Viewer)
function showOnMap(lat, lng, title, locName) {
    document.getElementById('modalViewMap').style.display = 'flex';
    document.getElementById('viewMapTitle').innerText = title;
    document.getElementById('viewMapDesc').innerText = "Local: " + locName;
    setTimeout(() => {
        if (!mapViewer) {
            mapViewer = L.map('map-viewer').setView([lat, lng], 17);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(mapViewer);
        } else { mapViewer.setView([lat, lng], 17); }
        if (viewerMarker) mapViewer.removeLayer(viewerMarker);
        viewerMarker = L.marker([lat, lng]).addTo(mapViewer).bindPopup(title).openPopup();
        mapViewer.invalidateSize();
    }, 200);
}

// Função de Contato
function contactPerson(title) {
    alert("Iniciando conversa segura com o responsável por: " + title);
}

// Renderizar itens no Feed
function renderItems(filter = 'todos') {
    const feed = document.getElementById('itemFeed');
    feed.innerHTML = '';
    const filtered = filter === 'todos' ? items : items.filter(i => i.type === filter);
    filtered.slice().reverse().forEach(item => {
        const card = document.createElement('div');
        const isDone = item.status === 'devolvido';
        card.className = `card ${item.type} ${isDone ? 'devolvido' : ''}`;
        card.innerHTML = `
            <div class="badge-row">
                <span class="badge badge-${item.type}">${item.type}</span>
                <span class="status-tag ${isDone ? 'status-done' : 'status-waiting'}">${isDone ? 'DEVOLVIDO' : 'EM ANDAMENTO'}</span>
            </div>
            <h4 style="color:var(--primary-dark); font-size: 16px; margin: 4px 0;">${item.title}</h4>
            <div class="item-meta"><i class="far fa-clock"></i> ${item.date}</div>
            <div class="item-meta"><i class="fas fa-location-dot" style="color: var(--primary-light)"></i> ${item.locName}</div>
            <div class="btn-action-group">
                <button class="btn-action btn-map-view" onclick="showOnMap(${item.lat}, ${item.lng}, '${item.title}', '${item.locName}')">
                    <i class="fas fa-map-marked-alt"></i> MAPA
                </button>
                <button class="btn-action btn-contact" onclick="contactPerson('${item.title}')">
                    <i class="fab fa-whatsapp"></i> CONTATO
                </button>
            </div>`;
        feed.appendChild(card);
    });
}

// Renderizar Quiosques
function renderKiosks() {
    const feed = document.getElementById('kioskFeed');
    feed.innerHTML = '';
    kiosks.forEach(k => {
        const card = document.createElement('div');
        card.className = `card kiosk`;
        card.innerHTML = `
            <div class="badge-row">
                <span class="badge badge-kiosk">GUARDA-VOLUMES</span>
                <span class="status-tag status-available">DISPONÍVEL</span>
            </div>
            <h4 style="color:var(--primary-dark); font-size: 16px; margin: 4px 0;">${k.title}</h4>
            <div class="item-meta"><i class="fas fa-box-archive"></i> ${k.capacity}</div>
            <div class="item-meta"><i class="fas fa-location-dot" style="color: var(--kiosk-orange)"></i> ${k.locName}</div>
            <button class="btn-action btn-map-view" style="width: 100%; border-color: var(--kiosk-orange); color: var(--kiosk-orange); background: #fffaf0;" onclick="showOnMap(${k.lat}, ${k.lng}, '${k.title}', '${k.locName}')">
                <i class="fas fa-map-location-dot"></i> LOCALIZAR QUIOSQUE
            </button>`;
        feed.appendChild(card);
    });
}

// Funções de Modal
function openCreateModal() {
    document.getElementById('modalForm').style.display = 'flex';
    setTimeout(() => { if(mapPicker) mapPicker.invalidateSize(); initPickerMap(); }, 100);
}

function closeModal(id) { document.getElementById(id).style.display = 'none'; }

// Filtros
function filterItems(type, btn) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderItems(type);
}

// Submissão do Formulário
document.getElementById('addItemForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const type = document.getElementById('selectedType').value;
    const lat = document.getElementById('lat').value;
    if (!type || !lat) { alert("Preencha o tipo e marque o local!"); return; }

    items.push({
        id: items.length + 1, type: type,
        title: document.getElementById('title').value,
        status: document.getElementById('status').value,
        locName: document.getElementById('locationName').value,
        lat: parseFloat(lat), lng: parseFloat(document.getElementById('lng').value),
        date: 'Agora'
    });
    renderItems();
    closeModal('modalForm');
    this.reset();
    document.querySelectorAll('.type-opt').forEach(opt => opt.classList.remove('selected'));
});

// Inicialização
renderItems();
