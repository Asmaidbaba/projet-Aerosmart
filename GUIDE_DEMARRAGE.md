# 🚀 Guide de Démarrage - AeroSmart

Ce guide vous explique comment lancer le projet AeroSmart étape par étape.

## 📋 Prérequis

Avant de commencer, assurez-vous d'avoir installé :

1. **Docker Desktop** (Windows/Mac) ou **Docker Engine + Docker Compose** (Linux)
   - Version minimale : Docker 20.10+
   - Version minimale : Docker Compose 2.0+
   
2. **Git** (pour cloner le projet si nécessaire)

## 🔧 Configuration Initiale

### Étape 1 : Créer le fichier `.env`

Le projet nécessite un fichier `.env` à la racine du projet pour configurer les variables d'environnement.

**Option A : Copier depuis .env.example (recommandé)**

```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# Linux/Mac
cp .env.example .env
```

**Option B : Créer manuellement**

Créez un fichier `.env` à la racine du projet avec le contenu suivant :

```env
# Configuration de la base de données Booking (Aiven MySQL)
DB_HOST=aerosmart-mysql-37abc3a0-ilhamakarid2002-bc98.i.aivencloud.com
DB_PORT=28391
DB_USER=asma_idbaba
DB_PASSWORD=AVNS_SJf1uRySCVCG1perUYO
DB_NAME=aerosmart_shared_database

# Configuration de la base de données Passager (Spring Boot)
PASSENGER_DB_URL=jdbc:mysql://aerosmart-mysql-37abc3a0-ilhamakarid2002-bc98.i.aivencloud.com:28391/aerosmart_shared_database?sslMode=REQUIRED&useSSL=true&requireSSL=true&serverTimezone=UTC&allowPublicKeyRetrieval=true
PASSENGER_DB_USER=asma_idbaba
PASSENGER_DB_PASSWORD=AVNS_SJf1uRySCVCG1perUYO

# Clés secrètes
SECRET_KEY=aerosmart-secret-key-change-in-production
JWT_SECRET_KEY=jwt-secret-key-change-in-production
```

⚠️ **Important** : Les identifiants de base de données sont déjà configurés dans le projet. Si vous utilisez une autre base de données, modifiez les valeurs dans le fichier `.env`.

## 🚀 Démarrage du Projet

### Méthode 1 : Script automatique (Recommandé)

**Sur Windows :**
```bash
docker-start.bat
```

**Sur Linux/Mac :**
```bash
chmod +x docker-start.sh
./docker-start.sh
```

Le script va automatiquement :
- ✅ Vérifier la présence du fichier `.env`
- ✅ Construire les images Docker
- ✅ Démarrer tous les services
- ✅ Afficher l'état des services

### Méthode 2 : Commandes Docker manuelles

**1. Construire les images :**
```bash
docker-compose build
```

**2. Démarrer tous les services :**
```bash
docker-compose up -d
```

**3. Vérifier l'état des services :**
```bash
docker-compose ps
```

## 🌐 Accès aux Services

Une fois les services démarrés, vous pouvez accéder à :

- **Frontend (Interface utilisateur)** : http://localhost:3000
- **Service Booking API** : http://localhost:5000/api
- **Service Passager API** : http://localhost:9090/passenger

### Health Checks

Vérifiez que les services fonctionnent correctement :

- **Booking Service** : http://localhost:5000/api/health
- **Passenger Service** : http://localhost:9090/passenger/test

## 📊 Commandes Utiles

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

### Arrêter et supprimer les volumes (nettoyage complet)

```bash
docker-compose down -v
```

### Reconstruire les images

```bash
# Reconstruire toutes les images
docker-compose build

# Reconstruire et redémarrer
docker-compose up -d --build
```

### Redémarrer un service spécifique

```bash
docker-compose restart booking-service
docker-compose restart passenger-service
docker-compose restart frontend
```

## 🔍 Vérification du Démarrage

### 1. Vérifier que Docker fonctionne

```bash
docker --version
docker-compose --version
```

### 2. Vérifier l'état des conteneurs

```bash
docker-compose ps
```

Vous devriez voir 3 services en état "Up" :
- `aerosmart-booking`
- `aerosmart-passenger`
- `aerosmart-frontend`

### 3. Vérifier les logs pour les erreurs

```bash
docker-compose logs
```

## 🐛 Dépannage

### Les services ne démarrent pas

1. **Vérifiez les logs :**
   ```bash
   docker-compose logs
   ```

2. **Vérifiez que les ports ne sont pas déjà utilisés :**
   - Port 3000 (Frontend)
   - Port 5000 (Booking Service)
   - Port 9090 (Passenger Service)

3. **Vérifiez la configuration dans `.env`**

### Erreur de connexion à la base de données

1. Vérifiez que les variables d'environnement dans `.env` sont correctes
2. Vérifiez que la base de données Aiven est accessible
3. Vérifiez les paramètres SSL dans la configuration

### Le frontend ne peut pas communiquer avec les APIs

1. Vérifiez que tous les services sont démarrés : `docker-compose ps`
2. Vérifiez les logs du frontend : `docker-compose logs frontend`
3. Vérifiez la configuration Nginx dans `AeroSmart-Front-End/nginx.conf`

### Nettoyer complètement et redémarrer

```bash
# Arrêter et supprimer tous les conteneurs, réseaux et volumes
docker-compose down -v

# Supprimer les images
docker image prune -a

# Redémarrer
docker-compose up -d --build
```

## 🛠️ Mode Développement

Pour le développement avec hot-reload (modifications automatiques), utilisez :

```bash
docker-compose -f docker-compose.dev.yml up -d
```

Ce mode permet :
- ✅ Hot-reload automatique pour le code
- ✅ Pas besoin de reconstruire les images à chaque modification
- ✅ Volumes montés pour le développement

## 📝 Structure du Projet

```
projet-gestion-aeroport/
├── AeroSmart-Front-End/      # Frontend React
├── booking_services/          # Service Booking (Flask)
├── passager-service/          # Service Passager (Spring Boot)
├── docker-compose.yml         # Configuration Docker (Production)
├── docker-compose.dev.yml     # Configuration Docker (Développement)
├── .env                       # Variables d'environnement (à créer)
└── docker-start.bat          # Script de démarrage Windows
```

## ✅ Checklist de Démarrage

- [ ] Docker Desktop installé et démarré
- [ ] Fichier `.env` créé à la racine du projet
- [ ] Variables d'environnement configurées dans `.env`
- [ ] Commandes `docker-compose build` exécutée
- [ ] Services démarrés avec `docker-compose up -d`
- [ ] Services accessibles sur les ports 3000, 5000, 9090
- [ ] Health checks répondent correctement

## 🎯 Prochaines Étapes

Une fois le projet démarré :

1. Accédez au frontend : http://localhost:3000
2. Testez les fonctionnalités de recherche de vol
3. Testez la création de réservation
4. Vérifiez les logs si nécessaire

## 📚 Documentation Complémentaire

- [DOCKER_README.md](./DOCKER_README.md) - Documentation détaillée Docker
- [FLUX_MICROSERVICES.md](./FLUX_MICROSERVICES.md) - Flux d'intégration des microservices
- [COMMUNICATION_INTER_SERVICES.md](./COMMUNICATION_INTER_SERVICES.md) - Communication entre services

---

**Besoin d'aide ?** Consultez les logs avec `docker-compose logs -f` pour identifier les problèmes.









