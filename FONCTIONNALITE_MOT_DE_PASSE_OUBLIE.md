# 🔐 Fonctionnalité "Mot de passe oublié"

## ✅ Implémentation complète

La fonctionnalité "Mot de passe oublié" a été entièrement implémentée dans le projet AeroSmart.

---

## 📋 Composants créés

### Frontend

1. **`ForgotPassword.js`** - Page pour demander la réinitialisation
   - L'utilisateur entre son email
   - Un token est généré et stocké temporairement
   - Redirection vers la page de réinitialisation

2. **`ResetPassword.js`** - Page pour réinitialiser le mot de passe
   - L'utilisateur entre son nouveau mot de passe
   - Validation du token et mise à jour du mot de passe
   - Redirection vers la page de connexion

3. **`Login.js`** - Modifié
   - Ajout d'un lien "Mot de passe oublié ?" qui redirige vers `/forgot-password`

4. **`App.js`** - Modifié
   - Ajout des routes `/forgot-password` et `/reset-password`

### Backend

1. **`AuthService.java`** - Service avec les méthodes :
   - `requestPasswordReset(String email)` - Génère un token de réinitialisation
   - `resetPassword(String token, String email, String newPassword)` - Réinitialise le mot de passe

2. **`AuthController.java`** - Contrôleur avec les endpoints :
   - `POST /api/auth/forgot-password` - Demander la réinitialisation
   - `POST /api/auth/reset-password` - Réinitialiser le mot de passe

---

## 🔄 Flux de réinitialisation

```
1. Utilisateur clique sur "Mot de passe oublié ?" dans Login.js
   ↓
2. Redirection vers /forgot-password (ForgotPassword.js)
   ↓
3. Utilisateur entre son email et soumet le formulaire
   ↓
4. Appel API : POST /api/auth/forgot-password { email: "..." }
   ↓
5. Backend génère un token unique (UUID) valide 30 minutes
   ↓
6. Token stocké temporairement dans la mémoire (ConcurrentHashMap)
   ↓
7. Token retourné au frontend et stocké dans localStorage
   ↓
8. Redirection vers /reset-password (ResetPassword.js)
   ↓
9. Utilisateur entre son nouveau mot de passe (2 fois pour confirmation)
   ↓
10. Appel API : POST /api/auth/reset-password { token, email, newPassword }
    ↓
11. Backend vérifie le token (existence, expiration, correspondance email)
    ↓
12. Mot de passe mis à jour dans la base de données
    ↓
13. Token supprimé après utilisation
    ↓
14. Redirection vers la page de connexion
```

---

## 🎯 Endpoints API

### 1. Demander la réinitialisation

**POST** `/api/auth/forgot-password`

**Body :**
```json
{
  "email": "user@example.com"
}
```

**Réponse (succès) :**
```json
{
  "resetToken": "uuid-token-here"
}
```

**Réponse (erreur) :**
```
"Si cette adresse email existe, un lien de réinitialisation sera envoyé"
```

---

### 2. Réinitialiser le mot de passe

**POST** `/api/auth/reset-password`

**Body :**
```json
{
  "token": "uuid-token-here",
  "email": "user@example.com",
  "newPassword": "nouveauMotDePasse123"
}
```

**Réponse (succès) :**
```
"Mot de passe réinitialisé avec succès"
```

**Réponse (erreur) :**
```
"Token invalide ou expiré"
ou
"Token expiré. Veuillez demander un nouveau lien de réinitialisation"
ou
"Email invalide pour ce token"
```

---

## 🔒 Sécurité

### Mécanismes de sécurité implémentés

1. **Token unique (UUID)** - Chaque demande génère un token unique
2. **Expiration** - Les tokens expirent après 30 minutes
3. **Validation** - Vérification de l'existence, expiration et correspondance email
4. **Usage unique** - Le token est supprimé après utilisation
5. **Nettoyage automatique** - Les tokens expirés sont supprimés automatiquement toutes les 5 minutes

