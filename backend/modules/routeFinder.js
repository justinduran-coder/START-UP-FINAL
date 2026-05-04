const { routes, landmarkMap, fares } = require('./dataLoader');
const { resolveLandmark } = require('./landmarkResolver');
const { estimateFare } = require('./fareEstimator');
const { generateInstructions } = require('./instructions');

function haversineKm(from, to) {
  if (!from || !to) return 0;
  const R = 6371;
  const lat1 = (from.latitude * Math.PI) / 180;
  const lat2 = (to.latitude * Math.PI) / 180;
  const dLat = lat2 - lat1;
  const dLon = ((to.longitude - from.longitude) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}

function buildGraph() {
  const graph = {};
  const fareMap = fares.reduce((acc, entry) => {
    acc[entry.route_id] = entry.base_fare;
    return acc;
  }, {});

  routes.forEach((route) => {
    const sortedStops = route.stops.slice().sort((a, b) => a.stop_order - b.stop_order);
    for (let i = 0; i < sortedStops.length - 1; i += 1) {
      const start = sortedStops[i];
      const end = sortedStops[i + 1];
      const startLandmark = landmarkMap[start.landmark_id];
      const endLandmark = landmarkMap[end.landmark_id];
      const distance = haversineKm(startLandmark, endLandmark);

      const forwardEdge = {
        from: start.landmark_id,
        to: end.landmark_id,
        route_id: route.id,
        route_name: route.name,
        transport_type: route.type,
        distance_km: distance,
        baseFare: fareMap[route.id] || 0
      };

      const backwardEdge = {
        from: end.landmark_id,
        to: start.landmark_id,
        route_id: route.id,
        route_name: route.name,
        transport_type: route.type,
        distance_km: distance,
        baseFare: fareMap[route.id] || 0
      };

      graph[forwardEdge.from] = graph[forwardEdge.from] || [];
      graph[backwardEdge.from] = graph[backwardEdge.from] || [];
      graph[forwardEdge.from].push(forwardEdge);
      graph[backwardEdge.from].push(backwardEdge);
    }
  });

  return graph;
}

function findDirectRoute(originId, destinationId) {
  const directRoutes = [];
  routes.forEach((route) => {
    const stopIndexes = route.stops
      .slice()
      .sort((a, b) => a.stop_order - b.stop_order)
      .map((stop) => stop.landmark_id);
    const originIndex = stopIndexes.indexOf(originId);
    const destinationIndex = stopIndexes.indexOf(destinationId);

    if (originIndex >= 0 && destinationIndex >= 0 && originIndex !== destinationIndex) {
      const orderedStart = Math.min(originIndex, destinationIndex);
      const orderedEnd = Math.max(originIndex, destinationIndex);
      const segments = [];
      for (let i = orderedStart; i < orderedEnd; i += 1) {
        const fromId = stopIndexes[i];
        const toId = stopIndexes[i + 1];
        const from = landmarkMap[fromId];
        const to = landmarkMap[toId];
        segments.push({
          from,
          to,
          route_id: route.id,
          route_name: route.name,
          transport_type: route.type,
          distance_km: haversineKm(from, to)
        });
      }

      const routePlan = {
        origin: landmarkMap[originId],
        destination: landmarkMap[destinationId],
        segments,
        total_distance_km: segments.reduce((sum, edge) => sum + edge.distance_km, 0),
        total_fare: estimateFare({ segments }),
        transfers: 0,
        instructions: generateInstructions({
          origin: landmarkMap[originId],
          destination: landmarkMap[destinationId],
          segments
        }),
        route_type: route.type,
        route_name: route.name
      };

      directRoutes.push(routePlan);
    }
  });

  return directRoutes;
}

function computeBestPath(originId, destinationId) {
  const graph = buildGraph();
  if (!graph[originId] || !graph[destinationId]) {
    return null;
  }

  const queue = [{
    nodeId: originId,
    cost: 0,
    distance: 0,
    fare: 0,
    transfers: 0,
    currentRoute: null,
    path: []
  }];
  const bestCost = new Map();
  let bestResult = null;

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const state = queue.shift();

    if (state.nodeId === destinationId) {
      bestResult = state;
      break;
    }

    const edges = graph[state.nodeId] || [];
    edges.forEach((edge) => {
      const boardingNewRoute = state.currentRoute && state.currentRoute !== edge.route_id;
      const transferPenalty = boardingNewRoute ? 2 : 0;
      const nextFare = state.currentRoute === edge.route_id ? state.fare : state.fare + edge.baseFare;
      const nextTransfers = state.transfers + (boardingNewRoute ? 1 : 0);
      const nextDistance = state.distance + edge.distance_km;
      const nextCost = nextDistance + nextTransfers * 1.5 + nextFare * 0.35 + transferPenalty;
      const key = `${edge.to}|${edge.route_id}`;

      if (bestCost.has(key) && bestCost.get(key) <= nextCost) {
        return;
      }

      bestCost.set(key, nextCost);
      queue.push({
        nodeId: edge.to,
        cost: nextCost,
        distance: nextDistance,
        fare: nextFare,
        transfers: nextTransfers,
        currentRoute: edge.route_id,
        path: [...state.path, { ...edge, from: landmarkMap[state.nodeId] }]
      });
    });
  }

  if (!bestResult) {
    return null;
  }

  const routePlan = {
    origin: landmarkMap[originId],
    destination: landmarkMap[destinationId],
    segments: bestResult.path.map((segment) => ({
      from: segment.from,
      to: segment.to,
      route_id: segment.route_id,
      route_name: segment.route_name,
      transport_type: segment.transport_type,
      distance_km: segment.distance_km
    })),
    total_distance_km: Number(bestResult.distance.toFixed(2)),
    total_fare: estimateFare({ segments: bestResult.path }),
    transfers: bestResult.transfers,
    instructions: generateInstructions({
      origin: landmarkMap[originId],
      destination: landmarkMap[destinationId],
      segments: bestResult.path
    })
  };

  return routePlan;
}

function findRoute(originInput, destinationInput) {
  const originLandmark = resolveLandmark(originInput);
  const destinationLandmark = resolveLandmark(destinationInput);

  if (!originLandmark || !destinationLandmark) {
    return [];
  }

  const directRoutes = findDirectRoute(originLandmark.id, destinationLandmark.id);
  const bestRoute = computeBestPath(originLandmark.id, destinationLandmark.id);

  const options = [];
  if (directRoutes.length > 0) {
    directRoutes.forEach((routePlan) => {
      options.push({
        type: 'direct',
        route_name: routePlan.route_name,
        transport_type: routePlan.route_type,
        total_distance_km: routePlan.total_distance_km,
        total_fare: routePlan.total_fare,
        transfers: routePlan.transfers,
        instructions: routePlan.instructions,
        segments: routePlan.segments
      });
    });
  }

  if (bestRoute) {
    options.push({
      type: 'best',
      total_distance_km: bestRoute.total_distance_km,
      total_fare: bestRoute.total_fare,
      transfers: bestRoute.transfers,
      instructions: bestRoute.instructions,
      segments: bestRoute.segments
    });
  }

  return options.slice(0, 3);
}

module.exports = {
  findRoute,
  computeBestPath,
  resolveLandmark
};
