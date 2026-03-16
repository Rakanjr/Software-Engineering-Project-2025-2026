import { MIN_ZOOM_LEVEL } from "@urban-fix/config";
import { useCallback, useState } from "react";

export function useMapState() {
	const [queryArea, setQueryArea] = useState<{
		lat: number;
		lng: number;
		zoom: number;
	} | null>(null);

	const [currentLocationString, setCurrentLocationString] = useState<
		string | null
	>(null);
	const [currentCoords, setCurrentCoords] = useState<{
		lat: number;
		lng: number;
	} | null>(null);

	const [pinnedCoords, setPinnedCoords] = useState<{
		lat: number;
		lng: number;
	} | null>(null);

	const [isMapReady, setIsMapReady] = useState(false);

	const reverseGeocode = useCallback(
		async (lat: number, lng: number): Promise<string | undefined> => {
			try {
				const response = await fetch(
					`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
				);
				const data = await response.json();

				const road = data.address?.road || data.address?.street;
				const city =
					data.address?.city || data.address?.town || data.address?.village;

				if (road && city) {
					return `${road}, ${city}`;
				}
			} catch (error) {
				console.error("Could not fetch city name:", error);
			}
			return undefined;
		},
		[],
	);

	return {
		queryArea,
		setQueryArea,
		currentLocationString,
		setCurrentLocationString,
		currentCoords,
		setCurrentCoords,
		pinnedCoords,
		setPinnedCoords,
		isMapReady,
		setIsMapReady,
		reverseGeocode,
	};
}
