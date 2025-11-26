# Flux d'intégration entre les microservices Booking et Passager

## Vue d'ensemble

Ce document décrit le flux complet d'intégration entre le service de réservation (Flask) et le service passager (Spring Boot) pour permettre une expérience utilisateur fluide lors de la réservation d'un vol.

## Architecture

- **Service Booking (Flask)** : Port 5000
  - Gestion des vols et réservations
  - API: `http://localhost:5000/api`

- **Service Passager (Spring Boot)** : Port 9090
  - Gestion des passagers
  - API: `http://localhost:9090/passenger`

- **Frontend (React)** : Port 3000
  - Interface utilisateur
  - Communication avec les deux services

## Flux de réservation

### 1. Sélection d'un vol

**Étape** : L'utilisateur sélectionne un vol depuis la page `FlightList.js`

**Actions** :
- L'utilisateur clique sur "Sélectionner" pour un vol
- Le frontend appelle automatiquement le service passager

### 2. Création/Récupération du passager

**Étape** : Le service passager est appelé pour créer ou récupérer un passager

**Actions dans `FlightList.js`** :
```javascript
// Récupération des informations utilisateur
const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');

// Vérification si le passager existe déjà
let passenger = await getPassengerByEmail(userEmail);

// Création ou mise à jour du passager
const savedPassenger = await createOrUpdatePassenger(passengerData);
```

**Endpoints utilisés** :
- `GET /passenger/email/{email}` : Récupérer un passager par email
- `POST /passenger/create-or-update` : Créer ou mettre à jour un passager

### 3. Redirection vers la sélection des bagages

**Étape** : Une fois le passager créé/récupéré, redirection vers `BagageSelection.js`

**Actions** :
- Les informations du vol et du passager sont stockées dans `localStorage`
- Redirection vers `/bagage`
- La page de sélection des bagages affiche les options disponibles

## Endpoints du service passager

### Créer ou mettre à jour un passager
```
POST /passenger/create-or-update
Content-Type: application/json

{
  "userId": 1,
  "email": "user@example.com",
  "name": "John Doe",
  "civilite": "M.",
  "telephone": "+212612345678",
  "codePays": "+212",
  "seatNumber": "AUTO"
}
```

### Récupérer un passager par email
```
GET /passenger/email/{email}
```

### Récupérer un passager par ID
```
GET /passenger/{id}
```

### Récupérer tous les passagers d'un utilisateur
```
GET /passenger/user/{userId}
```

## Endpoints du service booking

### Sélectionner un vol avec création de passager
```
POST /api/flights/{flight_id}/select
Content-Type: application/json

{
  "flight_id": 1,
  "passenger": {
    "email": "user@example.com",
    "name": "John Doe",
    "userId": 1
  }
}
```

## Gestion des erreurs

### Cas où l'utilisateur n'est pas connecté

Si l'utilisateur n'est pas connecté, le système :
1. Utilise un email par défaut (`guest@example.com`)
2. Crée un passager temporaire
3. Permet de continuer le processus de réservation
4. L'utilisateur pourra compléter ses informations plus tard

### Cas où le service passager est indisponible

Si le service passager ne répond pas :
1. Un message d'avertissement est affiché dans la console
2. Le processus continue avec les informations disponibles
3. La réservation peut toujours être effectuée

## Structure des données

### Données stockées dans localStorage

**`selectedFlight`** :
```json
{
  "id": 1,
  "from": "Casablanca",
  "to": "Agadir",
  "departureTime": "08:00",
  "arrivalTime": "09:30",
  "price": 800,
  "flight_number": "AT123",
  "airline": "Royal Air Maroc",
  "passenger": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe"
  },
  "baggage": {
    "included": {
      "cabin": "1x 10kg",
      "hand": "1x sac"
    },
    "options": [...]
  }
}
```

**`passengerInfo`** :
```json
{
  "passengerId": 1,
  "userId": 1,
  "email": "user@example.com",
  "name": "John Doe",
  "civilite": "M.",
  "telephone": "+212612345678",
  "codePays": "+212",
  "seatNumber": "AUTO"
}
```

## Démarrage des services

### Service Booking (Flask)
```bash
cd projet-gestion-aeroport/booking_services
python app.py
```
Le service démarre sur `http://localhost:5000`

### Service Passager (Spring Boot)
```bash
cd projet-gestion-aeroport/passager-service/aerosmart-backend
mvn spring-boot:run
```
Ou utiliser le script `start-9090.bat` sur Windows.

Le service démarre sur `http://localhost:9090`

### Frontend (React)
```bash
cd projet-gestion-aeroport/AeroSmart-Front-End
npm start
```
Le frontend démarre sur `http://localhost:3000`

## Tests

### Test du flux complet

1. Démarrer les trois services (Booking, Passager, Frontend)
2. Se connecter ou s'inscrire sur le frontend
3. Rechercher un vol depuis la page d'accueil
4. Sélectionner un vol depuis la liste des résultats
5. Vérifier dans la console du navigateur que le passager a été créé/récupéré
6. Vérifier que la page de sélection des bagages s'affiche correctement
7. Vérifier dans la base de données que le passager a été enregistré

### Test des endpoints

**Test création passager** :
```bash
curl -X POST http://localhost:9090/passenger/create-or-update \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "name": "Test User",
    "civilite": "M.",
    "telephone": "+212612345678",
    "codePays": "+212",
    "seatNumber": "AUTO"
  }'
```

**Test récupération passager** :
```bash
curl http://localhost:9090/passenger/email/test@example.com
```

## Notes importantes

1. **CORS** : Les deux services backend ont CORS configuré pour accepter les requêtes depuis `http://localhost:3000`

2. **Base de données** : Le service passager utilise une base de données MySQL partagée. Assurez-vous que la connexion est configurée correctement dans `application.properties`

3. **Authentification** : Les informations utilisateur sont stockées dans `localStorage` après la connexion. Si l'utilisateur n'est pas connecté, un passager temporaire est créé.

4. **Gestion des erreurs** : Le système est conçu pour être résilient. Même si le service passager est indisponible, l'utilisateur peut continuer le processus de réservation.

