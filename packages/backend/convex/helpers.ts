//converts an angle from degrees to radians since latitude and longitude are given in degrees
export function toRadians(value: number) {
	return (value * Math.PI) / 180;
}

//Haversine formula https://stackoverflow.com/questions/27928/calculate-distance-between-two-latitude-longitude-points-haversine-formula
export function haversineMeters(
	lat1: number,
	lng1: number,
	lat2: number,
	lng2: number,
) {
	const R = 6371000; //earths radius in m
	const dLat = toRadians(lat2 - lat1);
	const dLng = toRadians(lng2 - lng1);

	const a =
		Math.sin(dLat / 2) * Math.sin(dLat / 2) +
		Math.cos(toRadians(lat1)) *
			Math.cos(toRadians(lat2)) *
			Math.sin(dLng / 2) *
			Math.sin(dLng / 2);

	const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
	return R * c;
}
