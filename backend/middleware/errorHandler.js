const errorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid identifier for ${err.path}`;
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    const keys = Object.keys(err.keyPattern || {});
    if (keys.includes('doctorId') && keys.includes('appointmentDate')) {
      message = 'This time slot is already booked for the selected doctor. Please choose another slot.';
    } else if (keys.includes('email')) {
      message = 'An account with this email already exists.';
    } else if (keys.includes('appointmentId')) {
      message = 'A consultation record already exists for this appointment.';
    } else {
      message = `Duplicate value for ${keys.join(', ')}.`;
    }
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(', ');
  }

  if (process.env.NODE_ENV === 'development' && statusCode === 500) {
    console.error(err);
  }

  res.status(statusCode).json({ message });
};

module.exports = errorHandler;
