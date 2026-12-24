# Delivery ordering

```mermaid
sequenceDiagram
  participant Actor as Admin or worker
  participant Service as advance
  participant DB as PostgreSQL
  participant Engine as applyDelivery
  participant Consumer as Outbox loop
  Actor->>Service: Command or due match
  Service->>DB: Begin and lock match
  Service->>DB: Check previous result and version or worker readiness
  Service->>Engine: Snapshot and persisted RNG
  Engine-->>Service: Next state and ball
  Service->>DB: Append ball, settle questions, update state and enqueue version
  Service->>DB: Commit
  Consumer->>DB: Read pending rows
  Consumer-->>Consumer: Notify subscribed sockets
  Consumer->>DB: Delete dispatched row
```

The worker scans up to 20 due matches and processes each under its own transaction. A second worker waits for the row and checks due time again. Jobs remain durable when the process stops. An exception rolls back the delivery. Delay doubles after each failure until the fifth pauses that match. A previous command with the same actor, key and payload returns its stored response before checking version.

UPCOMING moves to LIVE on start. LIVE supports pause, resume, speed and manual deliveries while paused. A declaration or innings end produces INNINGS_BREAK unless the result is determined. Next innings or a valid follow-on returns the match to LIVE. COMPLETED and CANCELLED are terminal. The public score read removes the seed and projects contributions from committed deliveries through the observed version.

Submission locks its question and tests clock_timestamp() at insert. A unique constraint handles collisions. Settlement locks the same row and posts credits inside the scoring transaction. On cancellation, incomplete over submissions have no credit. Older match versions can be ignored safely because the client asks for a fresh snapshot.

The outbox handles process failure before dispatch. A crash between dispatch and deletion may duplicate the invalidation. Socket delivery has no per-client durable acknowledgement. Reconnect and REST reads cover missed events.
