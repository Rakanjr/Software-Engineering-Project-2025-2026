// ! code based off Azzams such as useMapState.ts
import { useCallback } from "react"; // ! explaining useCallBack - https://www.w3schools.com/react/react_usecallback.asp
import { useState } from "react";
import { api } from "@urban-fix/backend/convex/_generated/api";
import { useMutation } from "convex/react";
import { useQueryWithStatus } from "./useQueryWithStatus";
import type { Id } from "@urban-fix/backend/convex/_generated/dataModel";

type Comment = {
    text: string;
    createdAt: number;
};


export function useCommentsState({reportId}: {reportId: Id<"reports">}) {
    const [text, setText] = useState<string>("");
    const {data: comments = [], status} = useQueryWithStatus(api.comments.getByReportId,{reportId});

    const createComments = useMutation(api.comments.createComments);
    
    const deleteComment = useMutation(api.comments.deleteComment);

    const removeComment = useCallback(async (commentId: Id<"comments">) => {
        console.log("mutatiuon")
        await deleteComment({ commentId });
        console.log("mutation done");
    }, [deleteComment]);

    // * async means the function takes time to finish
    // * await means the code will pause until the function is finished computing
    const addComments = useCallback(async (newText: string, parentId?: Id<"comments">) => {
        await createComments({
            reportId,
            parentId,
            text: newText.trim(),
            createdAt: Date.now(),
        });

        setText("");
    }, [createComments, reportId])
    
    // ! https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/now#:~:text=The%20Date.,January%201%2C%201970%2C%20UTC.
    // ! Date.now() returns number of miliseconds since epoch. This means to get seconds we must do current time minus comment time then divided by 1000
        // ! https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/floor 

    const calculateTime = useCallback((timestamp: number): string => {
        const seconds = Math.floor((Date.now() - timestamp) / 1000);
            if (seconds < 60) return "just now";

            const minutes = Math.floor(seconds/60);
            if (minutes < 60) {
                if (minutes == 1) return minutes.toString() + " min ago";
                else return minutes.toString() + " mins ago";
            }

            const hours = Math.floor(minutes/60);
            if (hours < 24) {
                if (hours == 1) return hours.toString() + " hour ago";
                else return hours.toString() + " hours ago";
            }

            const days = Math.floor(hours/24);
            if (days == 1) return days.toString() + " day ago";
            else return days.toString() + " days ago";
    }, [])

    return {
        text,
        setText,
        comments,
        removeComment,
        createComments,
        addComments,
        calculateTime
    }
}