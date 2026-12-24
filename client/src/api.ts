import { useEffect } from "react";
import axios from "axios";
import { QueryClient, useQuery } from "@tanstack/react-query";
import { create } from "zustand";
import { io } from "socket.io-client";
export const cache = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});
export const session = create<{
  user?: {
    name: string;
    role: string;
    theme: string;
    bio: string;
    alerts: boolean;
  };
  ready: boolean;
  error: string;
}>(() => ({ ready: false, error: "" }));
const http = axios.create({ baseURL: "/api/v1" });
function accept(data: any) {
  socket.auth = { token: data.accessToken };
  socket.disconnect().connect();
  http.defaults.headers.common.Authorization = "Bearer " + data.accessToken;
  session.setState({ user: data.user, ready: true, error: "" });
}
let refreshing: Promise<void> | undefined;
export function refresh() {
  return (refreshing ??= http
    .post("/auth/refresh")
    .then((r) => accept(r.data.data))
    .catch(() => {
      delete http.defaults.headers.common.Authorization;
      socket.auth = {};
      socket.disconnect().connect();
      cache.removeQueries({
        predicate: (q) => /^\/(admin|me|chat)\//.test(String(q.queryKey[0])),
      });
      session.setState({ ready: true, user: undefined });
    })
    .finally(() => (refreshing = undefined)));
}
http.interceptors.response.use(
  (r) => r,
  async (e) => {
    if (
      e.response?.status === 401 &&
      !e.config.url.startsWith("/auth") &&
      !e.config.retried
    ) {
      await refresh();
      if (session.getState().user)
        return http({
          ...e.config,
          retried: true,
          headers: {
            Authorization: http.defaults.headers.common.Authorization,
          },
        });
    }
    throw e;
  },
);
export function useData(path: string, interval = false) {
  useEffect(() => {
    const roomId = path.match(/^\/chat\/rooms\/([^/]+)/)?.[1];
    if (!roomId) return;
    const join = () => {
      socket.emit("chat:join", { roomId }, () =>
        cache.invalidateQueries({ queryKey: [path] }),
      );
    };
    if (socket.connected) join();
    socket.on("connect", join);
    return () => {
      socket.off("connect", join);
      if (socket.connected) socket.emit("chat:leave", { roomId });
    };
  }, [path]);
  return useQuery({
    queryKey: [path],
    queryFn: async () => (await http.get(path)).data.data,
    enabled: !!path,
    refetchInterval: interval ? 2500 : false,
  });
}
export async function act(url: string, data = {}, method = "POST") {
  try {
    const res = await http.request({
      url,
      method,
      data,
      headers: { "Idempotency-Key": crypto.randomUUID() },
    });
    if (res.data.data?.accessToken) accept(res.data.data);
    session.setState({ error: "" });
    await cache.invalidateQueries();
    return true;
  } catch (e: any) {
    session.setState({
      error: e.response?.data?.message || "Connection failed",
    });
    return false;
  }
}
// WebSocket upgrades go straight to the persistent Railway process.
const socket = io(
  import.meta.env.VITE_RAILWAY_ORIGIN
    ? new URL(import.meta.env.VITE_RAILWAY_ORIGIN).origin
    : undefined,
);
socket.on("connect", () =>
  socket.emit("matches:subscribe", {}, () => cache.invalidateQueries()),
);
socket.on("user:session-revoked", () => void refresh());
socket.on("connect_error", (e) => {
  if (e.message === "AUTH_REQUIRED") void refresh();
});

const versions = new Map<string, number>();
socket.on("match:updated", ({ matchId, version }) => {
  if ((versions.get(matchId) ?? -1) >= version) return;
  versions.set(matchId, version);
  cache.invalidateQueries({
    predicate: (q) => String(q.queryKey[0]).startsWith("/matches"),
  });
});
// Send no room or private message content to public connections.
socket.on("chat:invalidate", () => {
  cache.invalidateQueries({
    predicate: (q) => String(q.queryKey[0]).startsWith("/chat/"),
  });
});
