const mongoose = require('mongoose');

const entrySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    date: {
      type: String,
      required: true
    },
    commuteKm: {
      type: Number,
      required: true,
      min: 0
    },
    commuteMode: {
      type: String,
      enum: ['car', 'bus', 'train', 'bike_walk'],
      required: true
    },
    electricityKwh: {
      type: Number,
      required: true,
      min: 0
    },
    dietType: {
      type: String,
      enum: ['meat_heavy', 'mixed', 'vegetarian', 'vegan'],
      required: true
    },
    commuteCo2: {
      type: Number,
      required: true,
      min: 0
    },
    electricityCo2: {
      type: Number,
      required: true,
      min: 0
    },
    dietCo2: {
      type: Number,
      required: true,
      min: 0
    },
    totalCo2: {
      type: Number,
      required: true,
      min: 0
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Entry', entrySchema);
