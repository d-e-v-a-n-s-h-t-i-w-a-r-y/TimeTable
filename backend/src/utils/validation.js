/**
 * Validation Utilities
 */

const mongoose = require('mongoose');

/**
 * Check if a string is a valid MongoDB ObjectId
 */
const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

/**
 * Validate ObjectId middleware
 */
const validateObjectId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];
    if (id && !isValidObjectId(id)) {
      return res.status(400).json({ 
        message: `Invalid ${paramName} format. Must be a valid MongoDB ObjectId.` 
      });
    }
    next();
  };
};

module.exports = {
  isValidObjectId,
  validateObjectId,
};
