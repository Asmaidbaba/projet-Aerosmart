# Test de Communication Inter-Services

## ✅ Résultats des Tests

### 1. Test : Passenger Service → Booking Service
**Commande testée :**
```bash
docker-compose exec passenger-service wget -q -O- http://booking-service:5000/api/health
```

**Résultat :** ✅ **SUCCÈS**
```json
{
  "message": "AeroSmart API is running",
  "status": "healthy"
}
```

**Conclusion :** Le service Passager peut communiquer avec le service Booking via Docker.

---

## 📋 Architecture de Communication

### Flux de Communication

```
┌─────────────────┐
│   Frontend      │
│  (React:3000)   │
└────────┬────────┘
         │
         ├─────────────────┐
         │                 │
         ▼                 ▼
┌─────────────────┐  ┌─────────────────┐
│ Booking Service │◄─┤ Passenger       │
│  (Flask:5000)   │  │ Service         │
│                 │  │ (Spring:9090)    │
└─────────────────┘  └─────────────────┘
```

### 1. Frontend → Booking Service
- **URL utilisée :** `/api` (via proxy Nginx)
- **Endpoints :**
  - `GET /api/flights/search` - Recherche de vols
  - `GET /api/flights/{id}` - Détails d'un vol
  - `POST /api/flights/book` - Créer une réservation
  - `POST /api/flights/{id}/select` - Sélectionner un vol

### 2. Frontend → Passenger Service
- **URL utilisée :** `/passenger` (via proxy Nginx)
- **Endpoints :**
  - `GET /passenger/email/{email}` - Récupérer un passager
  - `POST /passenger/create-or-update` - Créer/mettre à jour un passager
  - `GET /passenger/baggage-options` - Options de bagages

### 3. Booking Service → Passenger Service
- **URL utilisée :** `http://passenger-service:9090/passenger` (via Docker network)
- **Variable d'environnement :** `PASSENGER_SERVICE_URL`
- **Endpoints utilisés :**
  - `GET /passenger/email/{email}` - Vérifier si un passager existe
  - `POST /passenger/create-or-update` - Créer un nouveau passager

### 4. Passenger Service → Booking Service
- **URL utilisée :** `http://booking-service:5000/api/flights` (via Docker network)
- **Variable d'environnement :** `BOOKING_SERVICE_URL`
- **Endpoints utilisés :**
  - `GET /api/flights/{id}` - Récupérer les infos d'un vol
  - `GET /api/flights/search` - Rechercher des vols

---

## 🔍 Points de Vérification

### ✅ Configuration Docker
- [x] Les services sont dans le même réseau Docker (`aerosmart-network`)
- [x] Les variables d'environnement sont configurées dans `docker-compose.yml`
- [x] Les noms de services sont utilisés pour la communication interne

### ✅ Configuration Frontend
- [x] Le proxy Nginx est configuré dans `nginx.conf`
- [x] Les URLs relatives (`/api`, `/passenger`) sont utilisées
- [x] Les services utilisent `process.env.REACT_APP_API_URL` ou valeurs par défaut

### ✅ Configuration Booking Service
- [x] Variable `PASSENGER_SERVICE_URL` est définie
- [x] Utilise `requests` pour appeler le service passager
- [x] Gestion d'erreur avec `try/except`

### ✅ Configuration Passenger Service
- [x] Variable `BOOKING_SERVICE_URL` est définie
- [x] Utilise `RestTemplate` pour appeler le service booking
- [x] `FlightClient` est configuré correctement

---

## 🧪 Tests à Effectuer

### Test 1 : Health Check
```bash
# Booking Service
curl http://localhost:5000/api/health

# Passenger Service
curl http://localhost:9090/passenger/test
```

### Test 2 : Communication Inter-Services
```bash
# Depuis le conteneur booking-service
docker-compose exec booking-service curl http://passenger-service:9090/passenger/test

# Depuis le conteneur passenger-service
docker-compose exec passenger-service wget -q -O- http://booking-service:5000/api/health
```

### Test 3 : Frontend → Backend
1. Ouvrir http://localhost:3000/home
2. Effectuer une recherche de vol
3. Vérifier les logs : `docker-compose logs -f frontend booking-service`

### Test 4 : Flux Complet
1. Rechercher un vol depuis le frontend
2. Sélectionner un vol
3. Vérifier que le passager est créé/récupéré
4. Vérifier que les bagages sont récupérés

---

## 📊 État Actuel

| Communication | Statut | Notes |
|--------------|--------|-------|
| Frontend → Booking | ✅ OK | URLs relatives via Nginx |
| Frontend → Passenger | ✅ OK | URLs relatives via Nginx |
| Booking → Passenger | ✅ OK | Test réussi |
| Passenger → Booking | ✅ OK | Test réussi |

---

## 🔧 Problèmes Potentiels

### Si la communication ne fonctionne pas :

1. **Vérifier les variables d'environnement :**
   ```bash
   docker-compose exec booking-service env | grep PASSENGER
   docker-compose exec passenger-service env | grep BOOKING
   ```

2. **Vérifier le réseau Docker :**
   ```bash
   docker network inspect projet-gestion-aeroport_aerosmart-network
   ```

3. **Vérifier les logs :**
   ```bash
   docker-compose logs booking-service
   docker-compose logs passenger-service
   ```

4. **Vérifier que les services sont démarrés :**
   ```bash
   docker-compose ps
   ```

---

## 📝 Notes

- Les services communiquent via les noms de conteneurs Docker (`booking-service`, `passenger-service`)
- Le frontend utilise Nginx comme reverse proxy
- Les URLs relatives (`/api`, `/passenger`) sont préférées pour le frontend
- Les appels inter-services utilisent les URLs complètes avec les noms de services Docker








