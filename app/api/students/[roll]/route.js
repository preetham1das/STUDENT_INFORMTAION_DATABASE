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
      // Support both pipe-delimited (name|roll|grade) and space-delimited (name roll grade)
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
    // Write each student as: name roll grade (name may contain spaces)
    const content = data.map(s => `${s.name} ${s.roll} ${s.grade}`).join('\n');
    fs.writeFileSync(STUDENTS_FILE, content, 'utf-8');
  } catch (err) {
    console.error('Error saving students:', err);
  }
}

export async function DELETE(request, context) {
  try {
    const params = await context.params;
    const rollStr = params?.roll;
    
    console.log('🗑️ DELETE request received');
    console.log('Params:', params);
    console.log('Roll string:', rollStr);
    
    if (!rollStr) {
      console.error('No roll parameter provided');
      return new Response(JSON.stringify({ error: 'No roll parameter' }), { status: 400 });
    }
    
    const roll = parseInt(rollStr);
    console.log('Parsed roll:', roll);
    
    if (isNaN(roll)) {
      console.error('Invalid roll number:', rollStr);
      return new Response(JSON.stringify({ error: 'Invalid roll number' }), { status: 400 });
    }
    
    const students = loadStudents();
    console.log('📋 Current students:', students);
    console.log('Looking for roll number:', roll);
    
    const initialLength = students.length;
    const filtered = students.filter(s => {
      const match = s.roll === roll;
      console.log(`Comparing ${s.roll} (type: ${typeof s.roll}) === ${roll} (type: ${typeof roll}) => ${match}`);
      return !match; // Keep all students EXCEPT the one with matching roll
    });
    
    console.log(`Before delete: ${initialLength} students, After: ${filtered.length} students`);
    
    if (filtered.length < initialLength) {
      saveStudents(filtered);
      console.log('✅ Student deleted successfully');
      return new Response(JSON.stringify(filtered), { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    } else {
      console.log('❌ Student not found:', roll);
      return new Response(JSON.stringify({ error: 'Student not found' }), { status: 404 });
    }
  } catch (err) {
    console.error('❌ Error in DELETE:', err.message);
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}
