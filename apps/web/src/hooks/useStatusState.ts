import React, { useCallback, useState } from "react";
import { api } from "@urban-fix/backend/convex/_generated/api";
import { useMutation } from "convex/react";
import { useQueryWithStatus } from "./useQueryWithStatus";
import type { Id } from "@urban-fix/backend/convex/_generated/dataModel";

export function useStatusState({
    reportId,
    onStatusChange,
}: {
    reportId: Id<"reports"> | undefined; 
    onStatusChange?: (status: string) => void;
}) {
    const [selectedStatus, setSelectedStatus] = useState<string>("");
    const [isSaving, setIsSaving] = useState(false);
    const [saveMessage, setSaveMessage] = useState<string | null>(null);

    const { data: report, status } = useQueryWithStatus(
        api.reports.getReportById,
        reportId ? { reportId } : "skip" 
    );

    const updateStatus = useMutation(api.reports.updateReportStatus);

    React.useEffect(() => {
        if (report) {
            setSelectedStatus(report.status);
            setSaveMessage(null);
        }
    }, [report?._id, report?.status]); 

    const saveStatus = useCallback(async () => {
        if (!report || !reportId || selectedStatus === report.status) {
            setSaveMessage("No change to save.");
            return;
        }

        setIsSaving(true);
        setSaveMessage(null);

        try {
            const result = await updateStatus({
                reportId,
                status: selectedStatus,
            });

            setSaveMessage("Status saved successfully.");
            if (onStatusChange) onStatusChange(result);
        } catch (error) {
            console.error("Failed to save status:", error);
            setSaveMessage("Failed to save status; please try again.");
        } finally {
            setIsSaving(false);
        }
    }, [report, reportId, selectedStatus, updateStatus, onStatusChange]);

    const resetStatus = useCallback(() => {
        if (report) {
            setSelectedStatus(report.status);
            setSaveMessage(null);
        }
    }, [report]);

    return {
        report,
        selectedStatus,
        setSelectedStatus,
        isSaving,
        saveMessage,
        saveStatus,
        resetStatus,
        queryStatus: status,
        hasChanges: report ? selectedStatus !== report.status : false,
    };
}