package com.Aeroport.gestion_aeroport.controller;

import com.Aeroport.gestion_aeroport.client.FlightClient;
import com.Aeroport.gestion_aeroport.entity.passager;
import com.Aeroport.gestion_aeroport.model.FlightResponse;
import com.Aeroport.gestion_aeroport.service.PassengerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/passenger")
@CrossOrigin(origins = "http://localhost:3000")
public class PassengerController {

    @Autowired
    private FlightClient flightClient;

    @Autowired
    private PassengerService passengerService;

    // Test simple : http://localhost:9090/passenger/test
    @GetMapping("/test")
    public String test() {
        return "Passenger controller OK";
    }

    // Détail d'un vol : http://localhost:9090/passenger/flight?flightId=1
    @GetMapping("/flight")
    public FlightResponse getFlight(@RequestParam Long flightId) {
        return flightClient.getFlightById(flightId);
    }

    // Recherche de vols :
    // http://localhost:9090/passenger/search-flights?from=Casablanca&to=Agadir&date=2024-11-25&passengers=1
    @GetMapping("/search-flights")
    public List<FlightResponse> searchFlights(
            @RequestParam String from,
            @RequestParam String to,
            @RequestParam String date,
            @RequestParam int passengers
    ) {
        return flightClient.searchFlights(from, to, date, passengers);
    }

    // ===== NOUVEAUX ENDPOINTS POUR LA GESTION DES PASSAGERS =====

