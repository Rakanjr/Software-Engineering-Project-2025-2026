import { CATEGORY_ICONS, CATEGORY_SHAPES, type ReportDetailsType } from "@urban-fix/config";
import {
	Building,
	HelpCircle,
	MapPin,
	Trash2,
	TriangleAlert,
} from "lucide-react";
import { Marker } from "react-map-gl/maplibre";

const iconMap: Record<string, React.ElementType> = {
	TriangleAlert,
	Building,
	Trash2,
	HelpCircle,
};

interface ReportMarkersProps {
	reports: ReportDetailsType[];
	onReportClick?: (report: ReportDetailsType) => void;
	accessibility: "standard" | "colourblind";
}

export function ReportMarkers({ reports, onReportClick, accessibility }: ReportMarkersProps) {
	return (
		<>
			{reports.map((report) => {
				const iconName = CATEGORY_ICONS[report.category];
				const IconComponent = iconMap[iconName] || MapPin;
				const iconShape = CATEGORY_SHAPES[report.category];

				return (
					<Marker
						key={report._id}
						latitude={report.latitude}
						longitude={report.longitude}
						anchor="bottom"
						onClick={(e) => {
							e.originalEvent.stopPropagation();
							onReportClick?.(report);
						}}
					>
						<div className="relative cursor-pointer group after:absolute after:-inset-2 after:content-['']">
							{accessibility === "colourblind" ? (
								<div
								className={`
									flex h-10 w-10 items-center justify-center
									border-2 border-border bg-[var(--accessible-marker)]
									group-hover:-translate-y-1 group-hover:bg-[var(--accessible-marker-accent)]
									${iconShape}
								`}
								>
								<IconComponent
								className={`
									h-5 w-5 text-foreground transition-colors group-hover:text-accent-foreground 
									${iconShape === "rotate-45" ? "-rotate-45" : ""}
								`}
								/>
								</div>
							) : (
								<div className="relative cursor-pointer group after:absolute after:-inset-2 after:content-['']">
									<div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-border bg-background shadow-retro transition-all group-hover:-translate-y-1 group-hover:bg-accent group-hover:shadow-retro-big">
										<IconComponent className="h-5 w-5 text-foreground transition-colors group-hover:text-accent-foreground" />
									</div>
								</div>
							)}
						</div>
					</Marker>
				);
			})}
		</>
	);
}
