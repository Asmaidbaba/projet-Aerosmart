# Flux de Réservation avec Gestion des Bagages

## Vue d'ensemble

Ce document décrit le flux complet de réservation où :
1. **Service Booking** : Affiche les vols disponibles
2. **Service Passager** : Affiche la liste des bagages
3. **Page de Réservation** : Formulaire de complétion de la réservation

## Architecture du Flux

```
┌─────────────────┐
│  Sélection Vol  │ (Service Booking)
│  FlightList.js  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Création Passager│ (Service Passager)
│  FlightList.js  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Sélection Bagage│ (Service Passager)
│BagageSelection.js│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Réservation   │ (Formulaire)
│  Formulaire.js  │
└─────────────────┘
```

## Détails du Flux

### 1. Sélection du Vol (Service Booking)

**Page** : `FlightList.js`
**Service** : Booking (Flask) - Port 5000

- L'utilisateur sélectionne un vol depuis la liste des résultats
- Les informations du vol sont stockées dans `localStorage`

**Endpoint utilisé** :
- `GET /api/flights/search` - Recherche de vols

### 2. Création/Récupération du Passager (Service Passager)

**Page** : `FlightList.js` (automatique après sélection)
**Service** : Passager (Spring Boot) - Port 9090

- Création ou récupération automatique du passager
- Les informations du passager sont stockées dans `localStorage`

**Endpoints utilisés** :
- `GET /passenger/email/{email}` - Récupérer un passager existant
- `POST /passenger/create-or-update` - Créer ou mettre à jour un passager

### 3. Sélection des Bagages (Service Passager)

**Page** : `BagageSelection.js`
**Service** : Passager (Spring Boot) - Port 9090

- Affichage des options de bagages depuis le service passager
- L'utilisateur sélectionne un plan de bagage
- Redirection automatique vers la page de réservation

**Endpoint utilisé** :
- `GET /passenger/baggage-options?flightId={id}` - Récupérer les options de bagages

**Options disponibles** :
1. **Standard** (0 MAD)
   - 1 bagage cabine 1 x 10 kg
   - 1 sac

2. **Supplémentaire** (2140 MAD)
   - 1er bagage 23 kg (640 MAD)
   - 2e bagage 23 kg (1500 MAD)
   - 1 sac (inclus)

3. **Excédent** (1850 MAD)
   - Bagages en surpoids (1850 MAD)
   - 1 sac (inclus)

### 4. Page de Réservation (Formulaire)

**Page** : `Formulaire.js`
**Route** : `/formulaire`

- Affichage du formulaire de complétion de la réservation
- Récupération des données depuis `localStorage` :
  - Informations du vol
  - Informations du passager
  - Sélection des bagages
- Soumission de la réservation finale

## Structure des Données

### Données stockées dans localStorage

**`selectedFlight`** :
```json
{
  "id": 1,
  "from": "Agadir",
  "to": "Tanger",
  "departureTime": "06:20",
  "arrivalTime": "07:20",
  "price": 300,
  "flight_number": "AT123",
  "airline": "Royal Air Maroc",
  "passenger": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe"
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

**`bookingData`** :
```json
{
  "flightInfo": {
    "id": 1,
    "from": "Agadir",
    "to": "Tanger",
    "departureTime": "06:20",
    "arrivalTime": "07:20",
    "price": 300,
    "flight_number": "AT123",
    "airline": "Royal Air Maroc"
  },
  "passenger": { ... },
  "baggageSelection": {
    "plan": "Supplémentaire",
    "planId": "supplementaire",
    "totalPrice": 2140,
    "selectedOptions": [...],
    "items": [...]
  },
  "totalPrice": 2440
}
```

## Endpoints du Service Passager

### Récupérer les options de bagages

```
GET /passenger/baggage-options?flightId={id}
```

**Réponse** :
```json
{
  "baggageOptions": [
    {
      "id": "standard",
      "title": "Standard",
      "description": "Parfait pour les voyages légers",
      "price": 0,
      "included": true,
      "items": [
        {
          "icon": "suitcase",
          "text": "1 bagage cabine 1 x 10 kg",
          "detail": "(max 20 x 40 x 55 cm)",
          "included": true,
          "price": 0
        },
        {
          "icon": "briefcase",
          "text": "1 sac",
          "detail": "(max 20 x 33 x 25 cm)",
          "included": true,
          "price": 0
        }
      ]
    },
    ...
  ],
  "flightInfo": { ... }
}
```

## Gestion des Erreurs

### Si le service passager est indisponible

- Le frontend utilise des options de bagages par défaut
- Un message d'erreur est affiché à l'utilisateur
- Le processus de réservation peut continuer

### Si aucune information de vol n'est trouvée

- Un message d'erreur est affiché
- Bouton de retour à l'accueil proposé

## Tests

### Test du flux complet

1. Démarrer les services :
   ```bash
   docker-compose up -d
   ```

2. Accéder au frontend : http://localhost:3000

3. Rechercher un vol depuis la page d'accueil

4. Sélectionner un vol depuis la liste des résultats
   - Vérifier que le passager est créé/récupéré
   - Vérifier la redirection vers la page de sélection des bagages

5. Sélectionner un plan de bagage
   - Vérifier que les options sont chargées depuis le service passager
   - Vérifier la redirection vers la page de réservation

6. Compléter le formulaire de réservation
   - Vérifier que toutes les données sont présentes
   - Soumettre la réservation

### Test de l'endpoint bagages

```bash
curl http://localhost:9090/passenger/baggage-options?flightId=1
```

## Notes importantes

1. **Communication inter-services** :
   - Le service passager peut appeler le service booking pour récupérer les informations du vol
   - Le frontend communique avec les deux services via Nginx proxy

2. **Stockage des données** :
   - Les données sont stockées dans `localStorage` pour persister entre les pages
   - Les données sont également passées via le state de navigation React

3. **Sécurité** :
   - Les informations sensibles ne doivent pas être stockées dans `localStorage` en production
   - Utiliser des tokens d'authentification pour sécuriser les appels API

4. **Performance** :
   - Les options de bagages sont mises en cache côté client
   - Le chargement est asynchrone pour ne pas bloquer l'interface

