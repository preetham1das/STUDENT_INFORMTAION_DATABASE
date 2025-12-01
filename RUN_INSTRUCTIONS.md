# How to Run the Student Information Store Application

## Prerequisites
- Node.js installed (v16+)
- Git Bash or PowerShell/CMD

## Step-by-Step Instructions

### Method 1: Quick Start (Recommended)

#### Option A: Using PowerShell
```powershell
# Navigate to project directory
cd "e:\c peogram\student information store (c++)\student"

# Set environment variable for memory
$env:NODE_OPTIONS = "--max-old-space-size=4096"

# Run the development server
npm run dev
```

#### Option B: Using CMD
```cmd
@echo off
cd "e:\c peogram\student information store (c++)\student"
set NODE_OPTIONS=--max-old-space-size=4096
npm run dev
```

### Step 2: Open Browser
1. Wait for the message: `✓ Ready in XXXms`
2. Open your browser to: **http://localhost:3000**

---

## Full Command Breakdown

### Terminal 1: Start the Frontend
```powershell
# PowerShell
cd "e:\c peogram\student information store (c++)\student"
npm run dev

# This will show:
# ✓ Next.js 16.0.5
# - Local: http://localhost:3000
```

### Terminal 2 (Optional): Start the C++ Backend
```powershell
# Only if you want to use the C++ backend instead of Next.js API
cd "e:\c peogram\student information store (c++)\student\app\bakend"
.\server.exe

# This will show:
# Server starting on http://0.0.0.0:5000
```

---

## Complete Working Commands

### All-in-One Commands (Copy & Paste)

**For PowerShell:**
```powershell
$env:NODE_OPTIONS = "--max-old-space-size=4096"; cd "e:\c peogram\student information store (c++)\student"; npm run dev
```

**For CMD:**
```cmd
set NODE_OPTIONS=--max-old-space-size=4096 && cd "e:\c peogram\student information store (c++)\student" && npm run dev
```

---

## What Each Command Does

| Command | Purpose |
|---------|---------|
| `cd "path"` | Navigate to project folder |
| `npm run dev` | Start Next.js development server on port 3000 |
| `npm install` | Install dependencies (if needed) |
| `npm run build` | Build for production |
| `npm start` | Run production build |

---

## File Structure Explanation

```
student/
├── app/
│   ├── page.js                    ← Frontend UI (React)
│   ├── api/
│   │   └── students/
│   │       ├── route.js           ← GET/POST API endpoints
│   │       └── [roll]/route.js    ← DELETE API endpoint
│   └── bakend/
│       ├── server.cpp             ← C++ backend (optional)
│       ├── server.exe             ← Compiled C++ executable
│       └── students.txt           ← Data file (auto-created)
├── package.json                   ← Project configuration
└── node_modules/                  ← Dependencies
```

---

## Quick Test Flow

1. **Start server**: `npm run dev`
2. **Open browser**: http://localhost:3000
3. **Add student**: 
   - Name: John
   - Roll: 101
   - Grade: A
   - Click "Add Student"
4. **View details**: Click "Students details" button
5. **Verify persistence**: Refresh page (F5) - student still there!

---

## Troubleshooting

### Port 3000 Already in Use
```powershell
# Kill the process using port 3000
Get-Process | Where-Object { $_.Port -eq 3000 } | Stop-Process -Force

# Or restart your computer
```

### npm command not found
```powershell
# Reinstall Node.js or add to PATH
# Then try:
"C:\Program Files\nodejs\npm.exe" run dev
```

### PowerShell Execution Policy Error
```powershell
# Run PowerShell as Administrator, then:
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Students.txt not found
- It's automatically created in: `app/bakend/students.txt`
- Happens on first "Add Student"
- Stores data in format: `name roll grade`

---

## Important Notes

✅ **Frontend**: Uses Next.js API routes (no external backend needed)
✅ **Data Storage**: Saved in `students.txt` file
✅ **Default Port**: 3000 for frontend
✅ **Auto-Reload**: Changes detected automatically (Fast Refresh)
✅ **Console Logs**: Check browser F12 console for debugging

---

## To Stop the Server
Press: **Ctrl + C** in the terminal

---

## Production Build (Optional)

```powershell
# Build for production
npm run build

# Start production server
npm start
```

