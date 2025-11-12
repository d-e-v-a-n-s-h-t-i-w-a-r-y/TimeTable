/**
 * MongoDB Connection Configuration
 * SRS: TMS-NF-001 (Database connectivity)
 */

const mongoose = require('mongoose');
const logger = require('./logger');

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not defined in environment variables');
    }

    const conn = await mongoose.connect(process.env.MONGO_URI);

    logger.info(`MongoDB Connected: ${conn.connection.host}`);
    console.log(`✓ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error(`MongoDB connection error: ${error.message}`);
    console.error(`✗ MongoDB connection error: ${error.message}`);
    console.error('Please ensure MongoDB is running and MONGO_URI is correct in .env file');
    process.exit(1);
  }
};

module.exports = connectDB;
