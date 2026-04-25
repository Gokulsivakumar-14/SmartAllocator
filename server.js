const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// Create connection to MySQL
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'gokul@2006'
});

// Connect and initialize database and tables
db.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('Connected to MySQL server');

    // Create database if not exists
    db.query("CREATE DATABASE IF NOT EXISTS smart_allocator", (err, result) => {
        if (err) throw err;
        console.log("Database created or already exists");

        // Use the database
        db.query("USE smart_allocator", (err, result) => {
            if (err) throw err;
            console.log("Using smart_allocator database");

            // Create resources table
            const createResourcesTable = `
                CREATE TABLE IF NOT EXISTS resources (
                    id VARCHAR(20) PRIMARY KEY,
                    name VARCHAR(100),
                    type VARCHAR(50),
                    capacity INT,
                    priority VARCHAR(20),
                    time INT
                )
            `;
            db.query(createResourcesTable, (err, result) => {
                if (err) throw err;
                console.log("Resources table ready");
            });

            // Create tasks table
            const createTasksTable = `
                CREATE TABLE IF NOT EXISTS tasks (
                    id VARCHAR(20) PRIMARY KEY,
                    name VARCHAR(100),
                    required INT,
                    status VARCHAR(50),
                    resource VARCHAR(20),
                    burstTime INT
                )
            `;
            db.query(createTasksTable, (err, result) => {
                if (err) throw err;
                console.log("Tasks table ready");
            });

            // Create history_logs table
            const createHistoryTable = `
                CREATE TABLE IF NOT EXISTS history_logs (
                    id VARCHAR(20) PRIMARY KEY,
                    task VARCHAR(100),
                    resource VARCHAR(100),
                    algo VARCHAR(50),
                    time VARCHAR(50),
                    status VARCHAR(50)
                )
            `;
            db.query(createHistoryTable, (err, result) => {
                if (err) throw err;
                console.log("History_logs table ready");

                // Initialize dummy data if empty
                checkAndInitDummyData();
            });
        });
    });
});

function checkAndInitDummyData() {
    db.query("SELECT COUNT(*) AS count FROM resources", (err, result) => {
        if (err) throw err;
        if (result[0].count === 0) {
            const initialResources = [
                ['R1', 'Server Alpha', 'CPU', 32, 'High', 100],
                ['R2', 'DB Node 1', 'Storage', 512, 'Medium', 50],
                ['R3', 'GPU Cluster', 'GPU', 16, 'Low', 200]
            ];
            db.query("INSERT INTO resources (id, name, type, capacity, priority, time) VALUES ?", [initialResources], (err) => {
                if (err) throw err;
            });

            const initialTasks = [
                ['T1', 'Data Pipeline', 16, 'Running', 'R1', 120],
                ['T2', 'Model Training', 8, 'Pending', null, 300],
                ['T3', 'Log Archiving', 100, 'Completed', 'R2', 45]
            ];
            db.query("INSERT INTO tasks (id, name, required, status, resource, burstTime) VALUES ?", [initialTasks], (err) => {
                if (err) throw err;
            });

            const initialLogs = [
                ['L-101', 'Web Service Request', 'Server Alpha', 'FCFS', '10:42 AM', 'Completed'],
                ['L-102', 'Data Pipeline', 'Server Alpha', 'Greedy', '11:05 AM', 'Running']
            ];
            db.query("INSERT INTO history_logs (id, task, resource, algo, time, status) VALUES ?", [initialLogs], (err) => {
                if (err) throw err;
            });
        }
    });
}

// --- API ROUTES ---

// RESOURCES
app.get('/api/resources', (req, res) => {
    db.query("SELECT * FROM resources", (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/resources', (req, res) => {
    const { id, name, type, capacity, priority, time } = req.body;
    db.query("INSERT INTO resources (id, name, type, capacity, priority, time) VALUES (?, ?, ?, ?, ?, ?)",
        [id, name, type, capacity, priority, time], (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: "Resource added successfully" });
        });
});

// TASKS
app.get('/api/tasks', (req, res) => {
    db.query("SELECT * FROM tasks", (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/tasks', (req, res) => {
    const { id, name, required, status, resource, burstTime } = req.body;
    db.query("INSERT INTO tasks (id, name, required, status, resource, burstTime) VALUES (?, ?, ?, ?, ?, ?)",
        [id, name, required, status, resource, burstTime], (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: "Task added successfully" });
        });
});

// HISTORY LOGS
app.get('/api/logs', (req, res) => {
    db.query("SELECT * FROM history_logs ORDER BY time DESC", (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/logs', (req, res) => {
    const { id, task, resource, algo, time, status } = req.body;
    db.query("INSERT INTO history_logs (id, task, resource, algo, time, status) VALUES (?, ?, ?, ?, ?, ?)",
        [id, task, resource, algo, time, status], (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: "Log added successfully" });
        });
});


app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
