@echo off
REM Script de démarrage rapide pour Docker (Windows)
REM Usage: docker-start.bat

echo 🚀 Démarrage des services AeroSmart avec Docker...

REM Vérifier si le fichier .env existe
if not exist .env (
    echo ⚠️  Le fichier .env n'existe pas!
    echo 📝 Création du fichier .env à partir de .env.example...
    if exist .env.example (
        copy .env.example .env
        echo ✅ Fichier .env créé. Veuillez le modifier avec vos configurations.
        pause
        exit /b 1
    ) else (
        echo ❌ Le fichier .env.example n'existe pas!
        pause
        exit /b 1
    )
)

REM Construire et démarrer les services
echo 🔨 Construction des images Docker...
docker-compose build

echo 🚀 Démarrage des conteneurs...
docker-compose up -d

echo ⏳ Attente du démarrage des services...
timeout /t 10 /nobreak >nul

REM Vérifier l'état des services
echo 📊 État des services:
docker-compose ps

echo.
echo ✅ Services démarrés!
echo.
echo 🌐 Accès aux services:
echo    - Frontend: http://localhost:3000
echo    - Service Booking API: http://localhost:5000/api
echo    - Service Passager API: http://localhost:9090/passenger
echo.
echo 📝 Pour voir les logs: docker-compose logs -f
echo 🛑 Pour arrêter: docker-compose down
pause

