const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    content: {
        type: String,
        required: true,
        trim: true,
        maxlength: 500
    },
    timestamp: {
        type: Date,
        default: Date.now
    },
    sender: {
        type: String,
        required: true
    }
});

module.exports = mongoose.model('Notification', notificationSchema);
