@echo off
echo ======================================
echo   NETTOYAGE ET DÉMARRAGE SPRING BOOT
echo ======================================

echo 1. Arrêt de tous les processus Java...
taskkill /f /im java.exe >nul 2>&1

echo 2. Nettoyage du port 9091...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :9091') do (
    echo Suppression processus PID: %%a
    taskkill /f /pid %%a >nul 2>&1
)

echo 3. Attente de 3 secondes...
timeout /t 3 /nobreak >nul

echo 4. Nettoyage Maven...
call mvn clean >nul 2>&1

echo 5. Démarrage Spring Boot sur le port 9091...
echo ✅ URL: http://localhost:9091
echo ✅ API: http://localhost:9091/api/users
echo ======================================

call mvn spring-boot:run

pause