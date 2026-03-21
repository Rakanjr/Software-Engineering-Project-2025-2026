import React, { useState } from "react";
import DropDown from "./dropdown";
import { useCommentsState } from "@/hooks/useCommentsState";
import type { Id } from "@urban-fix/backend/convex/_generated/dataModel";

type CommentType = {
  id: string;
  text: string;
  createdAt: number;
  replies: CommentType[];
};

const splitRepliesById = (allComments: any[]) => {
  const commentMap = {};
  const rootNodes: CommentType[] = [];

  for (const comment of allComments) {
    commentMap[comment._id] = {
      ...comment,
      id: comment._id,
      replies: [],
    };
  }

  for (const comment of allComments) {
    const node = commentMap[comment._id];

    if (comment.parentId) {
      const parent = commentMap[comment.parentId];
      if (parent) {
        parent.replies.push(node);
      }
    } else {
      rootNodes.push(node);
    }
  }
  return rootNodes;
};

function CommentsTest({ reportId }: { reportId: Id<"reports"> }) {
  const [replyToId, setReplyToId] = useState<string | null>(null);
  

  const { text, setText, comments,removeComment, addComments, calculateTime } =
    useCommentsState({ reportId });
  // * Hard coded comments for testing without backend
  // const [comments, setComments] = useState<CommentType[]>([
  //   {
  //     id: "1",
  //     text: "Testing the first comment!",
  //     createdAt: Date.now(),
  //     replies: [],
  //   },
  //   {
  //     id: "2",
  //     text: "A different comment.",
  //     createdAt: Date.now(),
  //     replies: [],
  //   },
  // ]);

  // * again code based off tutorial but altered fro tsx and my strutcure
  const deleteNode = (tree: CommentType[], nodeId: string): CommentType[] => {
    return tree
      .filter((node) => node.id !== nodeId)
      .map((node) => ({
        ...node,
        replies: node.replies ? deleteNode(node.replies, nodeId) : [],
      }));
  };

  const [openDropDownComment, setOpenDropDownComment] = useState<string | null>(
    null,
  );

  // * code below made using tutorial - https://github.com/piyush-eon/frontend-interview-questions/blob/master/frontend-system-design-questions/nested-comments/src/hooks/use-comment-tree.jsx
  const insertNode = (
    list: CommentType[],
    parentId: string,
    newNode: CommentType,
  ): CommentType[] => {
    return list.map((item) => {
      if (item.id === parentId) {
        return { ...item, replies: [newNode, ...item.replies] };
      }

      if (item.replies.length > 0) {
        return {
          ...item,
          replies: insertNode(item.replies, parentId, newNode),
        };
      }

      return item;
    });
  };

  const nestedComments = splitRepliesById(comments);
  const handleKeyDown = async (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Enter") {
      await addComments(
        text,
        replyToId ? (replyToId as Id<"comments">) : undefined,
      );

      setReplyToId(null);
      setText("");
    }
  };

  const RenderComment = ({
    comment,
    level = 0,
  }: {
    comment: CommentType;
    level?: number;
  }) => (
    // * below we check if we are at the top comment, if not we render a line to show replies
    <div className={level > 0 ? "ml-6 mt-3 border-l-2 border-border pl-4" : ""}>
      <div className="relative rounded-lg border-2 border-border bg-background px-4 py-3 shadow-retro text-muted-foreground">
        <div className="relative">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <div>{comment.text}</div>

              <div className="text-black text-xs mt-1">
                {calculateTime(comment.createdAt)}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                setOpenDropDownComment(
                  openDropDownComment === comment.id ? null : comment.id,
                )
              }
              className="text-sm px-2 py-1 rounded hover:bg-muted"
            >
              ...
            </button>
          </div>

          {openDropDownComment === comment.id && (
            <DropDown
              className="left-0 right-auto w-full bg-background text-muted-foreground rounded-lg border-2 border-border shadow-retro p-1"
              itemClassName="px-4 py-3 text-muted-foreground"
              data={[{ label: "Reply" }, { label: "Delete" }]}
              onSelect={async (item) => {
                if (item.label === "Reply") {
                  setReplyToId(comment.id as Id<"comments">);
                }
                if (item.label === "Delete") {
                  console.log("starting delete CommentsTest")
                  await removeComment(comment.id as Id<"comments">);
                  console.log("finished commentsTest")
                }
                setOpenDropDownComment(null);
              }}
            />
          )}
        </div>
      </div>

      {comment.replies.length > 0 && (
        <div className="mt-2 flex flex-col gap-2">
          {comment.replies.map((reply) => (
            <RenderComment key={reply.id} comment={reply} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-3 max-w-2xl mx-auto p-4">
      {nestedComments.map((comment) => (
        <RenderComment key={comment.id} comment={comment} />
      ))}

      {replyToId !== null && (
        <div className="text-xs text-muted-foreground mt-2">
          Replying to comment
          <button
            type="button"
            onClick={() => setReplyToId(null)}
            className="ml-2 underline font-bold"
          >
            Cancel
          </button>
        </div>
      )}

      <div className="rounded-lg border-2 border-border bg-background px-4 py-3 shadow-retro mt-2">
        <input
          type="text"
          value={text}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setText(e.target.value)
          }
          onKeyDown={handleKeyDown}
          placeholder={
            replyToId !== null ? "Write a reply..." : "Add a comment..."
          }
          className="w-full bg-transparent outline-none"
        />
      </div>
    </div>
  );
}

export default CommentsTest;
