import { useState } from "react";
import React from "react";

// ! https://www.pluralsight.com/resources/blog/guides/how-to-enter-key-event-handler-on-a-react-bootstrap-input-component

function Comments() {
  const [text, setText] = useState<string>("");
  const [comments, setComments] = useState<string[]>([]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && text.trim() !== "") {
      setComments((prev) => [text.trim(), ...prev]);
      setText("");
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {comments.length > 0 &&
        comments.map((comment, index) => (
          <div
            key={index}
            className="rounded-lg border-2 border-border bg-background px-4 py-3 shadow-retro"
          >
            {comment}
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