function generateInstructions(routePlan) {
  if (!routePlan || !Array.isArray(routePlan.segments) || routePlan.segments.length === 0) {
    return ['No instructions available'];
  }

  const instructions = [];
  const { origin, destination, segments } = routePlan;

  instructions.push(`Walk to ${origin.name}`);

  let currentSegment = segments[0];
  let segmentStart = currentSegment.from.name;
  let currentRouteName = currentSegment.route_name;
  let currentRouteType = currentSegment.transport_type;
  let currentRouteId = currentSegment.route_id;
  let lastStopName = currentSegment.to.name;

  for (let i = 1; i < segments.length; i += 1) {
    const nextSegment = segments[i];
    if (nextSegment.route_id === currentRouteId) {
      lastStopName = nextSegment.to.name;
      continue;
    }

    instructions.push(
      `Ride ${currentRouteType} ${currentRouteName} from ${segmentStart} to ${lastStopName}`
    );
    instructions.push(
      `Transfer to ${nextSegment.transport_type} ${nextSegment.route_name} at ${lastStopName}`
    );

    currentRouteId = nextSegment.route_id;
    currentRouteName = nextSegment.route_name;
    currentRouteType = nextSegment.transport_type;
    segmentStart = nextSegment.from.name;
    lastStopName = nextSegment.to.name;
  }

  instructions.push(`Ride ${currentRouteType} ${currentRouteName} from ${segmentStart} to ${lastStopName}`);
  instructions.push(`Walk to ${destination.name}`);

  return instructions;
}

module.exports = {
  generateInstructions
};
