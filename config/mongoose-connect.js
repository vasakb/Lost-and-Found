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
const isProduction = process.env.NODE_ENV === 'production' || Boolean(process.env.RENDER);

mongoose.set('bufferTimeoutMS', 5000);

mongoose.connection.on('error', (err) => {
    console.error('MongoDB runtime error:', err.message);
});

mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000
})
    .then(() => {
        console.log(`MongoDB connected successfully (host: ${mongoose.connection.host}, db: ${mongoose.connection.name})`);
    })
    .catch((err) => {
        console.error('MongoDB connection failed:', err.message);

        if (!isProduction && mongoUri !== LOCAL_MONGO_URI) {
            mongoose.connect(LOCAL_MONGO_URI, {
                serverSelectionTimeoutMS: 3000,
                connectTimeoutMS: 3000
            })
                .then(() => {
                    console.log('MongoDB connected to local fallback (Lost_and_Found) successfully');
                })
                .catch((localErr) => {
                    console.error('Local MongoDB fallback failed:', localErr.message);
                });
        }
    });

module.exports = mongoose.connection;
