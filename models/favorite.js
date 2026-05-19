const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Define the Schema
const favoriteSchema = new Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Reference to the User model
        required: true
    },
    campsites: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Campsite' // Reference to the Campsite model
    }]
}, {
    timestamps: true // Automatically adds createdAt and updatedAt fields
});

const Favorite = mongoose.model('Favorite', favoriteSchema);
module.exports = Favorite;