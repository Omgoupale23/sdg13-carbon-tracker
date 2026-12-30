const express = require('express');
const mongoose = require('mongoose');
const Entry = require('../models/Entry');
const { requireAuth } = require('../middleware/auth');
const {
  COMMUTE_FACTORS,
  ELECTRICITY_FACTOR,
  DIET_FACTORS,
  COMMUTE_LABELS,
  DIET_LABELS,
  calculateEmissions,
  getEmissionTip
} = require('../utils/carbon');

const router = express.Router();

function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

router.get('/dashboard', requireAuth, async (req, res) => {
  try {
    const entries = await Entry.find({ userId: req.session.userId })
      .sort({ date: -1, createdAt: -1 })
      .lean();

    const totals = entries.reduce(
      (acc, entry) => {
        acc.commute += entry.commuteCo2;
        acc.electricity += entry.electricityCo2;
        acc.diet += entry.dietCo2;
        acc.overall += entry.totalCo2;
        return acc;
      },
      { commute: 0, electricity: 0, diet: 0, overall: 0 }
    );

    const roundedTotals = {
      commute: Math.round(totals.commute * 100) / 100,
      electricity: Math.round(totals.electricity * 100) / 100,
      diet: Math.round(totals.diet * 100) / 100,
      overall: Math.round(totals.overall * 100) / 100
    };

    const tip = getEmissionTip(roundedTotals);

    res.render('dashboard', {
      entries,
      totals: roundedTotals,
      tip,
      commuteLabels: COMMUTE_LABELS,
      dietLabels: DIET_LABELS
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).send('Failed to load dashboard.');
  }
});

router.get('/log', requireAuth, (req, res) => {
  res.render('log', {
    error: null,
    form: {
      date: getTodayIso(),
      commuteKm: '',
      commuteMode: 'car',
      electricityKwh: '',
      dietType: 'mixed'
    },
    commuteFactors: COMMUTE_FACTORS,
    electricityFactor: ELECTRICITY_FACTOR,
    dietFactors: DIET_FACTORS,
    commuteLabels: COMMUTE_LABELS,
    dietLabels: DIET_LABELS
  });
});

router.post('/log', requireAuth, async (req, res) => {
  const date = (req.body.date || getTodayIso()).trim();
  const commuteKm = Number(req.body.commuteKm);
  const commuteMode = req.body.commuteMode;
  const electricityKwh = Number(req.body.electricityKwh);
  const dietType = req.body.dietType;

  const form = {
    date,
    commuteKm: req.body.commuteKm,
    commuteMode,
    electricityKwh: req.body.electricityKwh,
    dietType
  };

  const renderError = (message) =>
    res.status(400).render('log', {
      error: message,
      form,
      commuteFactors: COMMUTE_FACTORS,
      electricityFactor: ELECTRICITY_FACTOR,
      dietFactors: DIET_FACTORS,
      commuteLabels: COMMUTE_LABELS,
      dietLabels: DIET_LABELS
    });

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return renderError('Please enter a valid date.');
  }
  if (!Number.isFinite(commuteKm) || commuteKm < 0) {
    return renderError('Commute distance must be 0 or greater.');
  }
  if (!Object.prototype.hasOwnProperty.call(COMMUTE_FACTORS, commuteMode)) {
    return renderError('Please select a valid commute mode.');
  }
  if (!Number.isFinite(electricityKwh) || electricityKwh < 0) {
    return renderError('Electricity usage must be 0 or greater.');
  }
  if (!Object.prototype.hasOwnProperty.call(DIET_FACTORS, dietType)) {
    return renderError('Please select a valid diet type.');
  }

  try {
    const emissions = calculateEmissions({
      commuteKm,
      commuteMode,
      electricityKwh,
      dietType
    });

    await Entry.create({
      userId: req.session.userId,
      date,
      commuteKm,
      commuteMode,
      electricityKwh,
      dietType,
      ...emissions
    });

    return res.redirect('/dashboard');
  } catch (err) {
    console.error('Log entry error:', err);
    return renderError('Failed to save entry. Please try again.');
  }
});

router.post('/entries/:id/delete', requireAuth, async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.redirect('/dashboard');
  }

  try {
    await Entry.deleteOne({ _id: id, userId: req.session.userId });
    return res.redirect('/dashboard');
  } catch (err) {
    console.error('Delete entry error:', err);
    return res.redirect('/dashboard');
  }
});

module.exports = router;
