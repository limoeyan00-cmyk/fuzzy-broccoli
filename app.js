// app.js - SACCO CINEMATIC GATEWAY & GENUINE ROTATION ENGINE

document.addEventListener('DOMContentLoaded', () => {
    // --- Elements ---
    const loginWall = document.getElementById('loginWall');
    const appInterface = document.getElementById('appInterface');
    const navDash = document.getElementById('navDash');
    const navSchedules = document.getElementById('navSchedules');
    const navAdmin = document.getElementById('navAdmin');
    const dashView = document.getElementById('dashView');
    const schedulesView = document.getElementById('schedulesView');
    const adminView = document.getElementById('adminView');

    // Scheduler Elements
    const saccoNameInput = document.getElementById('saccoName');
    const stageNameInput = document.getElementById('stageName');
    const carTypeInput = document.getElementById('carType');
    const carNumbersInput = document.getElementById('carNumbers');
    const schedMonthSelect = document.getElementById('schedMonth');
    const schedYearSelect = document.getElementById('schedYear');
    const generateBtn = document.getElementById('generateBtn');
    const pdfBtn = document.getElementById('pdfBtn');

    // PDF Elements
    const pdfReport = document.getElementById('pdfReport');
    const reportTitleHeader = document.getElementById('reportTitleHeader');
    const reportStageHeader = document.getElementById('reportStageHeader');
    const rotationHeader = document.getElementById('rotationHeader');
    const rotationBody = document.getElementById('rotationBody');

    // --- State ---
    let currentUser = null;

    // --- Date Initialization ---
    const initDateSelectors = () => {
        const now = new Date();
        const months = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];
        months.forEach((m, i) => {
            const opt = document.createElement('option');
            opt.value = i + 1;
            opt.innerText = m;
            if (i === now.getMonth()) opt.selected = true;
            schedMonthSelect.appendChild(opt);
        });

        for (let y = now.getFullYear() - 1; y <= now.getFullYear() + 2; y++) {
            const opt = document.createElement('option');
            opt.value = y;
            opt.innerText = y;
            if (y === now.getFullYear()) opt.selected = true;
            schedYearSelect.appendChild(opt);
        }
    };
    initDateSelectors();

    // --- Auth Logic ---
    const initRacerDB = () => {
        const testEmail = "limoeyan00@gmail.com";
        let racers = JSON.parse(localStorage.getItem('nfs_racers') || '[]');
        if (!racers.find(u => u.email === testEmail)) {
            racers.push({ id: 'racer_001', name: 'Eyan Limo', email: testEmail, password: "Alison...118@", role: 'admin' });
            localStorage.setItem('nfs_racers', JSON.stringify(racers));
        }
    };
    initRacerDB();
    
    // --- Fleet Management Logic ---
    const initFleetDB = () => {
        let vehicles = JSON.parse(localStorage.getItem('nfs_vehicles') || '[]');
        if (vehicles.length === 0) {
            // Initial default fleet from your original code
            const defaults = ["803", "374", "869", "740", "209", "659", "675", "019", "988", "310", "074", "379", "453"];
            vehicles = defaults.map((plate, index) => ({ id: Date.now() + index, plate }));
            localStorage.setItem('nfs_vehicles', JSON.stringify(vehicles));
        }
        syncFleetToScheduler();
    };

    const syncFleetToScheduler = () => {
        const vehicles = JSON.parse(localStorage.getItem('nfs_vehicles') || '[]');
        if (carNumbersInput) {
            carNumbersInput.value = vehicles.map(v => v.plate).join(',');
        }
    };

    const renderAdminFleet = () => {
        const vehicles = JSON.parse(localStorage.getItem('nfs_vehicles') || '[]');
        adminView.innerHTML = `
            <div class="dash-header">
                <div class="dash-greeting"><h2>ADMINISTRATION CONTROLS</h2><p>Manage SACCO Fleet Registry</p></div>
            </div>
            <div class="fleet-manager">
                <div class="fleet-card">
                    <form id="addVehicleForm" class="fleet-form-inline">
                        <div class="input-group">
                            <label>REGISTER NEW VEHICLE NUMBER</label>
                            <input type="text" id="newVehiclePlate" placeholder="e.g. 243" required>
                        </div>
                        <button type="submit" class="btn-ignition pulsing cyan">ADD VEHICLE <i class="fas fa-plus"></i></button>
                    </form>
                    <div id="fleetGrid" class="fleet-grid">
                        <!-- Vehicles will be rendered here -->
                    </div>
                </div>
            </div>
        `;

        const fleetGrid = document.getElementById('fleetGrid');
        vehicles.forEach(v => {
            const tag = document.createElement('div');
            tag.className = 'vehicle-tag';
            tag.innerHTML = `
                <span>${v.plate}</span>
                <div class="actions">
                    <button class="action-btn edit" onclick="window.editVehicle(${v.id})"><i class="fas fa-edit"></i></button>
                    <button class="action-btn delete" onclick="window.deleteVehicle(${v.id})"><i class="fas fa-trash-alt"></i></button>
                </div>
            `;
            fleetGrid.appendChild(tag);
        });

        document.getElementById('addVehicleForm').onsubmit = (e) => {
            e.preventDefault();
            const plate = document.getElementById('newVehiclePlate').value.trim();
            if (plate) {
                const vehicles = JSON.parse(localStorage.getItem('nfs_vehicles') || '[]');
                vehicles.push({ id: Date.now(), plate });
                localStorage.setItem('nfs_vehicles', JSON.stringify(vehicles));
                renderAdminFleet();
                syncFleetToScheduler();
            }
        };
    };

    // Global exposure for the buttons
    window.deleteVehicle = (id) => {
        if (confirm("Remove this vehicle from the grid?")) {
            let vehicles = JSON.parse(localStorage.getItem('nfs_vehicles') || '[]');
            vehicles = vehicles.filter(v => v.id !== id);
            localStorage.setItem('nfs_vehicles', JSON.stringify(vehicles));
            renderAdminFleet();
            syncFleetToScheduler();
        }
    };

    window.editVehicle = (id) => {
        const vehicles = JSON.parse(localStorage.getItem('nfs_vehicles') || '[]');
        const v = vehicles.find(v => v.id === id);
        const newPlate = prompt("Edit Vehicle Number:", v.plate);
        if (newPlate !== null && newPlate.trim() !== "") {
            v.plate = newPlate.trim();
            localStorage.setItem('nfs_vehicles', JSON.stringify(vehicles));
            renderAdminFleet();
            syncFleetToScheduler();
        }
    };

    initFleetDB();

    const checkAuth = () => {
        const session = localStorage.getItem('sacco_session_v3.2');
        if (session) {
            currentUser = JSON.parse(session);
            
            // SECURITY MIGRATION: Ensure old sessions have an active role
            if (!currentUser.activeRole) {
                currentUser.activeRole = (currentUser.role === 'admin') ? 'admin' : 'driver';
                localStorage.setItem('sacco_session_v3.2', JSON.stringify(currentUser));
            }
            
            showApp();
        } else {
            loginWall.classList.add('active');
        }
    };

    const showApp = () => {
        loginWall.classList.remove('active');
        appInterface.classList.remove('hidden');
        document.getElementById('userDisplayName').innerText = currentUser.name.toUpperCase();
        document.getElementById('userDisplayEmail').innerText = currentUser.email;

        const cd = document.getElementById('currentDateDisplay');
        if (cd) cd.innerText = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).toUpperCase();
    };

    // --- THE GENUINE ROTATION CORE (Original Python Logic) ---

    // Helper for suffixes: 1st, 2nd, 3rd...
    const ordinal = (n) => {
        let s = ["th", "st", "nd", "rd"], v = n % 100;
        return n + (s[(v - 20) % 10] || s[v] || s[0]);
    };

    const generateRotation = () => {
        const year = parseInt(schedYearSelect.value);
        const month = parseInt(schedMonthSelect.value);
        const numbers = carNumbersInput.value.split(/[,\s]+/).map(n => n.trim()).filter(n => n !== "");
        const carType = carTypeInput.value.toUpperCase();
        const sacco = saccoNameInput.value.toUpperCase();
        const stage = stageNameInput.value.toUpperCase();

        if (numbers.length === 0) return alert("Please enter vehicle numbers!");

        const daysInMonth = new Date(year, month, 0).getDate();
        const monthName = schedMonthSelect.options[schedMonthSelect.selectedIndex].text;
        
        // 1. Update PDF Headers
        reportTitleHeader.innerText = `${carType}'S CHART FOR ${sacco}`;
        reportStageHeader.innerText = `${stage} — ${ordinal(1)} ${monthName} ${year}`;

        // 2. Clear Tables
        rotationHeader.innerHTML = '<th>DAY</th>';
        numbers.forEach(n => rotationHeader.innerHTML += `<th>${n}</th>`);
        rotationBody.innerHTML = '';

        // 3. Rotation Cycle (The Engine)
        let current = [...numbers];
        for (let day = 1; day <= daysInMonth; day++) {
            const dateObj = new Date(year, month - 1, day);
            // Ignore Sunday (Standard Python logic: 0 is Monday, 6 is Sunday)
            // JS: 0 is Sunday
            if (dateObj.getDay() === 0) continue;

            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${day}</td>`;
            current.forEach(val => tr.innerHTML += `<td>${val}</td>`);
            rotationBody.appendChild(tr);

            // Shift right: current = [current[-1]] + current[:-1]
            current.unshift(current.pop());
        }

        pdfReport.style.display = 'block';
        
        // Ensure buttons pop up in header after generation
        if (pdfBtn) pdfBtn.style.display = 'inline-block';
        const hdb = document.getElementById('headerDownloadBtn');
        if (hdb) hdb.style.display = 'inline-block';
    };

    // --- UI Controls ---

    navDash.onclick = () => {
        dashView.classList.remove('hidden'); schedulesView.classList.add('hidden'); adminView.classList.add('hidden');
        navDash.classList.add('active'); navSchedules.classList.remove('active'); navAdmin.classList.remove('active');
    };

    navSchedules.onclick = () => {
        dashView.classList.add('hidden'); schedulesView.classList.remove('hidden'); adminView.classList.add('hidden');
        navDash.classList.remove('active'); navSchedules.classList.add('active'); navAdmin.classList.remove('active');
    };

    navAdmin.onclick = () => {
        if (currentUser.activeRole !== 'admin') {
            alert("ACCESS REJECTED: Admin clearance required to view this section. Please log in via the Admin Console.");
            return;
        }
        dashView.classList.add('hidden'); schedulesView.classList.add('hidden'); adminView.classList.remove('hidden');
        navDash.classList.remove('active'); navSchedules.classList.remove('active'); navAdmin.classList.add('active');
        renderAdminFleet();
    };

    generateBtn.onclick = generateRotation;
    pdfBtn.onclick = () => window.print();

    // Orientation Toggles
    const orientationRadios = document.getElementsByName('pageOrientation');
    orientationRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            const mode = e.target.value;
            pdfReport.classList.remove('portrait-mode', 'landscape-mode');
            pdfReport.classList.add(`${mode}-mode`);
        });
    });

    const reportPrintBtn = document.getElementById('reportPrintBtn');
    if (reportPrintBtn) reportPrintBtn.onclick = () => window.print();

    const reportDownloadBtn = document.getElementById('reportDownloadBtn');
    if (reportDownloadBtn) {
        reportDownloadBtn.onclick = () => {
            const element = document.getElementById('pdfReport');
            const monthName = schedMonthSelect.options[schedMonthSelect.selectedIndex].text;
            const yearName = schedYearSelect.value;
            const orientation = document.querySelector('input[name="pageOrientation"]:checked').value;
            
            const opt = {
                margin: 0.5,
                filename: `SACCO_Rotation_${monthName}_${yearName}.pdf`,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true, logging: false },
                jsPDF: { unit: 'in', format: 'a4', orientation: orientation }
            };
            
            // Temporary hide print buttons from PDF if not already handled by no-print
            html2pdf().set(opt).from(element).save();
        };
    }

    const headerDownloadBtn = document.getElementById('headerDownloadBtn');
    if (headerDownloadBtn) {
        headerDownloadBtn.onclick = () => {
            const rdb = document.getElementById('reportDownloadBtn');
            if (rdb) rdb.click();
        };
    }

    // Role Switcher Logic
    const roleOpts = document.querySelectorAll('.role-opt');
    const loginCard = document.getElementById('loginCard');
    let selectedRole = 'driver';

    roleOpts.forEach(opt => {
        opt.onclick = () => {
            roleOpts.forEach(o => o.classList.remove('active'));
            opt.classList.add('active');
            selectedRole = opt.dataset.role;
            if (selectedRole === 'admin') {
                loginCard.classList.add('admin-mode');
            } else {
                loginCard.classList.remove('admin-mode');
            }
        };
    });

    // Login Form
    document.getElementById('directLoginForm').onsubmit = (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value.trim();
        const pass = document.getElementById('loginPass').value.trim();
        const racers = JSON.parse(localStorage.getItem('nfs_racers') || '[]');
        
        const user = racers.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === pass);
        
        if (user) {
            if (selectedRole === 'admin' && user.role !== 'admin') {
                alert("ACCESS REJECTED: Admin clearance required for this terminal.");
                return;
            }
            
            // Set the ACTIVE role based on the login mode chosen
            user.activeRole = selectedRole; 
            
            currentUser = user; 
            localStorage.setItem('sacco_session_v3.2', JSON.stringify(user));
            const btn = document.querySelector('.btn-ignition');
            btn.innerHTML = 'IGNITION SUCCESSFUL! <i class="fas fa-check"></i>';
            btn.style.background = "var(--accent-green)";
            setTimeout(showApp, 400);
        } else {
            alert("ACCESS REJECTED: Check security key.");
        }
    };

    document.getElementById('logoutBtn').onclick = () => { localStorage.removeItem('sacco_session_v3.2'); location.reload(); };

    // --- Init ---
    checkAuth();
});
