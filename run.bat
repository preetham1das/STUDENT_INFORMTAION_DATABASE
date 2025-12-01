@echo off
REM Student Information Store - Windows Batch Script
REM This script starts the Next.js development server

color 0A
title Student Information Store - Dev Server
echo.
echo ========================================
echo    Student Information Store
echo    Development Server Startup
echo ========================================
echo.

REM Navigate to project directory
cd /d "e:\c peogram\student information store (c++)\student"

if errorlevel 1 (
    echo ERROR: Cannot find project directory
    echo Path: e:\c peogram\student information store (c++)\student
    pause
    exit /b 1
)

REM Set environment variables
set NODE_OPTIONS=--max-old-space-size=4096

echo [INFO] Starting Next.js Development Server...
echo [INFO] This may take 30-60 seconds on first run
echo.
echo [INFO] Project: Student Information Store
echo [INFO] Frontend URL: http://localhost:3000
echo [INFO] Data File: app/bakend/students.txt
echo.

REM Start npm dev server
npm run dev

REM If npm run dev exits, show error
echo.
echo ERROR: Development server crashed!
echo Please check the error messages above.
pause
