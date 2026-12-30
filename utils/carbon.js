const COMMUTE_FACTORS = {
  car: 0.21,
  bus: 0.089,
  train: 0.041,
  bike_walk: 0
};

const ELECTRICITY_FACTOR = 0.675; // kg CO2 per kWh

const DIET_FACTORS = {
  meat_heavy: 7.19,
  mixed: 5.63,
  vegetarian: 3.81,
  vegan: 2.89
};

const COMMUTE_LABELS = {
  car: 'Car',
  bus: 'Bus',
  train: 'Train',
  bike_walk: 'Bike / Walk'
};

const DIET_LABELS = {
  meat_heavy: 'Meat-heavy',
  mixed: 'Mixed',
  vegetarian: 'Vegetarian',
  vegan: 'Vegan'
};

function round2(value) {
  return Math.round(value * 100) / 100;
}

function calculateEmissions({ commuteKm, commuteMode, electricityKwh, dietType }) {
  const commuteFactor = COMMUTE_FACTORS[commuteMode];
  const dietFactor = DIET_FACTORS[dietType];

  const commuteCo2 = round2(commuteKm * commuteFactor);
  const electricityCo2 = round2(electricityKwh * ELECTRICITY_FACTOR);
  const dietCo2 = round2(dietFactor);
  const totalCo2 = round2(commuteCo2 + electricityCo2 + dietCo2);

  return { commuteCo2, electricityCo2, dietCo2, totalCo2 };
}

function getEmissionTip(totals) {
  const { commute, electricity, diet } = totals;

  if (commute === 0 && electricity === 0 && diet === 0) {
    return {
      category: 'Getting Started',
      tip: 'Log your first daily activity to receive personalized climate action tips.'
    };
  }

  if (commute >= electricity && commute >= diet) {
    return {
      category: 'Commute',
      tip: 'Commute is your highest emission source. Try carpooling, switching to bus or train, or cycling/walking for short trips to cut travel CO2.'
    };
  } else if (electricity >= commute && electricity >= diet) {
    return {
      category: 'Electricity',
      tip: 'Electricity is your highest emission source. Unplug idle devices, switch to LED bulbs, use natural light, and reduce AC or heater run time.'
    };
  } else {
    return {
      category: 'Diet',
      tip: 'Diet is your highest emission source. Try adding a couple of plant-based or vegetarian days each week and reducing food waste to lower your footprint.'
    };
  }
}

module.exports = {
  COMMUTE_FACTORS,
  ELECTRICITY_FACTOR,
  DIET_FACTORS,
  COMMUTE_LABELS,
  DIET_LABELS,
  calculateEmissions,
  getEmissionTip
};
