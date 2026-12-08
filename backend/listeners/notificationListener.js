const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', (payload) => {
  try {
    const { trackingId, destinationCity, email } = payload || {};
    console.log(
      `[NOTIFY] start ${new Date().toISOString()} | Sending SMS for ${trackingId} to ${email} (Destination: ${destinationCity})`
    );

    setTimeout(() => {
      try {
        console.log(
          `[NOTIFY] done ${new Date().toISOString()} | SMS notification sent for ${trackingId} to ${email}`
        );
      } catch (innerErr) {
        console.error('[NOTIFY] error during delayed notification:', innerErr.message);
      }
    }, 2000);
  } catch (err) {
    console.error('[NOTIFY] error in listener:', err.message);
  }
});

module.exports = parcelEvents;
