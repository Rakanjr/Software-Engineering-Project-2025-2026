import { api } from "@urban-fix/backend/convex/_generated/api";
import {
	MIN_ZOOM_LEVEL,
	type ReportWithLocationAndUpvote,
} from "@urban-fix/config";
import { useQuery } from "convex/react";
import { useEffect, useState } from "react";

export function useNearbyReports(
	queryArea: { lat: number; lng: number; zoom: number } | null,
) {
	const rawNearbyReports = useQuery(
		api.reports.getNearbyReports,
		queryArea && queryArea.zoom >= MIN_ZOOM_LEVEL
			? {
					userLat: queryArea.lat,
					userLng: queryArea.lng,
					zoom: queryArea.zoom,
				}
			: "skip",
	);

	const [displayedReports, setDisplayedReports] = useState<
		ReportWithLocationAndUpvote[]
	>([]);

	// this fixes the report flashing problem, it retains passed reports until a new one is recived, never setting the reports to undefined.
	useEffect(() => {
		if (rawNearbyReports !== undefined) {
			setDisplayedReports(rawNearbyReports);
		}
	}, [rawNearbyReports]);

	return displayedReports;
}
