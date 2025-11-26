package com.Aeroport.gestion_aeroport.service;

import com.Aeroport.gestion_aeroport.entity.User;
import com.Aeroport.gestion_aeroport.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;
    
    // Stockage temporaire des tokens de réinitialisation (en production, utiliser Redis ou DB)
    private static final ConcurrentHashMap<String, ResetTokenInfo> resetTokens = new ConcurrentHashMap<>();
    private static final ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1);
    private static final long TOKEN_EXPIRY_MINUTES = 30; // Token valide 30 minutes
    
    static {
        // Nettoyer les tokens expirés toutes les 5 minutes
        scheduler.scheduleAtFixedRate(() -> {
            long now = System.currentTimeMillis();
            resetTokens.entrySet().removeIf(entry -> 
                now > entry.getValue().getExpiryTime()
            );
        }, 5, 5, TimeUnit.MINUTES);
    }

    public User register(User user) {
        if (userRepository.existsByUsername(user.getUsername())) {
            throw new RuntimeException("Username déjà utilisé");
        }
        
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email déjà utilisé");
        }
        
        return userRepository.save(user);
    }

    public User login(String username, String password) {
        Optional<User> user = userRepository.findByUsername(username);
        
        if (user.isEmpty()) {
            throw new RuntimeException("Utilisateur non trouvé");
        }
        
        // ✅ SUPPRIMEZ CETTE PARTIE :
        // if (!user.get().isEnabled()) {
        //     throw new RuntimeException("Compte désactivé");
        // }
        
        if (!user.get().getPassword().equals(password)) {
            throw new RuntimeException("Mot de passe incorrect");
        }
        
        return user.get();
    }
    
    /**
     * Demander la réinitialisation du mot de passe
     * Génère un token et le stocke temporairement
     */
    public String requestPasswordReset(String email) {
        Optional<User> user = userRepository.findByEmail(email);
        
        if (user.isEmpty()) {
            // Pour des raisons de sécurité, on ne révèle pas si l'email existe
            throw new RuntimeException("Si cette adresse email existe, un lien de réinitialisation sera envoyé");
        }
        
        // Générer un token unique
        String token = UUID.randomUUID().toString();
        long expiryTime = System.currentTimeMillis() + (TOKEN_EXPIRY_MINUTES * 60 * 1000);
        
        // Stocker le token avec l'email et la date d'expiration
        resetTokens.put(token, new ResetTokenInfo(email, expiryTime));
        
        // En production, envoyer un email avec le lien de réinitialisation
        // Pour l'instant, on retourne juste le token (à supprimer en production)
        System.out.println("🔐 Token de réinitialisation pour " + email + " : " + token);
        System.out.println("🔗 Lien de réinitialisation : http://localhost:3000/reset-password?token=" + token);
        
        return token;
    }
    
    /**
     * Réinitialiser le mot de passe avec un token
     */
    public void resetPassword(String token, String email, String newPassword) {
        // Vérifier que le token existe
        ResetTokenInfo tokenInfo = resetTokens.get(token);
        
        if (tokenInfo == null) {
            throw new RuntimeException("Token invalide ou expiré");
        }
        
        // Vérifier que le token n'est pas expiré
        if (System.currentTimeMillis() > tokenInfo.getExpiryTime()) {
            resetTokens.remove(token);
            throw new RuntimeException("Token expiré. Veuillez demander un nouveau lien de réinitialisation");
        }
        
        // Vérifier que l'email correspond au token
        if (!tokenInfo.getEmail().equals(email)) {
            throw new RuntimeException("Email invalide pour ce token");
        }
        
        // Trouver l'utilisateur
        Optional<User> user = userRepository.findByEmail(email);
        if (user.isEmpty()) {
            throw new RuntimeException("Utilisateur non trouvé");
        }
        
        // Mettre à jour le mot de passe
        User userToUpdate = user.get();
        userToUpdate.setPassword(newPassword);
        userRepository.save(userToUpdate);
        
        // Supprimer le token après utilisation
        resetTokens.remove(token);
    }
    
    /**
     * Classe interne pour stocker les informations du token
     */
    private static class ResetTokenInfo {
        private String email;
        private long expiryTime;
        
        public ResetTokenInfo(String email, long expiryTime) {
            this.email = email;
            this.expiryTime = expiryTime;
        }
        
        public String getEmail() {
            return email;
        }
        
        public long getExpiryTime() {
            return expiryTime;
        }
    }
}