@echo off
where mvn >nul 2>nul
if errorlevel 1 (
  echo Maven was not found. Import the project into Eclipse using Maven Existing Projects, or install Maven and add it to PATH.
  pause
  exit /b 1
)
echo Starting Bus Travel Booking Management System with the default embedded H2 database...
mvn spring-boot:run
