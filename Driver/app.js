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

    const checkAuth = () => {
        const session = localStorage.getItem('sacco_session_v3.2');
        if (session) {
            currentUser = JSON.parse(session);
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
        if (currentUser.role === 'admin') navAdmin.classList.remove('hidden');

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
        dashView.classList.add('hidden'); schedulesView.classList.add('hidden'); adminView.classList.remove('hidden');
        navDash.classList.remove('active'); navSchedules.classList.remove('active'); navAdmin.classList.add('active');
        
        // Simple admin view placeholder if it doesn't have content
        if(adminView.innerHTML.trim() === '') {
            adminView.innerHTML = `
                <div class="dash-header">
                    <div class="dash-greeting"><h2>ADMINISTRATION CONTROLS</h2><p>Restricted Access Level</p></div>
                </div>
                <div class="glass-panel" style="max-width:100%; border:1px solid var(--accent-orchid);">
                    <p style="color:#fff;">Admin panel initialized. System modules can be managed here.</p>
                </div>
            `;
        }
    };

    generateBtn.onclick = generateRotation;
    pdfBtn.onclick = () => window.print();

    // Login Form
    document.getElementById('directLoginForm').onsubmit = (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value.trim();
        const pass = document.getElementById('loginPass').value.trim();
        const racers = JSON.parse(localStorage.getItem('nfs_racers') || '[]');
        const user = racers.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === pass);
        if (user) {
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
