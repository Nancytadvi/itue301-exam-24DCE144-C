const ALLOWED_SERVICE_TYPES = ['standard', 'express'];

const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity is required and cannot be empty.',
    });
  }

  if (typeof weightKg !== 'number' || !Number.isFinite(weightKg)) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a valid number.',
    });
  }

  const chosenService = serviceType !== undefined ? serviceType : 'standard';
  if (!ALLOWED_SERVICE_TYPES.includes(chosenService)) {
    return res.status(400).json({
      success: false,
      message: 'serviceType must be either standard or express.',
    });
  }

  next();
};

module.exports = validateParcel;
