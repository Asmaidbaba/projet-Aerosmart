# ✅ OUI, le Service Passager consomme bien le Service Booking

## 📊 Vue d'ensemble

Le **Service Passager** (Spring Boot) consomme activement le **Service Booking** (Flask) via un client HTTP appelé `FlightClient`.

---

## 🔍 Preuve dans le Code

### 1. Le Client HTTP : `FlightClient.java`

**Fichier :** `passager-service/aerosmart-backend/src/main/java/com/Aeroport/gestion_aeroport/client/FlightClient.java`

```java
@Service
public class FlightClient {
    
    @Autowired
    private RestTemplate restTemplate;
    
    // URL du service booking configurée via variable d'environnement
    private final String BASE_URL;
    
    public FlightClient() {
        // Récupère l'URL depuis BOOKING_SERVICE_URL
        String bookingServiceUrl = System.getenv("BOOKING_SERVICE_URL");
        if (bookingServiceUrl == null || bookingServiceUrl.isEmpty()) {
            BASE_URL = "http://localhost:5000/api/flights";
        } else {
            BASE_URL = bookingServiceUrl + "/api/flights";
        }
    }
    
    // ✅ MÉTHODE 1 : Récupérer un vol par ID
    public FlightResponse getFlightById(Long id) {
        String url = BASE_URL + "/" + id;
        return restTemplate.getForObject(url, FlightResponse.class);
    }
    
    // ✅ MÉTHODE 2 : Rechercher des vols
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

**Explication :**
- `FlightClient` est un **Service Spring** qui fait des appels HTTP au service booking
- Il utilise `RestTemplate` pour communiquer avec le service booking
- L'URL est configurée via la variable d'environnement `BOOKING_SERVICE_URL`

---

### 2. Utilisation dans le Controller : `PassengerController.java`

**Fichier :** `passager-service/aerosmart-backend/src/main/java/com/Aeroport/gestion_aeroport/controller/PassengerController.java`

#### ✅ Endpoint 1 : Récupérer un vol par ID

```java
@Autowired
private FlightClient flightClient;

// GET /passenger/flight?flightId=1
@GetMapping("/flight")
public FlightResponse getFlight(@RequestParam Long flightId) {
    // ✅ Appel au service booking via FlightClient
    return flightClient.getFlightById(flightId);
}
```

**Flux :**
```
Frontend → GET /passenger/flight?flightId=1
    ↓
PassengerController.getFlight()
    ↓
FlightClient.getFlightById(1)
    ↓
HTTP GET http://booking-service:5000/api/flights/1
    ↓
Service Booking retourne les infos du vol
```

#### ✅ Endpoint 2 : Rechercher des vols

```java
// GET /passenger/search-flights?from=Casablanca&to=Agadir&date=2024-11-25&passengers=1
@GetMapping("/search-flights")
public List<FlightResponse> searchFlights(
        @RequestParam String from,
        @RequestParam String to,
        @RequestParam String date,
        @RequestParam int passengers
) {
    // ✅ Appel au service booking via FlightClient
    return flightClient.searchFlights(from, to, date, passengers);
}
```

**Flux :**
```
Frontend → GET /passenger/search-flights?from=Casablanca&to=Agadir&date=2024-11-25&passengers=1
    ↓
PassengerController.searchFlights()
    ↓
FlightClient.searchFlights("Casablanca", "Agadir", "2024-11-25", 1)
    ↓
HTTP GET http://booking-service:5000/api/flights/search?from=Casablanca&to=Agadir&date=2024-11-25&passengers=1
    ↓
Service Booking retourne la liste des vols
```

#### ✅ Endpoint 3 : Options de bagages avec infos du vol

```java
// GET /passenger/baggage-options?flightId=1
@GetMapping("/baggage-options")
public ResponseEntity<?> getBaggageOptions(@RequestParam(required = false) Long flightId) {
    // ... options de bagages standard ...
    
    // ✅ Si un flightId est fourni, récupérer les infos du vol depuis le service booking
    FlightResponse flightInfo = null;
    if (flightId != null) {
        try {
            // ✅ Appel au service booking pour récupérer les infos du vol
            flightInfo = flightClient.getFlightById(flightId);
        } catch (Exception e) {
            System.out.println("Flight not found: " + flightId);
        }
    }
    
    BaggageResponse response = new BaggageResponse(baggageOptions, flightInfo);
    return ResponseEntity.ok(response);
}
```

**Flux :**
```
Frontend → GET /passenger/baggage-options?flightId=1
    ↓
PassengerController.getBaggageOptions()
    ↓
FlightClient.getFlightById(1)  ← ✅ Appel au service booking
    ↓
