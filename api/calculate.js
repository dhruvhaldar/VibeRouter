// api/calculate.js

// Helper to calculate great-circle distance between two points in kilometers using the Haversine formula
function calculateDistance(point1, point2) {
    const R = 6371; // Radius of the Earth in km
    const dLat = (point2.lat - point1.lat) * Math.PI / 180;
    const dLon = (point2.lon - point1.lon) * Math.PI / 180;

    const lat1 = point1.lat * Math.PI / 180;
    const lat2 = point2.lat * Math.PI / 180;

    const a =
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1) * Math.cos(lat2) *
        Math.sin(dLon/2) * Math.sin(dLon/2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

export default function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed, vibe check failed.' });
    }

    const { locations } = req.body;

    if (!locations || !Array.isArray(locations) || locations.length < 2) {
        return res.status(400).json({ error: 'Need at least 2 locations to form a route.' });
    }

    for (const loc of locations) {
        if (typeof loc.lat !== 'number' || isNaN(loc.lat) || typeof loc.lon !== 'number' || isNaN(loc.lon)) {
            return res.status(400).json({ error: 'All locations must have valid numeric lat and lon properties.' });
        }
    }

    // The "Vibe Coder" Nearest Neighbor Algorithm
    let unvisited = [...locations];
    let currentCity = unvisited.shift(); // Start at the first location (Home)
    const route = [currentCity];
    let totalDistance = 0;

    while (unvisited.length > 0) {
        let nearestCityIndex = 0;
        let shortestDistance = Infinity;

        // Find the closest next city
        for (let i = 0; i < unvisited.length; i++) {
            const distance = calculateDistance(currentCity, unvisited[i]);
            if (distance < shortestDistance) {
                shortestDistance = distance;
                nearestCityIndex = i;
            }
        }

        // Move to the nearest city
        totalDistance += shortestDistance;
        currentCity = unvisited.splice(nearestCityIndex, 1)[0];
        route.push(currentCity);
    }

    // Return home to complete the loop
    const distanceHome = calculateDistance(currentCity, route[0]);
    totalDistance += distanceHome;
    route.push(route[0]); // Add home to the end of the route

    res.status(200).json({
        message: "Route calculated using Nearest Neighbor heuristic.",
        route: route,
        totalDistance: parseFloat(totalDistance.toFixed(2)),
        unit: "km"
    });
}
