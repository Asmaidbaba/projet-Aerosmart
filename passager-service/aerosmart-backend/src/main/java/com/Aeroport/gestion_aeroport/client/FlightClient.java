package com.Aeroport.gestion_aeroport.client;

import com.Aeroport.gestion_aeroport.model.FlightResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.util.Arrays;
import java.util.List;

@Service
public class FlightClient {

    @Autowired
    private RestTemplate restTemplate;

    // URL du service booking - peut être configurée via variable d'environnement
    // En Docker : http://booking-service:5000/api/flights
    // En local : http://localhost:5000/api/flights
    // Via ngrok : https://your-ngrok-url.ngrok-f.app/api/flights
    private final String BASE_URL;

    public FlightClient() {
        // Récupérer l'URL depuis les variables d'environnement ou utiliser la valeur par défaut
        String bookingServiceUrl = System.getenv("BOOKING_SERVICE_URL");
        if (bookingServiceUrl == null || bookingServiceUrl.isEmpty()) {
            // Valeur par défaut pour le développement local
            BASE_URL = "http://localhost:5000/api/flights";
        } else {
            BASE_URL = bookingServiceUrl + "/api/flights";
        }
    }

    /**
     * 🔹 Récupérer un vol par ID
     * Exemple : GET /api/flights/1
     */
    public FlightResponse getFlightById(Long id) {
        String url = BASE_URL + "/" + id;
        return restTemplate.getForObject(url, FlightResponse.class);
    }

    /**
     * 🔹 Rechercher des vols selon paramètres
     * Exemple :
     * GET /api/flights/search?from=A&to=B&date=2024-11-21&passengers=1
     */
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
