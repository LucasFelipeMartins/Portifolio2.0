const mongoose = require('mongoose');

const VisitSchema = new mongoose.Schema({
    eventId: { type: String, unique: true, sparse: true, index: true },
    // Identifica a mesma visita (ip + página + navegador) para que o evento do
    // servidor e o do navegador enriqueçam um único documento.
    fingerprint: { type: String, index: true },
    ip: { type: String },
    device: { type: String },
    location: {
        city: { type: String },
        region: { type: String },
        regionCode: { type: String },
        country: { type: String },
        countryCode: { type: String },
        latitude: { type: Number },
        longitude: { type: Number },
        timezone: { type: String },
        source: { type: String }
    },
    visitor: {
        // Horário e fuso do lado de quem visitou, e não do servidor.
        timezone: { type: String },
        localTime: { type: String },
        utcOffsetMinutes: { type: Number },
        language: { type: String },
        screen: { type: String },
        viewport: { type: String }
    },
    pageVisited: { type: String },
    referrer: { type: String },
    metadata: {
        source: { type: String },
        sources: [{ type: String }]
    },
    timestamp: { type: Date, default: Date.now, index: true },
    updatedAt: { type: Date }
});

VisitSchema.index({ fingerprint: 1, timestamp: -1 });

module.exports = mongoose.model('Visit', VisitSchema, 'visits');
