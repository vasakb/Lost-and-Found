const mongoose = require('mongoose');
require('dotenv').config();

const LOCAL_MONGO_URI = 'mongodb://127.0.0.1:27017/Lost_and_Found';

const sanitizeMongoUri = (uri) => {
    if (!uri) return '';
    let clean = uri.trim();
    if ((clean.startsWith('"') && clean.endsWith('"')) || (clean.startsWith("'") && clean.endsWith("'"))) {
        clean = clean.slice(1, -1).trim();
    }
    return clean;
};

const mongoUri = sanitizeMongoUri(process.env.MONGO_URI) || LOCAL_MONGO_URI;

mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 15000 })
    .then(() => {
        console.log('mongo-db connected to the server sucessfully');
    })
    .catch((err) => {
        console.log('Atlas connection failed, falling back to local MongoDB:', err.message);

        if (mongoUri !== LOCAL_MONGO_URI) {
            mongoose.connect(LOCAL_MONGO_URI, { serverSelectionTimeoutMS: 3000 })
                .then(() => {
                    console.log('connected to local database (Lost_and_Found) successfully!');
                })
                .catch((localErr) => {
                    console.log('local database error:', localErr.message);
                });
        }
    });

module.exports = mongoose.connection;
