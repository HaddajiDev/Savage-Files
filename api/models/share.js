const mongoose = require('mongoose');

const ShareSchema = new mongoose.Schema({
    fileId: { type: mongoose.Schema.Types.ObjectId, required: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    seenAt: { type: Date, default: null },
    createdAt: { type: Date, default: Date.now },
});

ShareSchema.index({ fileId: 1, email: 1 }, { unique: true });
ShareSchema.index({ email: 1, createdAt: -1 });
ShareSchema.index({ ownerId: 1 });

module.exports = mongoose.model('Share', ShareSchema);
