# Deployment
Browser → Vite proxy → Express / Socket.IO → Prisma → PostgreSQL
                                      ↑
                              simulation worker

Run one API instance. Delivery writes lock a match, append an immutable event and update a JSON snapshot in one transaction. Outbox delivery follows commit. Clients refetch canonical snapshots. Keep the database on private storage and terminate TLS upstream.
