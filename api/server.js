const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 5000;
const STUDENTS_FILE = path.join(__dirname, '../app/bakend/students.txt');

let students = [];

// Load students from file
function loadStudents() {
    try {
        if (fs.existsSync(STUDENTS_FILE)) {
            const content = fs.readFileSync(STUDENTS_FILE, 'utf-8');
            students = content.trim().split('\n').map(line => {
                if (!line) return null;
                const [name, roll, grade] = line.split(' ');
                return { name, roll: parseInt(roll), grade };
            }).filter(s => s !== null);
        }
    } catch (err) {
        console.error('Error loading students:', err);
    }
}

// Save students to file
function saveStudents() {
    try {
        const content = students.map(s => `${s.name} ${s.roll} ${s.grade}`).join('\n');
        fs.writeFileSync(STUDENTS_FILE, content, 'utf-8');
    } catch (err) {
        console.error('Error saving students:', err);
    }
}

// CORS headers
function setCORS(res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Content-Type', 'application/json');
}

// Create HTTP server
const server = http.createServer((req, res) => {
    setCORS(res);

    // Handle OPTIONS
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    // GET /students
    if (req.method === 'GET' && req.url === '/students') {
        console.log('GET /students');
        res.writeHead(200);
        res.end(JSON.stringify(students));
        return;
    }

    // POST /add
    if (req.method === 'POST' && req.url === '/add') {
        console.log('POST /add');
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                const student = {
                    name: data.name,
                    roll: data.roll,
                    grade: data.grade
                };
                students.push(student);
                saveStudents();
                res.writeHead(200);
                res.end(JSON.stringify({ status: 'success' }));
            } catch (err) {
                console.error('Error:', err);
                res.writeHead(400);
                res.end(JSON.stringify({ status: 'error', message: err.message }));
            }
        });
        return;
    }

    // DELETE /delete/{roll}
    const deleteMatch = req.url.match(/^\/delete\/(\d+)$/);
    if (req.method === 'DELETE' && deleteMatch) {
        const roll = parseInt(deleteMatch[1]);
        console.log('DELETE /delete/' + roll);

        const initial_length = students.length;
        students = students.filter(s => s.roll !== roll);

        if (students.length < initial_length) {
            saveStudents();
            res.writeHead(200);
            res.end(JSON.stringify({ status: 'success' }));
        } else {
            res.writeHead(404);
            res.end(JSON.stringify({ status: 'error', message: 'Not found' }));
        }
        return;
    }

    // Not found
    res.writeHead(404);
    res.end(JSON.stringify({ status: 'error', message: 'Not found' }));
});

// Load students and start server
loadStudents();
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
    console.log(`Students loaded: ${students.length}`);
});
