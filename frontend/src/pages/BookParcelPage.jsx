import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  // Derived estimated charge computed during render (not stored in separate state)
  const parsedWeight = Number(weightKg);
  const estimatedCharge =
    Number.isFinite(parsedWeight) && parsedWeight > 0
      ? Math.round(
          serviceType === 'express'
            ? (50 + 20 * parsedWeight) * 1.5
            : 50 + 20 * parsedWeight
        )
      : 0;

  useEffect(() => {
    let ignore = false;

    const loadHubs = async () => {
      try {
        const res = await fetch(`${API_URL}/api/v1/hubs`);
        const json = await res.json();
        if (!ignore && res.ok && Array.isArray(json.data)) {
          setHubs(json.data);
          const firstOperational = json.data.find((h) => h.isOperational);
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          }
        }
      } catch {
        if (!ignore) {
          setError('Unable to load dispatch hubs.');
        }
      } finally {
        if (!ignore) {
          setHubsLoading(false);
        }
      }
    };

    loadHubs();
    return () => {
      ignore = true;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const json = await res.json();

      if (!res.ok) {
        setError(json.message || 'Unable to book parcel. Please verify your inputs.');
        return;
      }

      setBookedTrackingId(json.data.trackingId);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch {
      setError('Network error while booking parcel.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card" style={{ maxWidth: '580px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Book a Parcel</h1>
          <p className="page-subtitle">Enter parcel details to calculate charges and book.</p>
        </div>
      </div>

      {error && (
        <div className="alert-error" role="alert">
          {error}
        </div>
      )}

      {bookedTrackingId && (
        <div className="alert-success" role="status" aria-live="polite">
          Parcel booked successfully! Tracking ID: <strong>{bookedTrackingId}</strong>.{' '}
          <Link to="/my-parcels">View My Parcels</Link>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="originHubId">Origin Hub</label>
          <select
            id="originHubId"
            name="originHubId"
            value={originHubId}
            onChange={(e) => setOriginHubId(e.target.value)}
            disabled={hubsLoading}
            required
          >
            <option value="">
              {hubsLoading ? 'Loading hubs...' : 'Select an origin hub'}
            </option>
            {hubs.map((hub) => (
              <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                {hub.name} ({hub.city} - {hub.pincode})
                {!hub.isOperational ? ' [Inactive]' : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="destinationCity">Destination City</label>
          <input
            id="destinationCity"
            name="destinationCity"
            type="text"
            value={destinationCity}
            onChange={(e) => setDestinationCity(e.target.value)}
            placeholder="e.g. Mumbai"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="weightKg">Weight (kg) — 0.1 to 30 kg</label>
          <input
            id="weightKg"
            name="weightKg"
            type="number"
            min="0.1"
            max="30"
            step="0.1"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            required
          />
        </div>

        <fieldset className="radio-fieldset">
          <legend>Service Type</legend>
          <div className="radio-row">
            <label className="radio-option">
              <input
                type="radio"
                name="serviceType"
                value="standard"
                checked={serviceType === 'standard'}
                onChange={(e) => setServiceType(e.target.value)}
              />
              Standard
            </label>
            <label className="radio-option">
              <input
                type="radio"
                name="serviceType"
                value="express"
                checked={serviceType === 'express'}
                onChange={(e) => setServiceType(e.target.value)}
              />
              Express (1.5x)
            </label>
          </div>
        </fieldset>

        <div className="estimate-box" aria-live="polite">
          Estimated charge: ₹{estimatedCharge}
        </div>

        <button type="submit" className="btn-primary" disabled={submitting || hubsLoading}>
          {submitting ? 'Booking...' : 'Book Parcel'}
        </button>
      </form>
    </section>
  );
}