    // Récupérer tous les passagers
    @GetMapping("/all")
    public ResponseEntity<List<passager>> getAllPassengers() {
        try {
            List<passager> passengers = passengerService.getAllPassengers();
            return ResponseEntity.ok(passengers);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Récupérer un passager par ID
    @GetMapping("/{id}")
    public ResponseEntity<passager> getPassengerById(@PathVariable Long id) {
        try {
            Optional<passager> passenger = passengerService.getPassengerById(id);
            return passenger.map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Récupérer un passager par email
    @GetMapping("/email/{email}")
    public ResponseEntity<passager> getPassengerByEmail(@PathVariable String email) {
        try {
            Optional<passager> passenger = passengerService.getPassengerByEmail(email);
            return passenger.map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Récupérer tous les passagers d'un utilisateur
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<passager>> getPassengersByUserId(@PathVariable Long userId) {
        try {
            List<passager> passengers = passengerService.getPassengersByUserId(userId);
            return ResponseEntity.ok(passengers);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Créer ou mettre à jour un passager (si existe déjà par email, on met à jour)
    @PostMapping("/create-or-update")
    public ResponseEntity<passager> createOrUpdatePassenger(@RequestBody passager passenger) {
        try {
            passager savedPassenger = passengerService.createOrUpdatePassenger(passenger);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedPassenger);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Créer un nouveau passager
    @PostMapping("/create")
    public ResponseEntity<passager> createPassenger(@RequestBody passager passenger) {
        try {
            passager savedPassenger = passengerService.createPassenger(passenger);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedPassenger);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Mettre à jour un passager
    @PutMapping("/{id}")
    public ResponseEntity<passager> updatePassenger(@PathVariable Long id, @RequestBody passager passengerDetails) {
        try {
            passager updatedPassenger = passengerService.updatePassenger(id, passengerDetails);
            return ResponseEntity.ok(updatedPassenger);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Supprimer un passager
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePassenger(@PathVariable Long id) {
        try {
            passengerService.deletePassenger(id);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // ===== GESTION DES BAGAGES =====

    /**
     * Récupérer les options de bagages disponibles
     * GET /passenger/baggage-options?flightId=1
     */
    @GetMapping("/baggage-options")
    public ResponseEntity<?> getBaggageOptions(@RequestParam(required = false) Long flightId) {
        try {
            // Options de bagages standard
            List<BaggageOption> baggageOptions = List.of(
                new BaggageOption("standard", "Standard", "Parfait pour les voyages légers", 0, true,
                    List.of(
                        new BaggageItem("suitcase", "1 bagage cabine 1 x 10 kg", "(max 20 x 40 x 55 cm)", true, 0),
                        new BaggageItem("briefcase", "1 sac", "(max 20 x 33 x 25 cm)", true, 0)
                    )),
                new BaggageOption("supplementaire", "Supplémentaire", "Idéal pour les longs séjours", 2140, false,
                    List.of(
                        new BaggageItem("suitcase", "1er bagage 23 kg", "(max 23 kg, 158 cm au total)", false, 640),
                        new BaggageItem("suitcase", "2e bagage 23 kg", "(max 23 kg, 158 cm au total)", false, 1500),
                        new BaggageItem("briefcase", "1 sac", "(max 20 x 33 x 25 cm)", true, 0)
                    )),
                new BaggageOption("excedent", "Excédent", "Pour bagages spéciaux ou surpoids", 1850, false,
                    List.of(
                        new BaggageItem("scale", "Bagages en surpoids", "(entre 23 et 32 kg)", false, 1850),
                        new BaggageItem("briefcase", "1 sac", "(max 20 x 33 x 25 cm)", true, 0)
                    ))
            );

            // Si un flightId est fourni, récupérer les infos du vol
            FlightResponse flightInfo = null;
            if (flightId != null) {
                try {
                    flightInfo = flightClient.getFlightById(flightId);
                } catch (Exception e) {
                    // Si le vol n'est pas trouvé, continuer sans les infos du vol
                    System.out.println("Flight not found: " + flightId);
                }
            }

            BaggageResponse response = new BaggageResponse(baggageOptions, flightInfo);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error retrieving baggage options: " + e.getMessage());
        }
    }

    // Classes internes pour la réponse
    public static class BaggageResponse {
        private List<BaggageOption> baggageOptions;
        private FlightResponse flightInfo;

        public BaggageResponse(List<BaggageOption> baggageOptions, FlightResponse flightInfo) {
            this.baggageOptions = baggageOptions;
            this.flightInfo = flightInfo;
        }

        public List<BaggageOption> getBaggageOptions() { return baggageOptions; }
        public void setBaggageOptions(List<BaggageOption> baggageOptions) { this.baggageOptions = baggageOptions; }
        public FlightResponse getFlightInfo() { return flightInfo; }
        public void setFlightInfo(FlightResponse flightInfo) { this.flightInfo = flightInfo; }
    }

    public static class BaggageOption {
        private String id;
        private String title;
        private String description;
        private double price;
        private boolean included;
        private List<BaggageItem> items;

        public BaggageOption(String id, String title, String description, double price, boolean included, List<BaggageItem> items) {
            this.id = id;
            this.title = title;
            this.description = description;
            this.price = price;
            this.included = included;
            this.items = items;
        }

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public double getPrice() { return price; }
        public void setPrice(double price) { this.price = price; }
        public boolean isIncluded() { return included; }
        public void setIncluded(boolean included) { this.included = included; }
        public List<BaggageItem> getItems() { return items; }
        public void setItems(List<BaggageItem> items) { this.items = items; }
    }

    public static class BaggageItem {
        private String icon;
        private String text;
        private String detail;
        private boolean included;
        private double price;

        public BaggageItem(String icon, String text, String detail, boolean included, double price) {
            this.icon = icon;
            this.text = text;
            this.detail = detail;
            this.included = included;
            this.price = price;
        }

        public String getIcon() { return icon; }
        public void setIcon(String icon) { this.icon = icon; }
        public String getText() { return text; }
        public void setText(String text) { this.text = text; }
        public String getDetail() { return detail; }
        public void setDetail(String detail) { this.detail = detail; }
        public boolean isIncluded() { return included; }
        public void setIncluded(boolean included) { this.included = included; }
        public double getPrice() { return price; }
        public void setPrice(double price) { this.price = price; }
    }
}
