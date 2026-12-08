const STATUS_COLORS = {
  booked: { backgroundColor: '#dbeafe', color: '#1d4ed8' },
  'in-transit': { backgroundColor: '#ffedd5', color: '#c2410c' },
  'out-for-delivery': { backgroundColor: '#f3e8ff', color: '#7e22ce' },
  delivered: { backgroundColor: '#dcfce7', color: '#15803d' },
  cancelled: { backgroundColor: '#e5e7eb', color: '#4b5563' },
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeStyle = STATUS_COLORS[status] || { backgroundColor: '#e5e7eb', color: '#374151' };

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <span className="parcel-tracking">{trackingId}</span>
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
        </div>
        <span className="status-badge" style={badgeStyle}>
          {status}
        </span>
      </div>

      <div className="parcel-details">
        <div className="detail-item">
          <span className="detail-label">Destination</span>
          <span className="detail-value">{destinationCity}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Weight</span>
          <span className="detail-value">{weightKg} kg</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Service</span>
          <span className="detail-value">{serviceType}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Charge</span>
          <span className="detail-value">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn-danger"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
