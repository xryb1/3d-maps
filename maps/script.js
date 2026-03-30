/**
 * Interactive Surveyor Engine Logic
 * Features: Drag & Drop Panoramas, 360 View Transistions, Persistent Waypoints.
 */

const STORAGE_KEY = 'surveyor_waypoints';

// Initial Data: Including the working "Mountain Summit" and placeholders
let locations = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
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

// Ensure initial state is saved if it's new
if (!localStorage.getItem(STORAGE_KEY)) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(locations));
}

let viewer = null;
let currentIndex = 0;

function initApp() {
    renderMarkers();
    setupDragAndDrop();
    console.log("Surveyor Engine Ready.");
}

// --- DRAG & DROP LOGIC ---
function setupDragAndDrop() {
    const dropZone = document.getElementById('drop-zone');
    if (!dropZone) return;

    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
        }, false);
    });

    dropZone.addEventListener('dragenter', () => dropZone.classList.add('drag-over'));
    dropZone.addEventListener('dragover', () => dropZone.classList.add('drag-over'));
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    
    dropZone.addEventListener('drop', (e) => {
        dropZone.classList.remove('drag-over');
        handleLocalFiles(e.dataTransfer.files, e);
    });
}

function handleLocalFiles(files, event) {
    const rect = document.getElementById('drop-zone').getBoundingClientRect();
    const xPercent = ((event.clientX - rect.left) / rect.width) * 100;
    const yPercent = ((event.clientY - rect.top) / rect.height) * 100;

    Array.from(files).forEach(file => {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const newLoc = {
                    id: Date.now() + Math.random(),
                    name: "test",
                    description: "test",
                    x: xPercent,
                    y: yPercent,
                    panoUrl: e.target.result // Base64 Data URI
                };
                locations.push(newLoc);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(locations));
                renderMarkers();
                load3DView(locations.length - 1);
            };
            reader.readAsDataURL(file);
        }
    });
}

// --- RENDER & VIEW ---
function renderMarkers() {
    const canvas = document.getElementById('markers-canvas');
    if (!canvas) return;
    canvas.innerHTML = ''; 

    locations.forEach((loc, index) => {
        const marker = document.createElement('div');
        marker.className = 'marker absolute group -translate-x-1/2 -translate-y-[80%] flex items-center justify-center';
        marker.style.left = `${loc.x}%`;
        marker.style.top = `${loc.y}%`;
        marker.style.width = "60px";
        marker.style.height = "60px";

        marker.innerHTML = `
            <div class="relative flex flex-col items-center pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="text-blue-500 fill-blue-500/30 drop-shadow-[0_0_15px_rgba(59,130,246,0.9)]">
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                </svg>
                <div class="absolute -top-12 scale-0 group-hover:scale-100 transition-all duration-300 bg-slate-900 border-2 border-blue-500 px-4 py-2 rounded-xl text-xs font-black shadow-2xl whitespace-nowrap z-[110] text-white">
                    ${loc.name}
                    <div class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-slate-900 rotate-45 border-b-2 border-r-2 border-blue-500"></div>
                </div>
            </div>
        `;

        marker.onclick = (e) => {
            e.stopPropagation();
            load3DView(index);
        };
        canvas.appendChild(marker);
    });
}

function load3DView(index) {
    currentIndex = index;
    const loc = locations[currentIndex];
    const errorOverlay = document.getElementById('error-overlay');
    if (errorOverlay) errorOverlay.style.display = 'none';

    document.getElementById('loc-name').innerText = loc.name;
    document.getElementById('loc-desc').innerText = loc.description;

    // Reliability: Destroy before re-init
    if (viewer) {
        try {
            viewer.destroy();
        } catch (e) {
            console.warn("Cleanup error:", e);
        }
        viewer = null;
    }

    // Wrap in small timeout to ensure DOM focus
    setTimeout(() => {
        try {
            viewer = pannellum.viewer('panorama-container', {
                "type": "equirectangular",
                "panorama": loc.panoUrl,
                "autoLoad": true,
                "compass": true,
                "showZoomCtrl": false,
                "mouseZoom": true,
                "hfov": 100
            });

            viewer.on('error', () => {
                if (errorOverlay) errorOverlay.style.display = 'flex';
            });
        } catch (e) {
            if (errorOverlay) errorOverlay.style.display = 'flex';
        }
    }, 100);

    document.getElementById('view-2d').classList.add('hidden-layer');
    document.getElementById('view-3d').classList.remove('hidden-layer');
}

function switchTo2D() {
    document.getElementById('view-2d').classList.remove('hidden-layer');
    document.getElementById('view-3d').classList.add('hidden-layer');
    if (viewer) {
        try {
            viewer.destroy();
        } catch (e) {}
        viewer = null;
    }
}

function navigate(step) {
    currentIndex += step;
    if (currentIndex >= locations.length) currentIndex = 0;
    if (currentIndex < 0) currentIndex = locations.length - 1;
    load3DView(currentIndex);
}

window.onload = initApp;
