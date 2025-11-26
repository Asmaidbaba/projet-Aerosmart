@echo off
echo =================================
echo  DÉMARRAGE FORCÉ PORT 9090
echo =================================

echo 1. NETTOYAGE COMPLET...
taskkill /f /im java.exe >nul 2>&1
taskkill /f /im javaw.exe >nul 2>&1

echo 2. NETTOYAGE PORT 9090...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :9090') do (
    echo   Suppression PID: %%a
    taskkill /f /pid %%a >nul 2>&1
)

echo 3. NETTOYAGE MAVEN...
call mvn clean >nul 2>&1

echo 4. ATTENTE 5 SECONDES...
timeout /t 5 /nobreak >nul

echo 5. DÉMARRAGE SPRING BOOT...
echo ✅ URL: http://localhost:9090
echo ✅ API: http://localhost:9090/api/users
echo =================================

call mvn spring-boot:run

pause