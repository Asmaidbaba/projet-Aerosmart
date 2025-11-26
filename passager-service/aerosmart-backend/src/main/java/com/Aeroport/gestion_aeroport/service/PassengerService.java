package com.Aeroport.gestion_aeroport.service;

import com.Aeroport.gestion_aeroport.entity.passager;
import com.Aeroport.gestion_aeroport.repository.PassagerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class PassengerService {

    @Autowired
    private PassagerRepository passagerRepository;

    public List<passager> getAllPassengers() {
        return passagerRepository.findAll();
    }

    public Optional<passager> getPassengerById(Long id) {
        return passagerRepository.findById(id);
    }

    public Optional<passager> getPassengerByEmail(String email) {
        return passagerRepository.findByEmail(email);
    }

    public List<passager> getPassengersByUserId(Long userId) {
        return passagerRepository.findByUserId(userId);
    }

    public passager createOrUpdatePassenger(passager passenger) {
        // Si un passager avec cet email existe déjà, on le met à jour
        Optional<passager> existingPassenger = passagerRepository.findByEmail(passenger.getEmail());
        
        if (existingPassenger.isPresent()) {
            passager existing = existingPassenger.get();
            // Mettre à jour les informations
            existing.setName(passenger.getName());
            existing.setTelephone(passenger.getTelephone());
            existing.setCodePays(passenger.getCodePays());
            existing.setCivilite(passenger.getCivilite());
            existing.setSeatNumber(passenger.getSeatNumber());
            if (passenger.getUserId() != null) {
                existing.setUserId(passenger.getUserId());
            }
            return passagerRepository.save(existing);
        } else {
            // Créer un nouveau passager
            return passagerRepository.save(passenger);
        }
    }

    public passager createPassenger(passager passenger) {
        return passagerRepository.save(passenger);
    }

    public passager updatePassenger(Long id, passager passengerDetails) {
        passager passenger = passagerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Passenger not found"));

        passenger.setName(passengerDetails.getName());
        passenger.setEmail(passengerDetails.getEmail());
        passenger.setTelephone(passengerDetails.getTelephone());
        passenger.setCodePays(passengerDetails.getCodePays());
        passenger.setCivilite(passengerDetails.getCivilite());
        passenger.setSeatNumber(passengerDetails.getSeatNumber());

        return passagerRepository.save(passenger);
    }

    public void deletePassenger(Long id) {
        passagerRepository.deleteById(id);
    }
}

