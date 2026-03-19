import { useState } from "react";
import React from "react";
import type { isFileLoadingAllowed } from "vite";

// ! https://www.pluralsight.com/resources/blog/guides/how-to-enter-key-event-handler-on-a-react-bootstrap-input-component

function Comments() {
  const [text, setText] = useState<string>("");

  type Comment = {
    text: string;
    createdAt: number;
  };

  const [comments, setComments] = useState<Comment[]>([]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && text.trim() !== "") {
        const newComment = {
            text: text.trim(),
            createdAt: Date.now(),
        };

        setComments((prev) => [newComment, ...prev]);
        setText("");
    }
    
  };

  // ! https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/now#:~:text=The%20Date.,January%201%2C%201970%2C%20UTC.
  // ! Date.now() returns number of miliseconds since epoch. This means to get seconds we must do current time minus comment time then divided by 1000
  // ! https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/floor 

  const calculateTime = (timestamp:number) => {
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
  }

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