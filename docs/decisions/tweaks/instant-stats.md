# Instant stats

Stats are reported when a message that changes them arrives, so the Live bars move at once.
Not in the message handler itself: it may run before the game has applied the message. A poll
every second covers what no message announces (experience per hour, hunt name, connection).
