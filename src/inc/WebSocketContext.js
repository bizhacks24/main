import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";

const WebSocketContext = createContext(null);

export const WebSocketProvider = ({ children }) => {

    const [socket, setSocket] = useState(null);

    useEffect(() => {
        const newSocket = io("http://localhost:9990", { 
            transports: ["websocket"],  // Force WebSocket for reliability
            reconnection: true, // Enable auto-reconnect
            reconnectionAttempts: Infinity, // Unlimited retries
            reconnectionDelay: 2000, // Wait 2 seconds before retrying
            reconnectionDelayMax: 10000, // Maximum 10s delay before reconnect
            timeout: 20000,             // Wait 20s before declaring timeout
            autoConnect: true,          // Automatically try to connect
            pingInterval: 5000,         // Send heartbeat ping every 5s
            pingTimeout: 10000          // Disconnect if no pong in 10s
        });

        setSocket(newSocket);

        // ✅ Log Connection Status
        newSocket.on("connect", () => {
            console.log("🔥 Connected:", newSocket.id);
            newSocket.emit("resync_data"); // ✅ Request lost data after reconnect
        });
        

        // ✅ 2. Detect Disconnections & Auto-Reconnect
        newSocket.on("disconnect", (reason) => {
            console.warn("❌ Disconnected! Reason:", reason);
            if (reason === "ping timeout" || reason === "transport close") {
                console.warn("⚠️ Lost connection! Trying to reconnect...");
                newSocket.connect(); // Force reconnection
            }
        });

        newSocket.on("connect_error", (err) => {
            console.error("🚨 Connection Error:", err.message);
            setTimeout(() => {
                console.log("♻️ Retrying connection...");
                newSocket.connect();
            }, 5000); // Wait 5s before retrying
        });

        // ✅ 3. Send Pings Manually to Keep Connection Alive (Optional)
        const pingInterval = setInterval(() => {
            if (newSocket.connected) {
                newSocket.emit("ping");
                console.log("📡 Sent 'ping' to server");
            }
        }, 5000); // Send a ping every 5 seconds

        newSocket.on("pong", () => console.log("🔥 Server responded with 'pong'"));

        // ✅ Cleanup on Unmount
        return () => {
            newSocket.off("connect");
            newSocket.off("disconnect");
            newSocket.off("connect_error");
            newSocket.off("pong");
            clearInterval(pingInterval); // Clear interval to prevent memory leaks
            newSocket.disconnect();
            console.log("❌ WebSocket Disconnected");
        };
    }, []); // Runs only once on component mount

    return (
        <WebSocketContext.Provider value={socket}>
            {children}
        </WebSocketContext.Provider>
    );
};

export const useWebSocket = () => useContext(WebSocketContext);
