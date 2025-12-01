import fs from 'fs';
import path from 'path';

const STUDENTS_FILE = path.join(process.cwd(), 'app', 'bakend', 'students.txt');

function ensureDir() {
  const dir = path.dirname(STUDENTS_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function loadStudents() {
  try {
    ensureDir();
    if (!fs.existsSync(STUDENTS_FILE)) return [];
    const content = fs.readFileSync(STUDENTS_FILE, 'utf-8').trim();
    if (!content) return [];

    const lines = content.split('\n');
    const students = [];
    for (const line of lines) {
      if (!line || !line.trim()) continue;
      const trimmed = line.trim();
      
      if (trimmed.includes('|')) {
        const parts = trimmed.split('|').map(p => p.trim());
        if (parts.length < 3) continue;
        const name = parts[0];
        const roll = parseInt(parts[1], 10);
        const grade = parts[2];
        if (isNaN(roll)) continue;
        students.push({ name, roll, grade });
        continue;
      }

      
      const lastSpace = trimmed.lastIndexOf(' ');
      if (lastSpace === -1) continue;
      const grade = trimmed.substring(lastSpace + 1);
      const rest = trimmed.substring(0, lastSpace).trim();
      const secondLast = rest.lastIndexOf(' ');
      if (secondLast === -1) continue;
      const rollStr = rest.substring(secondLast + 1);
      const name = rest.substring(0, secondLast).trim();
      const roll = parseInt(rollStr, 10);
      if (isNaN(roll)) continue;
      students.push({ name, roll, grade });
    }
    return students;
  } catch (err) {
    console.error('Error loading students:', err);
    return [];
  }
}

function saveStudents(data) {
  try {
    ensureDir();
    
    const content = data.map(s => `${s.name} ${s.roll} ${s.grade}`).join('\n');
    fs.writeFileSync(STUDENTS_FILE, content, 'utf-8');
  } catch (err) {
    console.error('Error saving students:', err);
  }
}

export async function GET() {
  try {
    const students = loadStudents();
    return new Response(JSON.stringify(students), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    console.error('Error in GET /api/students:', err);
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const name = (body.name || '').toString().trim();
    const roll = parseInt(body.roll, 10);
    const grade = (body.grade || '').toString().trim();

    if (!name || isNaN(roll) || !grade) {
      return new Response(JSON.stringify({ error: 'Invalid student data' }), { status: 400 });
    }

    const students = loadStudents();
    
    const exists = students.some(s => s.roll === roll);
    if (exists) {
      return new Response(JSON.stringify({ error: 'Roll number already exists' }), { status: 409 });
    }

    students.push({ name, roll, grade });
    saveStudents(students);
    console.log('✅ Student added:', { name, roll, grade });

    return new Response(JSON.stringify(students), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    console.error('Error in POST /api/students:', err);
    return new Response(JSON.stringify({ error: err.message }), { status: 400 });
  }
}
