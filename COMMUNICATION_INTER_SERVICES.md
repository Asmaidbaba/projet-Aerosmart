# Communication Inter-Services - AeroSmart

## Vue d'ensemble

Ce document décrit la communication entre les microservices Booking et Passager, montrant comment ils s'appellent mutuellement pour fournir une expérience utilisateur complète.

## Architecture de Communication

```
┌─────────────────────┐         ┌─────────────────────┐
│  Service Booking    │◄────────┤  Service Passager   │
│   (Flask - 5000)    │         │ (Spring Boot - 9090)│
└──────────┬──────────┘         └──────────┬──────────┘
           │                               │
           │                               │
           └───────────┬───────────────────┘
                       │
                       ▼
              ┌─────────────────┐
              │   Frontend      │
              │   (React)       │
              └─────────────────┘
```

## 1. Service Passager → Service Booking

### Utilisation

Le service passager consomme le service booking pour :
- Récupérer les informations d'un vol spécifique
- Rechercher des vols selon des critères

### Implémentation

**Fichier** : `FlightClient.java`

```java
@Service
public class FlightClient {
    @Autowired
    private RestTemplate restTemplate;
    
    private final String BASE_URL;
    
    public FlightClient() {
        // URL configurée via variable d'environnement
        String bookingServiceUrl = System.getenv("BOOKING_SERVICE_URL");
        if (bookingServiceUrl == null || bookingServiceUrl.isEmpty()) {
            BASE_URL = "http://localhost:5000/api/flights";
        } else {
            BASE_URL = bookingServiceUrl + "/api/flights";
        }
    }
    
    // Récupérer un vol par ID
    public FlightResponse getFlightById(Long id) {
        String url = BASE_URL + "/" + id;
        return restTemplate.getForObject(url, FlightResponse.class);
    }
    
    // Rechercher des vols
    public List<FlightResponse> searchFlights(String from, String to, String date, int passengers) {
        URI uri = UriComponentsBuilder
            .fromHttpUrl(BASE_URL + "/search")
            .queryParam("from", from)
            .queryParam("to", to)
            .queryParam("date", date)
            .queryParam("passengers", passengers)
            .build()
            .toUri();
        
        FlightResponse[] flights = restTemplate.getForObject(uri, FlightResponse[].class);
        return flights != null ? Arrays.asList(flights) : List.of();
    }
}
```

### Endpoints du Service Booking utilisés

1. **GET /api/flights/{id}** - Récupérer un vol par ID
   - Utilisé dans : `PassengerController.getBaggageOptions()`
   - But : Récupérer les informations du vol pour afficher les options de bagages

2. **GET /api/flights/search** - Rechercher des vols
   - Utilisé dans : `PassengerController.searchFlights()`
   - But : Permettre au service passager de rechercher des vols

### Exemple d'utilisation

**Dans `PassengerController.getBaggageOptions()`** :
```java
@GetMapping("/baggage-options")
public ResponseEntity<?> getBaggageOptions(@RequestParam(required = false) Long flightId) {
    // ...
    if (flightId != null) {
        try {
            // Appel au service booking via FlightClient
            flightInfo = flightClient.getFlightById(flightId);
        } catch (Exception e) {
            System.out.println("Flight not found: " + flightId);
        }
    }
    // ...
}
```

## 2. Service Booking → Service Passager

### Utilisation

Le service booking consomme le service passager pour :
- Créer un nouveau passager
- Récupérer un passager existant par email
- Mettre à jour les informations d'un passager

### Implémentation

**Fichier** : `app.py` (Service Booking)

```python
import requests
import os

# URL du service passager configurée via variable d'environnement
PASSENGER_SERVICE_URL = os.environ.get('PASSENGER_SERVICE_URL', 'http://localhost:9090/passenger')

@app.route('/api/flights/<int:flight_id>/select', methods=['POST'])
def select_flight_with_passenger():
    # ...
    # Appeler le service passager pour créer ou récupérer le passager
    try:
        # Vérifier si le passager existe
        response = requests.get(
            f'{PASSENGER_SERVICE_URL}/email/{user_email}',
            timeout=5
        )
        
        if response.status_code == 200:
            passenger = response.json()
        else:
            # Créer un nouveau passager
            passenger_payload = {
                'userId': passenger_data.get('userId'),
                'email': user_email,
                'name': passenger_data.get('name', 'Passager'),
                # ...
            }
            
            response = requests.post(
                f'{PASSENGER_SERVICE_URL}/create-or-update',
                json=passenger_payload,
                headers={'Content-Type': 'application/json'},
                timeout=5
            )
            passenger = response.json()
    except requests.exceptions.RequestException as e:
        # Gestion d'erreur
        pass
```

### Endpoints du Service Passager utilisés

