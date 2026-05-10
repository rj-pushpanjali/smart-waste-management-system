import { useEffect, useRef } from "react";
import { io } from "socket.io-client";

const SOCKET_URL = "http://127.0.0.1:5000";

const useSocket = ({ onNewAlert, onAlertResolved, onBinUpdated } = {}) => {
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ["websocket"] });
    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);
    });

    if (onNewAlert) socket.on("new_alert", onNewAlert);
    if (onAlertResolved) socket.on("alert_resolved", onAlertResolved);

    // New — fires when worker updates bin status
    // Map page listens to this to update marker color in real time
    if (onBinUpdated) socket.on("bin_updated", onBinUpdated);

    socket.on("disconnect", () => {
      console.log("Socket disconnected");
    });

    return () => socket.disconnect();
  }, []);

  return socketRef;
};

export default useSocket;