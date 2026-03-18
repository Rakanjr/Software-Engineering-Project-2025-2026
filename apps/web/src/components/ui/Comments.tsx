import { useState } from 'react';
import React from 'react';

function Comments() {

    const [text, setText] = useState("");
    return (
        <div className="rounded-lg border-2 border-border bg-background px-4 py-3 shadow-retro">
            <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder='Add a comment...'
            />
            <p className="text-sm leading-6 text-muted-foreground">You typed: {text}</p>
        </div>
    )
}

export default Comments;