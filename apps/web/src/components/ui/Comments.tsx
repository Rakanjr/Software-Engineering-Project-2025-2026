import { useState } from "react";
import React from "react";
import type { isFileLoadingAllowed } from "vite";
import { useCommentsState } from "@/hooks/useCommentsState";

// ! https://www.pluralsight.com/resources/blog/guides/how-to-enter-key-event-handler-on-a-react-bootstrap-input-component

function Comments() {
    const {text,setText,comments,addComments,calculateTime} = useCommentsState();


    type Comment = {
        text: string;
        createdAt: number;
    };

    const handleKeyDown = async (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Enter") {
            await addComments(text)

        }
    };
        const currentDate = new Date().toDateString();

    return (
        <div className="flex flex-col gap-3">
        {comments.length > 0 &&
            comments.map((comment, index) => (
            <div
                key={index}
                className="rounded-lg border-2 border-border bg-background px-4 py-3 shadow-retro text-muted-foreground"
            >
                <div>
                    {comment.text}
                </div>
                <div className="text-black text-xs mt-1 ">
                    {calculateTime(comment.createdAt)}
                </div>
            </div>
            ))}

        <div className="rounded-lg border-2 border-border bg-background px-4 py-3 shadow-retro">
            <input
            type="text"
            value={text}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setText(e.target.value)
            }
            onKeyDown={handleKeyDown}
            placeholder="Add a comment..."
            className="w-full bg-transparent outline-none"
            />
        </div>
        </div>
  );
}

export default Comments;