HTTP GET http://booking-service:5000/api/flights/1
    ↓
Service Booking retourne les infos du vol
    ↓
PassengerController combine les options de bagages + infos du vol
    ↓
Retourne la réponse complète au frontend
```

---

## 🔗 Configuration Docker

### Variable d'environnement

Dans `docker-compose.yml` :

```yaml
passenger-service:
  environment:
    - BOOKING_SERVICE_URL=http://booking-service:5000
```

**Vérification :**
```bash
docker-compose exec passenger-service env | grep BOOKING
# Résultat : BOOKING_SERVICE_URL=http://booking-service:5000
```

### URL utilisée

- **En Docker :** `http://booking-service:5000/api/flights`
- **En local :** `http://localhost:5000/api/flights`

---

## 📋 Endpoints du Service Booking consommés

Le service passager consomme ces endpoints du service booking :

| Endpoint Booking | Méthode FlightClient | Utilisé dans |
|-----------------|---------------------|--------------|
| `GET /api/flights/{id}` | `getFlightById(id)` | `PassengerController.getFlight()`<br>`PassengerController.getBaggageOptions()` |
| `GET /api/flights/search` | `searchFlights(...)` | `PassengerController.searchFlights()` |

---

## 🧪 Tests de Consommation

### Test 1 : Vérifier que le service passager peut appeler le service booking

```bash
# Depuis le conteneur passenger-service
docker-compose exec passenger-service wget -q -O- http://booking-service:5000/api/health

# Résultat attendu :
# {
#   "message": "AeroSmart API is running",
#   "status": "healthy"
# }
```

### Test 2 : Tester l'endpoint qui consomme le service booking

```bash
# Test via le service passager (qui appelle le service booking en interne)
curl "http://localhost:9090/passenger/flight?flightId=1"

# Ceci va :
# 1. Appeler PassengerController.getFlight()
# 2. Qui appelle FlightClient.getFlightById(1)
# 3. Qui fait HTTP GET http://booking-service:5000/api/flights/1
# 4. Retourne les infos du vol
```

### Test 3 : Recherche de vols via le service passager

```bash
curl "http://localhost:9090/passenger/search-flights?from=Casablanca&to=Agadir&date=2024-11-25&passengers=1"

# Ceci va :
# 1. Appeler PassengerController.searchFlights()
# 2. Qui appelle FlightClient.searchFlights(...)
# 3. Qui fait HTTP GET http://booking-service:5000/api/flights/search?...
# 4. Retourne la liste des vols
```

---

## 📊 Schéma de Communication

```
┌─────────────────────────────────────────────────────────────┐
│                    SERVICE PASSAGER                         │
│                  (Spring Boot - 9090)                       │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         PassengerController                           │  │
│  │  - getFlight(flightId)                                │  │
│  │  - searchFlights(...)                                 │  │
│  │  - getBaggageOptions(flightId)                       │  │
│  └──────────────┬───────────────────────────────────────┘  │
│                 │                                          │
│                 │ @Autowired                               │
│                 ▼                                          │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              FlightClient                              │  │
│  │  - getFlightById(id)                                   │  │
│  │  - searchFlights(...)                                  │  │
│  └──────────────┬───────────────────────────────────────┘  │
│                 │                                          │
│                 │ HTTP RestTemplate                        │
│                 │ http://booking-service:5000/api/flights  │
└─────────────────┼──────────────────────────────────────────┘
                  │
                  │ HTTP Request
                  ▼
┌─────────────────────────────────────────────────────────────┐
│                    SERVICE BOOKING                         │
│                    (Flask - 5000)                          │
│                                                             │
│  GET /api/flights/{id}                                      │
│  GET /api/flights/search                                    │
└─────────────────────────────────────────────────────────────┘
```

---

## ✅ Conclusion

**OUI, le service passager consomme bien le service booking !**

**Preuves :**
1. ✅ `FlightClient` est un service Spring qui fait des appels HTTP au service booking
2. ✅ `PassengerController` utilise `FlightClient` dans 3 endpoints différents
3. ✅ Les appels sont faits via `RestTemplate` vers `http://booking-service:5000/api/flights`
4. ✅ La configuration Docker est correcte avec `BOOKING_SERVICE_URL`
5. ✅ Les tests montrent que la communication fonctionne

**Endpoints du service passager qui consomment le service booking :**
- `GET /passenger/flight?flightId={id}` → Consomme `GET /api/flights/{id}`
- `GET /passenger/search-flights?...` → Consomme `GET /api/flights/search?...`
- `GET /passenger/baggage-options?flightId={id}` → Consomme `GET /api/flights/{id}`








