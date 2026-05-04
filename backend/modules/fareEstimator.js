const { fares } = require('./dataLoader');

function estimateFare(routePlan) {
  if (!routePlan || !Array.isArray(routePlan.segments)) {
    return 0;
  }

  const uniqueRouteIds = new Set(routePlan.segments.map((segment) => segment.route_id));
  let totalFare = 0;

  uniqueRouteIds.forEach((routeId) => {
    const fare = fares.find((item) => item.route_id === routeId);
    if (fare) {
      totalFare += fare.base_fare;
    }
  });

  const transferCount = Math.max(uniqueRouteIds.size - 1, 0);
  const transferFee = transferCount * 5;
  return totalFare + transferFee;
}

module.exports = {
  estimateFare
};
