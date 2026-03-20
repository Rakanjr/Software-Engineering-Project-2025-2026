import { useState } from "react";
import React from "react";
import type { isFileLoadingAllowed } from "vite";
import { useCommentsState } from "@/hooks/useCommentsState";
import type { Id } from "@urban-fix/backend/convex/_generated/dataModel";
import DropDown from "./dropdown";

// ! https://www.pluralsight.com/resources/blog/guides/how-to-enter-key-event-handler-on-a-react-bootstrap-input-component

// * hard coded comment for now to check it works
const commentsTest = {
    id: 1,
    items: []
};


function Comments({ reportId }: { reportId: Id<"reports"> }) {
  const { text, setText, comments, addComments, calculateTime } =
    useCommentsState({ reportId });

  const [openDropDownComment, setOpenDropDownComment] =
    useState<Id<"comments"> | null>(null);
  const [replyToComment, setReplyToComment] = useState<Id<"comments"> | null>(
    null,
  );

  const handleKeyDown = async (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Enter") {                        
      await addComments(text);
      setReplyToComment(null);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {comments.length > 0 &&
        comments.map((comment) => (
          <div
            key={comment._id}
            className="relative rounded-lg border-2 border-border bg-background px-4 py-3 shadow-retro text-muted-foreground"
          >
            <div className="relative">
              <div>
                <div>{comment.text}</div>

                <div className="text-black text-xs mt-1 ">
                  {calculateTime(comment.createdAt)}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setOpenDropDownComment(
                      openDropDownComment === comment._id ? null : comment._id,
                    )
                  }
                >
                  ...
                </button>
              </div>

              {openDropDownComment === comment._id && (
                <DropDown
                  className="left-0 right-auto w-full bg-background text-muted-foreground rounded-lg border-2 border-border shadow-retro p-1"
                  itemClassName="px-4 py-3 text-muted-foreground"
                  data={[{ label: "Reply" }]}
                  onSelect={(item) => {
                    if (item.label === "Reply") {
                      setReplyToComment(comment._id);
                    }
                    setOpenDropDownComment(null);
                  }}
                />
              )}
            </div>
          </div>
        ))}

      {replyToComment && (
        <div className="text-xs text-muted-foreground">
          Replying to comment
          <button
            type="button"
            onClick={() => setReplyToComment(null)}
            className="ml-2 underline font-bold"
          >
            Cancel
          </button>
        </div>
      )}

      <div className="rounded-lg border-2 border-border bg-background px-4 py-3 shadow-retro">
        <input
          type="text"
          value={text}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setText(e.target.value)
          }
          onKeyDown={handleKeyDown}
          placeholder={replyToComment ? "Write a reply..." : "Add a comment..."}
          className="w-full bg-transparent outline-none"
        />
      </div>
    </div>
  );
}

export default Comments;
