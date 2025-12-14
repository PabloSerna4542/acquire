'use strict'
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const AcquireSchema = new Schema({
  features: { type: [Number], required: true },       
  featureCount: { type: Number, required: true },     
  createdAt: { type: Date, default: Date.now },       
  dailyValues: { type: [Number], required: true },  
  daysUsed: { type: [Date], required: true },         
  source: { type: String, default: "acquire" }
});

module.exports = mongoose.model('Acquire', AcquireSchema);