import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@urban-fix/backend/convex/_generated/api";
import { Search, MapPin, Calendar, ArrowUp, AlertTriangle } from "lucide-react";
import { type ReportWithLocationType } from "@urban-fix/config";


export function ListView() {
    const [searchQuery, setSearchQuery] = useState("");

    const reports = useQuery(api.reports.getNearbyReports, {
        userLat: 52.45,
        userLng: -1.93,
        zoom: 13 
    });

    const filteredReports = reports?.filter((report) => {
        const query = searchQuery.toLowerCase();
        return (
            report.title?.toLowerCase().includes(query) ||
            report.description?.toLowerCase().includes(query) ||
            report.address?.toLowerCase().includes(query)
        );
    });

    return (
        <div className="max-w-4xl mx-auto p-4 sm:p-6 w-full flex flex-col gap-6">
            <div className="relative flex items-center w-full border-2 border-border bg-background rounded-md shadow-retro overflow-hidden focus-within:ring-2 focus-within:ring-primary transition-all">
                <Search className="absolute left-4 text-muted-foreground w-5 h-5" />
                <input
                    type="text"
                    placeholder="Search issues by title, description, or location..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full py-4 pl-12 pr-4 bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
                />
            </div>

            {reports === undefined && (
                <div className="flex justify-center p-12 font-bold text-muted-foreground animate-pulse">
                    Loading reports...
                </div>
            )}

            {filteredReports?.length === 0 && (
                <div className="flex justify-center p-12 border-2 border-dashed border-border rounded-md text-muted-foreground font-medium">
                    No reports found matching your search.
                </div>
            )}

            <div className="flex flex-col gap-4">
                {filteredReports?.map((report) => (
                    <ReportCard key={report._id} report={report} />
                ))}
            </div>
        </div>
    );
}

function ReportCard({ report }: { report: ReportWithLocationType }) {
    const date = new Date(report._creationTime).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
    });

    return (
        <div className="flex flex-col sm:flex-row gap-4 p-4 border-2 border-border bg-background rounded-md shadow-sm hover:shadow-retro transition-shadow cursor-pointer">
            <div className="w-full sm:w-32 h-32 bg-muted border-2 border-border rounded flex items-center justify-center flex-shrink-0 overflow-hidden">
                {report.photo_url ? (
                    <img src={report.photo_url} alt={report.title} className="w-full h-full object-cover" />
                ) : (
                    <AlertTriangle className="w-8 h-8 text-muted-foreground opacity-50" />
                )}
            </div>

            <div className="flex-1 flex flex-col justify-between">
                <div>
                    <h3 className="text-xl font-bold text-foreground mb-1 leading-tight">
                        {report.title}
                    </h3>
                    <p className="text-muted-foreground text-sm line-clamp-2 mb-3">
                        {report.description}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-muted-foreground">
                    <span className="flex items-center gap-1 text-primary">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {report.category}
                    </span>
                    <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {report.address}
                    </span>
                    <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {date}
                    </span>
                </div>
                
                <div className="mt-3">
                    <span className="px-3 py-1 border-2 border-border rounded-full text-xs font-bold uppercase bg-secondary text-secondary-foreground">
                        {report.status || "Reported"}
                    </span>
                </div>
            </div>

            <div className="flex sm:flex-col items-center justify-center gap-1 border-2 border-border rounded-md px-4 py-2 sm:py-0 sm:w-16 bg-muted/20 hover:bg-muted transition-colors">
                <ArrowUp className="w-5 h-5 text-foreground" />
                <span className="font-bold text-lg">{report.upvote_count || 0}</span>
            </div>
        </div>
    );
}