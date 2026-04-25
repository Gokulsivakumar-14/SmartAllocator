document.addEventListener('DOMContentLoaded', () => {
    // --- STATE MANAGEMENT ---
    let resources = [];
    let tasks = [];
    let historyLogs = [];

    const API_URL = 'http://localhost:3000/api';

    async function fetchInitialData() {
        try {
            const resData = await fetch(`${API_URL}/resources`).then(res => res.json());
            const tasksData = await fetch(`${API_URL}/tasks`).then(res => res.json());
            const logsData = await fetch(`${API_URL}/logs`).then(res => res.json());
            
            resources = resData;
            tasks = tasksData;
            historyLogs = logsData;
            
            initDashboard();
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    }

    // --- UI NAVIGATION ---
    const getStartedBtn = document.getElementById('get-started-btn');
    const landingPage = document.getElementById('landing-page');
    const appContainer = document.getElementById('app-container');
    const navItems = document.querySelectorAll('.nav-item');
    const pageSections = document.querySelectorAll('.page-section');
    const pageTitleText = document.getElementById('current-page-title');
    const pageSubtitleText = document.getElementById('current-page-subtitle');

    // Page titles mapping
    const pageMeta = {
        'dashboard': { title: 'Dashboard Overview', subtitle: 'Real-time system allocation metrics' },
        'resources': { title: 'Resource Management', subtitle: 'Add and monitor system resources' },
        'tasks': { title: 'Task Allocation', subtitle: 'Assign tasks to dynamic resources' },
        'simulation': { title: 'OS Scheduling Simulation', subtitle: 'Visualize algorithmic scheduling' },
        'analytics': { title: 'System Analytics', subtitle: 'Charts and machine learning insights' },
        'history': { title: 'Allocation History', subtitle: 'System logs and past executions' }
    };

    getStartedBtn.addEventListener('click', () => {
        landingPage.classList.remove('active');
        setTimeout(() => {
            landingPage.style.display = 'none';
            appContainer.classList.remove('hidden');
            fetchInitialData(); // Load data on entry
        }, 500);
    });

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            // Remove active from all nav items
            navItems.forEach(nav => nav.classList.remove('active'));
            // Add active to clicked nav item
            item.classList.add('active');

            const targetId = item.getAttribute('data-target');
            
            // Hide all sections
            pageSections.forEach(sec => sec.classList.add('hidden'));
            // Show target section
            document.getElementById(targetId).classList.remove('hidden');

            // Update titles
            if(pageMeta[targetId]) {
                pageTitleText.textContent = pageMeta[targetId].title;
                pageSubtitleText.textContent = pageMeta[targetId].subtitle;
            }

            // Specific page initializers
            if(targetId === 'analytics') initCharts();
            if(targetId === 'resources') renderResourcesTable();
            if(targetId === 'tasks') renderTaskAllocation();
            if(targetId === 'history') renderHistory();
        });
    });

    // --- DASHBOARD INIT ---
    function initDashboard() {
        document.getElementById('stat-total-res').textContent = resources.length;
        document.getElementById('stat-allocated').textContent = tasks.filter(t => t.status === 'Running' || t.status === 'Completed').length;
        document.getElementById('stat-available').textContent = resources.length - tasks.filter(t => t.status === 'Running').length;
        
        renderDashboardTasks();
        initMiniChart();
    }

    function renderDashboardTasks() {
        const list = document.getElementById('dashboard-task-list');
        list.innerHTML = '';
        tasks.slice(0, 4).forEach(t => {
            const li = document.createElement('li');
            li.className = 'task-item';
            
            let statusClass = 'status-pending';
            if(t.status === 'Running') statusClass = 'status-running';
            if(t.status === 'Completed') statusClass = 'status-completed';

            li.innerHTML = `
                <div class="task-info-main">
                    <h4>${t.name}</h4>
                    <p>Required Capacity: ${t.required} units</p>
                </div>
                <div class="task-status ${statusClass}">${t.status}</div>
            `;
            list.appendChild(li);
        });
    }

    // --- CHARTS (Chart.js) ---
    let myUtilChart, usageChart, effChart, idleChart;

    function initMiniChart() {
        const ctx = document.getElementById('dashboardUtilizationChart');
        if(!ctx) return;
        if(myUtilChart) myUtilChart.destroy();

        myUtilChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['10AM', '11AM', '12PM', '1PM', '2PM', '3PM'],
                datasets: [{
                    label: 'CPU Utilization %',
                    data: [45, 59, 80, 81, 56, 65],
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });
    }

    function initCharts() {
        // Usage Doughnut
        if(usageChart) usageChart.destroy();
        usageChart = new Chart(document.getElementById('usageDoughnutChart'), {
            type: 'doughnut',
            data: {
                labels: ['CPU', 'Storage', 'GPU', 'Memory'],
                datasets: [{
                    data: [40, 20, 15, 25],
                    backgroundColor: ['#6366f1', '#a855f7', '#3b82f6', '#10b981']
                }]
            },
            options: { responsive: true, maintainAspectRatio: false, cutout: '70%'}
        });

        // Efficiency Line Chart
        if(effChart) effChart.destroy();
        effChart = new Chart(document.getElementById('efficiencyLineChart'), {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Greedy Alg.',
                    data: [82, 85, 88, 86, 92, 94, 96],
                    borderColor: '#10b981', tension: 0.3
                }, {
                    label: 'FCFS',
                    data: [65, 70, 68, 60, 65, 70, 72],
                    borderColor: '#ef4444', tension: 0.3
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });

        // Idle Bar Chart
        if(idleChart) idleChart.destroy();
        idleChart = new Chart(document.getElementById('idleBarChart'), {
            type: 'bar',
            data: {
                labels: ['Server Alpha', 'DB Node 1', 'GPU Cluster', 'Cache Server'],
                datasets: [{
                    label: 'Exec Time',
                    data: [300, 450, 200, 150],
                    backgroundColor: '#6366f1'
                }, {
                    label: 'Idle Time',
                    data: [50, 120, 300, 50],
                    backgroundColor: '#cbd5e1'
                }]
            },
            options: { responsive: true, maintainAspectRatio: false, scales: { x: { stacked: true }, y: { stacked: true } } }
        });
    }

    // --- RESOURCES MODULE ---
    const resourceForm = document.getElementById('resource-form');
    const resTableBody = document.getElementById('resource-table-body');

    resourceForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const newRes = {
            id: 'R' + (resources.length + 1),
            name: document.getElementById('res-name').value,
            type: document.getElementById('res-type').value,
            capacity: document.getElementById('res-size').value,
            priority: document.getElementById('res-priority').value,
            time: document.getElementById('res-time').value
        };

        try {
            await fetch(`${API_URL}/resources`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newRes)
            });
            resources.push(newRes);
            resourceForm.reset();
            renderResourcesTable();
            initDashboard(); // Update stats
        } catch (error) {
            console.error("Error adding resource:", error);
        }
    });

    function renderResourcesTable() {
        resTableBody.innerHTML = '';
        resources.forEach(r => {
            resTableBody.innerHTML += `
                <tr>
                    <td><strong>${r.name}</strong> <span style="color:#64748b; font-size:0.8rem">(${r.id})</span></td>
                    <td><span class="feature-badge" style="display:inline-block; padding: 4px 8px; font-size: 0.8rem; background:transparent"> ${r.type}</span></td>
                    <td>${r.capacity} Units</td>
                    <td>${r.priority}</td>
                    <td><button class="btn-secondary" style="padding: 4px 8px; font-size: 0.8rem;">Edit</button></td>
                </tr>
            `;
        });
    }

    // --- TASK ALLOCATION MODULE ---
    const allocForm = document.getElementById('allocation-form');
    
    function renderTaskAllocation() {
        const select = document.getElementById('task-resource');
        select.innerHTML = '<option value="" disabled selected>Select an available resource</option>';
        resources.forEach(r => {
            select.innerHTML += `<option value="${r.id}">${r.name} (${r.type} - ${r.capacity} Units)</option>`;
        });

        const container = document.getElementById('allocation-cards-container');
        container.innerHTML = '';
        
        const allocated = tasks.filter(t => t.resource !== null);
        allocated.forEach(t => {
            const r = resources.find(res => res.id === t.resource);
            const rName = r ? r.name : 'Unknown';
            container.innerHTML += `
                <div class="alloc-card">
                    <div class="res-info">
                        <span>Task</span>
                        <strong>${t.name}</strong>
                    </div>
                    <div class="alloc-path">
                        <i class="fa-solid fa-arrow-right-arrow-left"></i>
                    </div>
                    <div class="res-info" style="text-align: right;">
                        <span>Resource</span>
                        <strong>${rName}</strong>
                    </div>
                </div>
            `;
        });
    }

    allocForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const tName = document.getElementById('task-name').value;
        const tCap = document.getElementById('task-capacity').value;
        const rId = document.getElementById('task-resource').value;

        const newTask = {
            id: 'T' + (tasks.length + 1),
            name: tName,
            required: tCap,
            status: 'Running',
            resource: rId,
            burstTime: Math.floor(Math.random() * 200) + 50
        };

        const newLog = {
            id: 'L-' + (Math.floor(Math.random() * 900) + 100),
            task: tName,
            resource: resources.find(r=>r.id===rId).name,
            algo: 'Manual',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: 'Running'
        };

        try {
            await fetch(`${API_URL}/tasks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newTask)
            });
            await fetch(`${API_URL}/logs`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newLog)
            });

            tasks.push(newTask);
            historyLogs.unshift(newLog);

            allocForm.reset();
            renderTaskAllocation();
            initDashboard();
        } catch (error) {
            console.error("Error allocating task:", error);
        }
    });

    // --- SIMULATION MODULE (OS SCHEDULING & GREEDY) ---
    const runSimBtn = document.getElementById('run-sim-btn');
    const simTimeline = document.getElementById('simulation-timeline');
    const simResults = document.getElementById('sim-results');
    const simTableBody = document.getElementById('sim-table-body');
    const simTableFoot = document.getElementById('sim-table-foot');
    const algoSelect = document.getElementById('algorithm-select');

    runSimBtn.addEventListener('click', () => {
        const algo = algoSelect.value;
        
        simTimeline.innerHTML = '<div class="timeline-placeholder">Simulating...</div>';
        simResults.classList.add('hidden');

        setTimeout(() => {
            runAlgorithm(algo);
        }, 800);
    });

    function runAlgorithm(type) {
        // Mocking Data for simulation
        let simTasks = [
            { id: 'P1', burst: 24, wait: 0, turn: 0, priority: 3 },
            { id: 'P2', burst: 3, wait: 0, turn: 0, priority: 1 },
            { id: 'P3', burst: 3, wait: 0, turn: 0, priority: 4 },
            { id: 'P4', burst: 12, wait: 0, turn: 0, priority: 2 }
        ];

        if(type === 'sjf') {
            simTasks.sort((a,b) => a.burst - b.burst);
        } else if (type === 'priority') {
            simTasks.sort((a,b) => a.priority - b.priority);
        } else if (type === 'greedy') {
            // Greedy: mock shortest burst with some pseudo optimization logic
            simTasks.sort((a,b) => a.burst - b.burst);
            // Just for visual effect in timeline, we will add an "idle" gap reduction
        }
        // FCFS keeps original order

        let currentTime = 0;
        let totalWait = 0;
        let totalTurn = 0;
        let timelineHTML = '';

        const colors = ['algo-block-1', 'algo-block-2', 'algo-block-3', 'algo-block-4'];

        simTasks.forEach((p, index) => {
            p.wait = currentTime;
            p.turn = p.wait + p.burst;
            totalWait += p.wait;
            totalTurn += p.turn;

            // Generate timeline blocks based on burst fraction
            const widthPct = (p.burst / 42) * 100; // 42 is total mock burst
            timelineHTML += `
                <div class="timeline-block ${colors[index % 4]}" style="width: ${widthPct}%;">
                    ${p.id}
                    <span class="time-label">${p.turn}</span>
                </div>
            `;
            currentTime += p.burst;
        });

        // Add 0 label at start
        simTimeline.innerHTML = `
            <div style="position:absolute; left:0; bottom:-20px; font-size:0.75rem; color:#64748b; margin-left: 4px;">0</div>
            ${timelineHTML}
        `;

        // Render table
        simTableBody.innerHTML = '';
        simTasks.forEach(p => {
            simTableBody.innerHTML += `
                <tr>
                    <td>${p.id}</td>
                    <td>${p.burst} ms</td>
                    <td>${p.wait} ms</td>
                    <td>${p.turn} ms</td>
                </tr>
            `;
        });

        simTableFoot.innerHTML = `
            <tr>
                <td colspan="2" style="text-align:right"><strong>Average:</strong></td>
                <td><strong>${(totalWait/simTasks.length).toFixed(2)} ms</strong></td>
                <td><strong>${(totalTurn/simTasks.length).toFixed(2)} ms</strong></td>
            </tr>
        `;

        simResults.classList.remove('hidden');
    }

    // --- LOGS / HISTORY ---
    function renderHistory() {
        const body = document.getElementById('history-table-body');
        body.innerHTML = '';
        historyLogs.forEach(l => {
            let badge = l.status === 'Completed' ? 'bg-green' : 'bg-blue';
            body.innerHTML += `
                <tr>
                    <td><span style="font-family:monospace; color:#64748b">${l.id}</span></td>
                    <td><strong>${l.task}</strong></td>
                    <td>${l.resource}</td>
                    <td><span class="feature-badge" style="display:inline-block; padding: 2px 8px; font-size: 0.75rem; background:transparent">${l.algo}</span></td>
                    <td>${l.time}</td>
                    <td><span class="task-status ${badge}">${l.status}</span></td>
                </tr>
            `;
        });
    }
});
