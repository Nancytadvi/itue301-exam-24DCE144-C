import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

export default function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    let ignore = false;

    const loadAgentData = async () => {
      setLoading(true);
      setError('');

      try {
        const [hubsRes, parcelsRes] = await Promise.all([
          fetch(`${API_URL}/api/v1/hubs`),
          fetch(`${API_URL}/api/v1/parcels`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (parcelsRes.status === 401) {
          logout();
          navigate('/');
          return;
        }

        const hubsJson = await hubsRes.json();
        const parcelsJson = await parcelsRes.json();

        if (!ignore) {
          if (hubsRes.ok) setHubs(hubsJson.data || []);
          if (parcelsRes.ok) setParcels(parcelsJson.data || []);
        }
      } catch {
        if (!ignore) {
          setError('Unable to load agent dashboard data.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadAgentData();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  const handleToggleHub = async (hubId) => {
    setError('');
    setFeedback('');

    try {
      const res = await fetch(`${API_URL}/api/v1/hubs/${hubId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const json = await res.json();
      if (!res.ok) {
        setError(json.message || 'Unable to update hub status.');
        return;
      }

      setHubs((prev) => prev.map((h) => (h._id === json.data._id ? json.data : h)));
      setFeedback(`Updated "${json.data.name}" operational status (hub cache invalidated).`);
    } catch {
      setError('Network error while updating hub.');
    }
  };

  const getNextStatus = (currentStatus) => {
    const idx = STATUS_FLOW.indexOf(currentStatus);
    if (idx === -1 || idx >= STATUS_FLOW.length - 1) return null;
    return STATUS_FLOW[idx + 1];
  };

  const handleAdvanceStatus = async (parcelId, nextStatus) => {
    setError('');
    setFeedback('');

    try {
      const res = await fetch(`${API_URL}/api/v1/parcels/${parcelId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const json = await res.json();
      if (!res.ok) {
        setError(json.message || 'Unable to update parcel status.');
        return;
      }

      setParcels((prev) =>
        prev.map((p) => (p._id === json.data._id ? { ...p, status: json.data.status } : p))
      );
      setFeedback(`Parcel ${json.data.trackingId} moved to "${json.data.status}".`);
    } catch {
      setError('Network error while updating parcel status.');
    }
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Delivery Agent Panel</h1>
          <p className="page-subtitle">
            Manage dispatch hub availability and advance parcel delivery stages.
          </p>
        </div>
      </div>

      {error && (
        <div className="alert-error" role="alert">
          {error}
        </div>
      )}

      {feedback && (
        <div className="alert-success" role="status" aria-live="polite">
          {feedback}
        </div>
      )}

      {loading ? (
        <div className="card empty-state">Loading agent data...</div>
      ) : (
        <>
          <div className="card section-gap">
            <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>Hub Operations</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Hub Name</th>
                    <th>City</th>
                    <th>Pincode</th>
                    <th>Operational</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {hubs.map((hub) => (
                    <tr key={hub._id}>
                      <td>{hub.name}</td>
                      <td>{hub.city}</td>
                      <td>{hub.pincode}</td>
                      <td>{hub.isOperational ? 'Active' : 'Inactive'}</td>
                      <td>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => handleToggleHub(hub._id)}
                        >
                          {hub.isOperational ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>Parcel Status Updates</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Tracking ID</th>
                    <th>Destination</th>
                    <th>Service</th>
                    <th>Current Status</th>
                    <th>Next Stage</th>
                  </tr>
                </thead>
                <tbody>
                  {parcels.map((parcel) => {
                    const nextStatus = getNextStatus(parcel.status);
                    return (
                      <tr key={parcel._id}>
                        <td>{parcel.trackingId}</td>
                        <td>{parcel.destinationCity}</td>
                        <td>{parcel.serviceType}</td>
                        <td>{parcel.status}</td>
                        <td>
                          {nextStatus ? (
                            <button
                              type="button"
                              className="btn-primary"
                              style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem' }}
                              onClick={() => handleAdvanceStatus(parcel._id, nextStatus)}
                            >
                              Mark {nextStatus}
                            </button>
                          ) : (
                            <span style={{ color: 'var(--muted)' }}>No further updates</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
