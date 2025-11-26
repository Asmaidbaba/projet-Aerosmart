# Guide Docker - AeroSmart

Ce guide explique comment utiliser Docker pour déployer l'application AeroSmart avec tous ses microservices.

## Architecture Docker

L'application est composée de 3 services conteneurisés :

1. **booking-service** (Flask) - Port 5000
2. **passenger-service** (Spring Boot) - Port 9090
3. **frontend** (React + Nginx) - Port 3000

## Prérequis

- Docker Desktop installé (Windows/Mac) ou Docker Engine + Docker Compose (Linux)
- Docker version 20.10 ou supérieure
- Docker Compose version 2.0 ou supérieure

## Configuration

### 1. Créer le fichier .env

Copiez le fichier `.env.example` et créez un fichier `.env` à la racine du projet :

```bash
cp .env.example .env
```

Éditez le fichier `.env` et remplissez les valeurs :

```env
# Configuration de la base de données Booking
DB_HOST=your-db-host
DB_PORT=28391
DB_USER=your-db-user
DB_PASSWORD=your-db-password
DB_NAME=your-db-name

# Configuration de la base de données Passager
PASSENGER_DB_URL=jdbc:mysql://your-db-host:28391/your-db-name?sslMode=REQUIRED&useSSL=true&requireSSL=true&serverTimezone=UTC&allowPublicKeyRetrieval=true
PASSENGER_DB_USER=your-db-user
PASSENGER_DB_PASSWORD=your-db-password

# Clés secrètes
SECRET_KEY=your-secret-key-here
JWT_SECRET_KEY=your-jwt-secret-key-here
```

## Démarrage rapide

### Windows
```bash
docker-start.bat
```

### Linux/Mac
```bash
chmod +x docker-start.sh
./docker-start.sh
```

Les scripts vont automatiquement :
- Vérifier la présence du fichier `.env`
- Construire les images Docker
- Démarrer tous les services
- Afficher l'état des services

## Commandes Docker

### Démarrer tous les services

```bash
docker-compose up -d
```

Cette commande va :
- Construire les images Docker pour chaque service
- Démarrer tous les conteneurs en arrière-plan
- Créer un réseau Docker pour la communication inter-conteneurs

### Voir les logs

```bash
# Tous les services
docker-compose logs -f

# Un service spécifique
docker-compose logs -f booking-service
docker-compose logs -f passenger-service
docker-compose logs -f frontend
```

### Arrêter les services

```bash
docker-compose down
```

### Arrêter et supprimer les volumes

```bash
docker-compose down -v
```

### Reconstruire les images

```bash
# Reconstruire toutes les images
docker-compose build

# Reconstruire un service spécifique
docker-compose build booking-service

# Reconstruire et redémarrer
docker-compose up -d --build
```

### Vérifier l'état des services

```bash
docker-compose ps
```

## Accès aux services

Une fois les services démarrés, vous pouvez accéder à :

- **Frontend** : http://localhost:3000
- **Service Booking API** : http://localhost:5000/api
- **Service Passager API** : http://localhost:9090/passenger

## Health Checks

Chaque service a un health check configuré :

- **Booking Service** : `GET http://localhost:5000/api/health`
- **Passenger Service** : `GET http://localhost:9090/passenger/test`

Vous pouvez vérifier l'état des services avec :

```bash
docker-compose ps
```

## Développement

### Mode développement avec hot-reload

Pour le développement avec hot-reload, utilisez le fichier `docker-compose.dev.yml` :

```bash
docker-compose -f docker-compose.dev.yml up -d
```

Ce fichier monte les volumes pour permettre le hot-reload :
- Les modifications dans le code sont immédiatement reflétées dans les conteneurs
- Pas besoin de reconstruire les images à chaque modification

### Accéder aux conteneurs

```bash
# Accéder au shell d'un conteneur
docker-compose exec booking-service bash
docker-compose exec passenger-service sh
docker-compose exec frontend sh
```

## Build individuel des services

### Service Booking (Flask)

```bash
cd booking_services
docker build -t aerosmart-booking:latest .
docker run -p 5000:5000 --env-file ../.env aerosmart-booking:latest
```

### Service Passager (Spring Boot)

```bash
cd passager-service/aerosmart-backend
docker build -t aerosmart-passenger:latest .
docker run -p 9090:9090 --env-file ../../.env aerosmart-passenger:latest
```

### Frontend (React)

```bash
cd AeroSmart-Front-End
docker build -t aerosmart-frontend:latest .
docker run -p 3000:80 aerosmart-frontend:latest
```

## Dépannage

### Les services ne démarrent pas

1. Vérifiez les logs : `docker-compose logs`
2. Vérifiez que les ports ne sont pas déjà utilisés
3. Vérifiez la configuration dans `.env`

### Erreur de connexion à la base de données

1. Vérifiez que les variables d'environnement dans `.env` sont correctes
2. Vérifiez que la base de données est accessible depuis le conteneur
3. Pour les bases de données externes (Aiven), vérifiez les paramètres SSL

### Le frontend ne peut pas communiquer avec les APIs

1. Vérifiez que tous les services sont démarrés : `docker-compose ps`
2. Vérifiez la configuration Nginx dans `AeroSmart-Front-End/nginx.conf`
3. Vérifiez les logs du frontend : `docker-compose logs frontend`

### Nettoyer complètement

```bash
# Arrêter et supprimer tous les conteneurs, réseaux et volumes
docker-compose down -v

# Supprimer les images
docker-compose rm -f

# Nettoyer les images non utilisées
docker system prune -a
```

## Production

Pour la production, considérez :

1. **Sécurité** :
   - Utilisez des secrets Docker au lieu de `.env`
   - Configurez HTTPS avec un reverse proxy (Traefik, Nginx)
   - Limitez les ressources avec `deploy.resources`

2. **Performance** :
   - Utilisez des images optimisées (multi-stage builds)
   - Configurez des health checks
   - Utilisez des volumes pour les données persistantes

3. **Monitoring** :
   - Ajoutez des outils de monitoring (Prometheus, Grafana)
   - Configurez des alertes
   - Utilisez des logs centralisés (ELK Stack)

## Structure des Dockerfiles

### Booking Service (Flask)
- Base : `python:3.11-slim`
- Installe les dépendances système pour MySQL
- Expose le port 5000

### Passenger Service (Spring Boot)
- Build multi-stage avec Maven
- Runtime : `eclipse-temurin:17-jre-alpine`
- Expose le port 9090

### Frontend (React)
- Build multi-stage avec Node.js
- Serve avec Nginx Alpine
- Configuration proxy pour les APIs
- Expose le port 80 (mappé sur 3000)

## Réseau Docker

Tous les services communiquent via le réseau `aerosmart-network` :

- `booking-service` → `http://booking-service:5000`
- `passenger-service` → `http://passenger-service:9090`
- `frontend` → `http://frontend:80`

Le frontend utilise Nginx comme reverse proxy pour router les requêtes vers les services backend.

## Support

Pour plus d'informations, consultez :
- [Documentation Docker](https://docs.docker.com/)
- [Documentation Docker Compose](https://docs.docker.com/compose/)
- [FLUX_MICROSERVICES.md](./FLUX_MICROSERVICES.md) pour le flux d'intégration