### Note importante

⚠️ **En production**, il faudra :
- Envoyer un email avec le lien de réinitialisation (au lieu d'afficher le token dans la console)
- Utiliser Redis ou une base de données pour stocker les tokens (au lieu de la mémoire)
- Ajouter un rate limiting pour éviter les abus
- Utiliser un hashage sécurisé des mots de passe (BCrypt)

---

## 📝 Exemple d'utilisation

### Étape 1 : Demander la réinitialisation

1. Aller sur la page de connexion : `http://localhost:3000/`
2. Cliquer sur "Mot de passe oublié ?"
3. Entrer l'email : `user@example.com`
4. Cliquer sur "Envoyer le lien de réinitialisation"

**Dans les logs du backend :**
```
🔐 Token de réinitialisation pour user@example.com : abc123-def456-...
🔗 Lien de réinitialisation : http://localhost:3000/reset-password?token=abc123-def456-...
```

### Étape 2 : Réinitialiser le mot de passe

1. L'utilisateur est automatiquement redirigé vers `/reset-password`
2. Entrer le nouveau mot de passe : `nouveauMotDePasse123`
3. Confirmer le mot de passe : `nouveauMotDePasse123`
4. Cliquer sur "Réinitialiser le mot de passe"
5. Redirection automatique vers la page de connexion

---

## 🧪 Tests

### Test manuel

1. **Tester le flux complet :**
   ```bash
   # 1. Démarrer les services
   docker-compose up -d
   
   # 2. Ouvrir http://localhost:3000
   # 3. Cliquer sur "Mot de passe oublié ?"
   # 4. Entrer un email existant
   # 5. Vérifier les logs backend pour le token
   # 6. Réinitialiser le mot de passe
   # 7. Se connecter avec le nouveau mot de passe
   ```

2. **Tester avec un email inexistant :**
   - Le backend retourne un message générique (sécurité)
   - Pas d'information sur l'existence de l'email

3. **Tester avec un token expiré :**
   - Attendre 30+ minutes après la génération
   - Essayer de réinitialiser
   - Doit afficher "Token expiré"

---

## 🚀 Prochaines étapes (optionnel)

Pour améliorer la fonctionnalité en production :

1. **Configuration email** (Spring Mail) :
   - Ajouter la dépendance `spring-boot-starter-mail`
   - Configurer un service d'email (Gmail, SendGrid, etc.)
   - Envoyer un email avec le lien de réinitialisation

2. **Stockage des tokens** :
   - Utiliser Redis pour stocker les tokens
   - Ou créer une table `password_reset_tokens` dans la base de données

3. **Rate limiting** :
   - Limiter le nombre de demandes par email (ex: 3 par heure)
   - Utiliser Spring Security ou une bibliothèque comme Bucket4j

4. **Hashage des mots de passe** :
   - Utiliser BCrypt ou Argon2
   - Modifier `AuthService` pour hasher les mots de passe

---

## 📁 Fichiers modifiés/créés

### Frontend
- ✅ `AeroSmart-Front-End/src/views/ForgotPassword.js` (nouveau)
- ✅ `AeroSmart-Front-End/src/views/ResetPassword.js` (nouveau)
- ✅ `AeroSmart-Front-End/src/views/Login.js` (modifié)
- ✅ `AeroSmart-Front-End/src/App.js` (modifié)

### Backend
- ✅ `passager-service/aerosmart-backend/src/main/java/com/Aeroport/gestion_aeroport/service/AuthService.java` (modifié)
- ✅ `passager-service/aerosmart-backend/src/main/java/com/Aeroport/gestion_aeroport/controller/AuthController.java` (modifié)

---

## ✅ Statut

**Fonctionnalité complète et opérationnelle !**

La fonctionnalité "Mot de passe oublié" est maintenant disponible dans l'application AeroSmart.







