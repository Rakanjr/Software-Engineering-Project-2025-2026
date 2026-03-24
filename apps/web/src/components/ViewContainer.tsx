import { useState } from "react";
import { Header } from "@/components/Header";
import { ListView } from "@/components/ListView";
import { MapView } from "@/components/MapView";
import { ReportModal } from "@/components/ReportModal";
import { useMapState } from "@/hooks/map/useMapState";
import { ReportDetailsModal } from "@/components/ReportDetailsModal";
import { useQuery } from "convex/react";
import type { Id } from "@urban-fix/backend/convex/_generated/dataModel";
import { api } from "@urban-fix/backend/convex/_generated/api";

export function ViewContainer() {
	const [activeView, setActiveView] = useState<"map" | "list">("map");
	const [accessibility, setAccessibility] = useState<
		"standard" | "colourblind"
	>("standard");
	const mapState = useMapState();

	const [isModalOpen, setIsModalOpen] = useState(false);
	const [reportCoords, setReportCoords] = useState<{
		lat: number;
		lng: number;
		address?: string;
	} | null>(null);
	const [isLoadingLocation, setIsLoadingLocation] = useState(false);

	const [selectedNotificationReportId, setSelectedNotificationReportId] =
		useState<Id<"reports"> | null>(null);

	const selectedNotificationReport = useQuery(
		api.reports.getReportById,
		selectedNotificationReportId
			? { reportId: selectedNotificationReportId }
			: "skip",
	);

	const handleOpenModal = (
		coords: { lat: number; lng: number; address?: string } | null,
		isLoading?: boolean,
	) => {
		setReportCoords(coords);
		setIsLoadingLocation(isLoading ?? false);
		setIsModalOpen(true);
	};

	const handleOpenNotificationReport = (reportId: Id<"reports">) => {
		setSelectedNotificationReportId(reportId);
	};

	return (
		<div className="flex flex-col min-h-screen relative">
			<Header
				activeView={activeView}
				onViewChange={setActiveView}
				onOpenNotificationReport={handleOpenNotificationReport}
				accessibility={accessibility}
				setAccessibility={setAccessibility}
			/>

			<main className="flex-1 bg-background">
				{activeView === "map" ? (
					<MapView
						onOpenReportModal={handleOpenModal}
						mapState={mapState}
						accessibility={accessibility}
					/>
				) : (
					<ListView
						currentCoords={mapState.currentCoords}
						pinnedCoords={mapState.pinnedCoords}
					/>
				)}
			</main>

			{isModalOpen && (
				<ReportModal
					coords={reportCoords}
					isLoading={isLoadingLocation}
					onClose={() => {
						setIsModalOpen(false);
						setReportCoords(null);
					}}
				/>
			)}

			<ReportDetailsModal
				activeReport={selectedNotificationReport ?? null}
				onClose={() => setSelectedNotificationReportId(null)}
			/>
		</div>
	);
}
