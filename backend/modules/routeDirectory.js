const { routes, fares, landmarkMap } = require('./dataLoader');

function getAllRoutes() {
  return routes.map((route) => {
    const fare = fares.find((fare) => fare.route_id === route.id);
    return {
      id: route.id,
      name: route.name,
      type: route.type,
      stops: route.stops.map((stop) => landmarkMap[stop.landmark_id]?.name || 'Unknown'),
      base_fare: fare ? fare.base_fare : 0,
      stop_count: route.stops.length
    };
  });
}

function getRouteDetails(routeId) {
  const route = routes.find((entry) => entry.id === routeId);
  if (!route) {
    return null;
  }

  const fare = fares.find((fareItem) => fareItem.route_id === routeId);
  return {
    id: route.id,
    name: route.name,
    type: route.type,
    base_fare: fare ? fare.base_fare : 0,
    stops: route.stops
      .slice()
      .sort((a, b) => a.stop_order - b.stop_order)
      .map((stop) => ({
        stop_order: stop.stop_order,
        landmark_id: stop.landmark_id,
        landmark_name: landmarkMap[stop.landmark_id]?.name || 'Unknown'
      }))
  };
}

module.exports = {
  getAllRoutes,
  getRouteDetails
};
