# Guarded DOM writes

The game re-renders constantly, so one shared MutationObserver tells the controllers about it.
Writing an attribute or a class queues a mutation record even when nothing changes. An
unguarded write in a listener therefore triggers the listener again, forever. Write only what
differs (`utils/guardedWrites.ts`).
