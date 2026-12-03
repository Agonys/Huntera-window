# Drop history

In memory only: it starts empty, and nothing needs cleaning up on disk. New drops collect in a
buffer of 300. When it is full it joins the history and everything beyond the last 1000 goes
at once, so a full history isn't shifted on every drop.
