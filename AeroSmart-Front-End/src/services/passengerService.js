// src/api/passengerApi.js

// En dev (sans Docker) : REACT_APP_PASSENGER_API_URL=http://localhost:9090/passenger
// En prod (avec Nginx) : variable non définie → utilisera simplement /passenger
const PASSENGER_API_BASE_URL =
  process.env.REACT_APP_PASSENGER_API_URL || '/passenger';

// Fonction générique
const apiCall = async (endpoint, options = {}) => {
  const url = `${PASSENGER_API_BASE_URL}${endpoint}`;
  console.log('[Passenger API] calling:', url);

  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    // On remonte le code HTTP dans le message d’erreur
    const text = await response.text().catch(() => '');
    const err = new Error(
      `HTTP ${response.status} - ${response.statusText} - ${text}`
    );
    err.status = response.status;
    throw err;
  }

  // Si pas de contenu JSON (204 par ex.)
  if (response.status === 204) return null;

  return response.json();
};

// --------- Fonctions métier ---------

// Récupérer un passager par email
export const getPassengerByEmail = async (email) => {
  try {
    return await apiCall(`/email/${encodeURIComponent(email)}`);
  } catch (error) {
    if (error.status === 404) {
      return null; // pas trouvé = null
    }
    throw error;
  }
};

// Créer ou mettre à jour un passager
export const createOrUpdatePassenger = async (passengerData) => {
  return apiCall('/create-or-update', {
    method: 'POST',
    body: JSON.stringify(passengerData),
  });
};

// Créer un nouveau passager
export const createPassenger = async (passengerData) => {
  return apiCall('/create', {
    method: 'POST',
    body: JSON.stringify(passengerData),
  });
};

// Récupérer un passager par ID
export const getPassengerById = async (id) => {
  return apiCall(`/${id}`);
};

// Récupérer tous les passagers d'un utilisateur
export const getPassengersByUserId = async (userId) => {
  return apiCall(`/user/${userId}`);
};

// Mettre à jour un passager
export const updatePassenger = async (id, passengerData) => {
  return apiCall(`/${id}`, {
    method: 'PUT',
    body: JSON.stringify(passengerData),
  });
};

// Supprimer un passager
export const deletePassenger = async (id) => {
  return apiCall(`/${id}`, {
    method: 'DELETE',
  });
};

// Récupérer les options de bagages
export const getBaggageOptions = async (flightId = null) => {
  const endpoint = flightId
    ? `/baggage-options?flightId=${flightId}`
    : '/baggage-options';
  return apiCall(endpoint);
};