1. **GET /passenger/email/{email}** - Récupérer un passager par email
   - Utilisé dans : `app.py.select_flight_with_passenger()`
   - But : Vérifier si un passager existe déjà

2. **POST /passenger/create-or-update** - Créer ou mettre à jour un passager
   - Utilisé dans : `app.py.select_flight_with_passenger()`
   - But : Créer un nouveau passager ou mettre à jour un existant

## Configuration Docker

### Variables d'environnement

**docker-compose.yml** :
```yaml
services:
  booking-service:
    environment:
      - PASSENGER_SERVICE_URL=http://passenger-service:9090
  
  passenger-service:
    environment:
      - BOOKING_SERVICE_URL=http://booking-service:5000
```

### Communication dans Docker

En Docker, les services communiquent via le nom du service :
- `http://booking-service:5000` (depuis le service passager)
- `http://passenger-service:9090` (depuis le service booking)

## Flux de Communication Complet

### Scénario 1 : Sélection d'un vol avec création de passager

```
1. Frontend → Service Booking
   POST /api/flights/{id}/select
   
2. Service Booking → Service Passager
   GET /passenger/email/{email}
   (ou POST /passenger/create-or-update si nouveau)
   
3. Service Booking → Frontend
   Retourne : { flight, passenger }
```

### Scénario 2 : Récupération des options de bagages

```
1. Frontend → Service Passager
   GET /passenger/baggage-options?flightId={id}
   
2. Service Passager → Service Booking
   GET /api/flights/{id}
   (pour récupérer les infos du vol)
   
3. Service Passager → Frontend
   Retourne : { baggageOptions, flightInfo }
```

### Scénario 3 : Recherche de vols depuis le service passager

```
1. Frontend → Service Passager
   GET /passenger/search-flights?from=X&to=Y&date=Z&passengers=N
   
2. Service Passager → Service Booking
   GET /api/flights/search?from=X&to=Y&date=Z&passengers=N
   
3. Service Passager → Frontend
   Retourne : [FlightResponse, ...]
```

## Gestion des Erreurs

### Service Passager → Service Booking

```java
try {
    flightInfo = flightClient.getFlightById(flightId);
} catch (Exception e) {
    // Si le vol n'est pas trouvé, continuer sans les infos du vol
    System.out.println("Flight not found: " + flightId);
    flightInfo = null;
}
```

### Service Booking → Service Passager

```python
try:
    response = requests.get(
        f'{PASSENGER_SERVICE_URL}/email/{user_email}',
        timeout=5
    )
except requests.exceptions.RequestException as e:
    print(f'⚠️ Erreur lors de l\'appel au service passager: {str(e)}')
    # Même en cas d'erreur, on retourne les infos du vol
    return jsonify({
        'success': True,
        'flight': flight.to_dict(),
        'warning': 'Passenger service unavailable'
    })
```

## Tests de Communication Inter-Services

### Test 1 : Service Passager appelle Service Booking

```bash
# Démarrer les services
docker-compose up -d

# Tester l'endpoint qui utilise FlightClient
curl "http://localhost:9090/passenger/baggage-options?flightId=1"

# Vérifier dans les logs du service passager
docker-compose logs passenger-service | grep "Flight"
```

### Test 2 : Service Booking appelle Service Passager

```bash
# Tester l'endpoint qui appelle le service passager
curl -X POST http://localhost:5000/api/flights/1/select \
  -H "Content-Type: application/json" \
  -d '{
    "flight_id": 1,
    "passenger": {
      "email": "test@example.com",
      "name": "Test User"
    }
  }'

# Vérifier dans les logs du service booking
docker-compose logs booking-service | grep "Passager"
```

## Avantages de cette Architecture

1. **Séparation des responsabilités** :
   - Service Booking : Gestion des vols
   - Service Passager : Gestion des passagers et bagages

2. **Réutilisabilité** :
   - Le service passager peut utiliser les données du service booking
   - Le service booking peut créer/gérer des passagers

3. **Scalabilité** :
   - Chaque service peut être mis à l'échelle indépendamment
   - Communication asynchrone possible

4. **Maintenabilité** :
   - Code modulaire et facile à maintenir
   - Changements isolés par service

## Points d'attention

1. **Timeout** : Les appels inter-services ont un timeout de 5 secondes
2. **Gestion d'erreurs** : Chaque service gère les erreurs gracieusement
3. **Configuration** : Les URLs sont configurables via variables d'environnement
4. **Réseau Docker** : En Docker, utiliser les noms de services pour la communication

## Conclusion

La communication inter-services est **pleinement implémentée** et utilisée dans le flux de réservation :

✅ **Service Passager → Service Booking** : Pour récupérer les informations des vols
✅ **Service Booking → Service Passager** : Pour créer/gérer les passagers

Cette architecture permet une séparation claire des responsabilités tout en maintenant une communication fluide entre les services.

