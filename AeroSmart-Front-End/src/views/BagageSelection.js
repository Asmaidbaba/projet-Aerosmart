import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/BagageSelection.css';
import Header from '../components/Header';
import { getBaggageOptions } from '../services/passengerService';

export default function BaggageSelection() {
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [flightInfo, setFlightInfo] = useState(null);
  const [baggageOptions, setBaggageOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Charger les informations du vol et les options de bagages depuis le service passager
  useEffect(() => {
    const loadBaggageOptions = async () => {
      try {
        setLoading(true);
        setError(null);

        // Récupérer les informations du vol depuis localStorage
        const storedFlight = localStorage.getItem('selectedFlight');
        if (!storedFlight) {
          setError('Aucune information de vol trouvée');
          setLoading(false);
          return;
        }

        const flightData = JSON.parse(storedFlight);
        setFlightInfo(flightData);

        // Appeler le service passager pour récupérer les options de bagages
        console.log('📦 Chargement des options de bagages depuis le service passager...');
        const response = await getBaggageOptions(flightData.id);
        
        console.log('✅ Options de bagages reçues:', response);

        if (response && response.baggageOptions) {
          // Convertir les options du service passager vers le format attendu
          const convertedOptions = response.baggageOptions.map(option => ({
            id: option.id,
            title: option.title,
            description: option.description,
            price: option.price || 0,
            items: option.items || []
          }));
          
          setBaggageOptions(convertedOptions);
        } else {
          // Fallback vers les données statiques si le format est différent
          console.warn('Format de réponse inattendu, utilisation des données par défaut');
          setBaggageOptions(getDefaultBaggageOptions());
        }
        
      } catch (error) {
        console.error('❌ Erreur lors du chargement des options de bagages:', error);
        setError('Impossible de charger les options de bagages');
        // En cas d'erreur, utiliser les options par défaut
        setBaggageOptions(getDefaultBaggageOptions());
      } finally {
        setLoading(false);
      }
    };

    loadBaggageOptions();
  }, []);

  // Options de bagages par défaut en cas d'erreur
  const getDefaultBaggageOptions = () => {
    return [
      {
        id: 'standard',
        title: 'Standard',
        price: 0,
        description: 'Parfait pour les voyages légers',
        items: [
          {
            icon: 'suitcase',
            text: '1 bagage cabine 1 x 10 kg',
            detail: '(max 20 x 40 x 55 cm)',
            included: true
          },
          {
            icon: 'briefcase',
            text: '1 sac',
            detail: '(max 20 x 33 x 25 cm)',
            included: true
          }
        ]
      },
      {
        id: 'supplementaire',
        title: 'Supplémentaire',
        price: 2140,
        description: 'Idéal pour les longs séjours',
        items: [
          {
            icon: 'suitcase',
            text: '1er bagage 23 kg',
            detail: '(max 23 kg, 158 cm au total)',
            included: false,
            price: 640
          },
          {
            icon: 'suitcase',
            text: '2e bagage 23 kg',
            detail: '(max 23 kg, 158 cm au total)',
            included: false,
            price: 1500
          },
          {
            icon: 'briefcase',
            text: '1 sac',
            detail: '(max 20 x 33 x 25 cm)',
            included: true
          }
        ]
      },
      {
        id: 'excedent',
        title: 'Excédent',
        price: 1850,
        description: 'Pour bagages spéciaux ou surpoids',
        items: [
          {
            icon: 'scale',
            text: 'Bagages en surpoids',
            detail: '(entre 23 et 32 kg)',
            included: false,
            price: 1850
          },
          {
            icon: 'briefcase',
            text: '1 sac',
            detail: '(max 20 x 33 x 25 cm)',
            included: true
          }
        ]
      }
    ];
  };


  // Vos fonctions existantes restent les mêmes
  const getIcon = (iconType) => {
    switch (iconType) {
      case 'suitcase':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1f2937" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="7" width="18" height="13" rx="2" />
            <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
        );
      case 'briefcase':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1f2937" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="7" width="20" height="14" rx="2" />
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
          </svg>
        );
      case 'scale':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1f2937" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v18" />
            <path d="m3 9 3-3 3 3" />
            <path d="m15 9 3-3 3 3" />
            <path d="M3 15h6" />
            <path d="M15 15h6" />
          </svg>
        );
      default:
        return null;
    }
  };

  const ArrowLeftIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5">
      <path d="M19 12H5M12 19l-7-7 7-7" />
    </svg>
  );

  const InfoIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="16" x2="12" y2="12"/>
      <line x1="12" y1="8" x2="12.01" y2="8"/>
    </svg>
  );

  const handleBack = () => {
    navigate(-1);
  };

  const handleContinue = () => {
    if (selectedPlan && flightInfo) {
      const selectedPlanData = baggageOptions.find(plan => plan.id === selectedPlan);
      
      if (!selectedPlanData) {
        console.error('Plan de bagage sélectionné non trouvé');
        return;
      }
      
      // Récupérer les informations du passager depuis localStorage
      const passengerInfo = JSON.parse(localStorage.getItem('passengerInfo') || '{}');
      
      // Préparer les données pour la réservation
      const bookingData = {
        flightInfo: {
          id: flightInfo.id,
          from: flightInfo.from || flightInfo.departure_city,
          to: flightInfo.to || flightInfo.arrival_city,
          departureTime: flightInfo.departureTime || flightInfo.departure_time,
          arrivalTime: flightInfo.arrivalTime || flightInfo.arrival_time,
          price: flightInfo.price,
          flight_number: flightInfo.flight_number,
          airline: flightInfo.airline,
          departure_airport: flightInfo.departure_airport,
          arrival_airport: flightInfo.arrival_airport
        },
        passenger: passengerInfo,
        baggageSelection: {
          plan: selectedPlanData.title,
          planId: selectedPlanData.id,
          totalPrice: getTotalPrice(selectedPlanData),
          selectedOptions: selectedPlanData.items.filter(item => !item.included),
          items: selectedPlanData.items
        },
        totalPrice: (flightInfo.price || 0) + getTotalPrice(selectedPlanData)
      };

      console.log('📋 Données pour réservation:', bookingData);
      
      // Stocker pour la page de réservation
      localStorage.setItem('bookingData', JSON.stringify(bookingData));
      
      // Navigation vers la page de réservation (formulaire)
      console.log('➡️ Redirection vers la page de réservation...');
      navigate('/formulaire', { 
        state: bookingData
      });
    } else {
      console.warn('⚠️ Veuillez sélectionner un plan de bagage');
    }
  };

  const getTotalPrice = (plan) => {
    if (plan.price !== null) {
      return plan.price;
    }
    return plan.items.reduce((total, item) => total + (item.price || 0), 0);
  };

  if (loading) {
    return (
      <div className="baggage-page">
        <Header currentStep={2} />
        <div className="loading">Chargement des options de bagages...</div>
      </div>
    );
  }

  if (error && !baggageOptions.length) {
    return (
      <div className="baggage-page">
        <Header currentStep={2} />
        <div className="loading" style={{ color: 'red' }}>
          {error}
          <br />
          <button onClick={() => window.location.reload()} style={{ marginTop: '10px', padding: '10px' }}>
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  if (!flightInfo) {
    return (
      <div className="baggage-page">
        <Header currentStep={2} />
        <div className="loading">Aucune information de vol trouvée. Veuillez sélectionner un vol.</div>
        <button onClick={() => navigate('/home')} style={{ marginTop: '10px', padding: '10px' }}>
          Retour à l'accueil
        </button>
      </div>
    );
  }

  return (
    <div className="baggage-page">
      <Header currentStep={2} />

      <div className="baggage-content">
        <div className="baggage-header">
          <button className="back-button" onClick={handleBack}>
            <ArrowLeftIcon />
            Retour
          </button>
          <h2 className="baggage-title">Sélection des bagages</h2>
          <div className="route-info">
            <span className="departure">{flightInfo.from}</span>
            <span className="separator">→</span>
            <span className="arrival">{flightInfo.to}</span>
            <span className="flight-time">{flightInfo.departureTime} - {flightInfo.arrivalTime}</span>
          </div>
        </div>

        <div className="pricing-info">
          <div className="info-icon">
            <InfoIcon />
          </div>
          <div className="info-text">
            <strong>Tarifs transparents :</strong> Tous les prix sont indiqués en MAD et incluent les taxes
          </div>
        </div>

        <div className="baggage-cards">
          {baggageOptions.map((plan) => {
            const totalPrice = getTotalPrice(plan);
            
            return (
              <div
                key={plan.id}
                onClick={() => setSelectedPlan(plan.id)}
                className={`baggage-card ${selectedPlan === plan.id ? 'baggage-card-selected' : ''}`}
              >
                <div className="card-header">
                  <div className="card-title-section">
                    <div className="card-title">{plan.title}</div>
                    <div className="card-description">{plan.description}</div>
                  </div>
                  <div className="card-price-section">
                    <div className="card-price">{totalPrice.toLocaleString()} MAD</div>
                    <div className="price-detail">Supplément bagages</div>
                  </div>
                </div>
                
                <div className="card-list">
                  {plan.items.map((item, idx) => (
                    <div key={idx} className="card-item">
                      <div className="item-icon">
                        {getIcon(item.icon)}
                      </div>
                      <div className="item-text">
                        <div className="item-main">{item.text}</div>
                        {item.detail && <div className="item-detail">{item.detail}</div>}
                      </div>
                      <div className="item-price">
                        {item.included ? (
                          <span className="included">Inclus</span>
                        ) : item.price ? (
                          <span className="item-price-amount">{item.price.toLocaleString()} MAD</span>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="card-total">
                  <span>Total bagages :</span>
                  <strong>{totalPrice.toLocaleString()} MAD</strong>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flight-price-summary">
          <div className="price-breakdown">
            <div className="price-item">
              <span>Vol {flightInfo.from} → {flightInfo.to}</span>
              <span>{flightInfo.price.toLocaleString()} MAD</span>
            </div>
            <div className="price-item">
              <span>Supplément bagages</span>
              <span>
                {selectedPlan ? 
                  `${getTotalPrice(baggageOptions.find(p => p.id === selectedPlan)).toLocaleString()} MAD` : 
                  '0 MAD'
                }
              </span>
            </div>
            <div className="price-total">
              <span>Total</span>
              <span>
              {(flightInfo.price + (selectedPlan ? getTotalPrice(baggageOptions.find(p => p.id === selectedPlan)) : 0)).toLocaleString()} MAD
              </span>
            </div>
          </div>
        </div>

        <div className="baggage-actions">
          <button 
            className={`continue-button ${selectedPlan ? 'continue-button-active' : ''}`}
            onClick={handleContinue}
            disabled={!selectedPlan}
          >
            {selectedPlan ? 
              `Continuer - ${(flightInfo.price + getTotalPrice(baggageOptions.find(p => p.id === selectedPlan))).toLocaleString()} MAD` : 
              'Sélectionnez une option'
            }
          </button>
        </div>
      </div>
    </div>
  );
}