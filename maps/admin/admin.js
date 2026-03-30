/**
 * Admin Dashboard Logic - Surveyor Engine
 */

const STORAGE_KEY = 'surveyor_waypoints';
const DEFAULT_PASS = 'test1234'; // Matches credentials.txt

let waypoints = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
    {
        id: 101,
        name: "test",
        description: "test",
        x: 70,
        y: 20,
        panoUrl: "https://pannellum.org/images/alma.jpg"
    },
    {
        id: 102,
        name: "test",
        description: "test",
        x: 25,
        y: 35,
        panoUrl: "https://pannellum.org/images/library.jpg"
    }
];

let editingId = null;

// --- LOGIN LOGIC ---
function attemptLogin() {
    const input = document.getElementById('admin-pass').value;
    const errorMsg = document.getElementById('error-msg');
    
    // In a real app we'd fetch credentials.txt, but for static site we'll use a constant
    if (input === DEFAULT_PASS) {
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('dashboard').classList.remove('hidden');
        renderAdminList();
    } else {
        errorMsg.style.opacity = '1';
        setTimeout(() => errorMsg.style.opacity = '0', 3000);
    }
}

function logout() {
    location.reload();
}

// --- CRUD OPERATIONS ---
function renderAdminList() {
    const container = document.getElementById('waypoint-list');
    const emptyState = document.getElementById('empty-state');
    
    container.innerHTML = '';
    
    if (waypoints.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    }
    
    emptyState.classList.add('hidden');
    
    waypoints.forEach((wp, index) => {
        const card = document.createElement('div');
        card.className = 'bg-slate-900 border border-white/5 p-6 rounded-3xl shadow-xl hover:border-blue-500/30 transition-all flex flex-col group';
        
        card.innerHTML = `
            <div class="mb-4">
                <div class="flex justify-between items-start mb-2">
                    <span class="text-[10px] font-mono text-slate-500 bg-slate-800 px-2 py-0.5 rounded">ID: ${wp.id.toString().slice(-4)}</span>
                    <div class="flex gap-2">
                        <button onclick="moveWaypoint(${index}, -1)" class="p-1 hover:text-blue-500 transition-colors" title="Move Up">
                            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m18 15-6-6-6 6"/></svg>
                        </button>
                        <button onclick="moveWaypoint(${index}, 1)" class="p-1 hover:text-blue-500 transition-colors" title="Move Down">
                            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m6 9 6 6 6-6"/></svg>
                        </button>
                    </div>
                </div>
                <h3 class="text-xl font-bold text-white uppercase truncate">${wp.name}</h3>
                <p class="text-xs text-slate-400 mt-1 line-clamp-2">${wp.description}</p>
            </div>
            
            <div class="flex-grow bg-slate-800/50 rounded-2xl p-4 mb-6 border border-white/5">
                <div class="flex items-center justify-between text-[11px] font-mono text-slate-500 uppercase tracking-tighter mb-2">
                    <span>Pos X: ${Math.round(wp.x)}%</span>
                    <span>Pos Y: ${Math.round(wp.y)}%</span>
                </div>
                <div class="w-full h-1.5 bg-slate-900 overflow-hidden rounded-full mb-4">
                    <div class="h-full bg-blue-600/50" style="width: ${wp.x}%"></div>
                </div>
                <div class="text-[9px] text-slate-500 truncate font-mono">${wp.panoUrl}</div>
            </div>
            
            <div class="flex gap-3 mt-auto">
                <button onclick="openEditModal(${index})" class="flex-1 bg-white hover:bg-slate-200 text-black px-4 py-2.5 rounded-xl font-bold transition-all text-sm shadow-xl active:scale-95">Edit</button>
                <button onclick="deleteWaypoint(${index})" class="bg-red-500/10 hover:bg-red-500/20 text-red-500 px-4 py-2.5 rounded-xl font-bold transition-all text-sm active:scale-95">
                    <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                </button>
            </div>
        `;
        container.appendChild(card);
    });
}

function openEditModal(index) {
    const wp = waypoints[index];
    editingId = index;
    
    document.getElementById('edit-name').value = wp.name;
    document.getElementById('edit-desc').value = wp.description;
    document.getElementById('edit-x').value = wp.x;
    document.getElementById('edit-y').value = wp.y;
    document.getElementById('edit-pano').value = wp.panoUrl;
    
    document.getElementById('edit-modal').classList.remove('hidden');
    document.getElementById('modal-title').innerHTML = `Edit <span class="text-blue-500">${wp.name}</span>`;
}

function addNewWaypoint() {
    editingId = null;
    document.getElementById('edit-name').value = "test";
    document.getElementById('edit-desc').value = "test";
    document.getElementById('edit-x').value = "50";
    document.getElementById('edit-y').value = "50";
    document.getElementById('edit-pano').value = "https://pannellum.org/images/alma.jpg";
    
    document.getElementById('edit-modal').classList.remove('hidden');
    document.getElementById('modal-title').innerHTML = `Create <span class="text-blue-500">Waypoint</span>`;
}

function closeModal() {
    document.getElementById('edit-modal').classList.add('hidden');
}

function saveEdit() {
    const data = {
        id: editingId !== null ? waypoints[editingId].id : Date.now(),
        name: document.getElementById('edit-name').value || "test",
        description: document.getElementById('edit-desc').value || "test",
        x: parseFloat(document.getElementById('edit-x').value) || 50,
        y: parseFloat(document.getElementById('edit-y').value) || 50,
        panoUrl: document.getElementById('edit-pano').value || ""
    };
    
    if (editingId !== null) {
        waypoints[editingId] = data;
    } else {
        waypoints.push(data);
    }
    
    saveState();
    closeModal();
    renderAdminList();
}

function deleteWaypoint(index) {
    if (confirm("Are you sure? This action is permanent (local persistence).")) {
        waypoints.splice(index, 1);
        saveState();
        renderAdminList();
    }
}

function moveWaypoint(index, dir) {
    const newIndex = index + dir;
    if (newIndex < 0 || newIndex >= waypoints.length) return;
    
    const [item] = waypoints.splice(index, 1);
    waypoints.splice(newIndex, 0, item);
    
    saveState();
    renderAdminList();
}

function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(waypoints));
}
