// src/App.jsx
import React, { useState, useEffect } from "react";
import { AuthKitProvider, useFarcasterAuth } from "@farcaster/auth-kit";
import "./App.css";

const config = {
  relay: "https://relay.farcaster.xyz",
  rpcUrl: "https://mainnet.optimism.io",
  domain: "https://thegoldenape2.netlify.app/", // GANTI DENGAN DOMAINMU
};

const KawaiiApp = () => {
  const { isAuthenticated, user, loginWithFarcaster } = useFarcasterAuth();

  const [kawaiiItems, setKawaiiItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch kawaii images
  useEffect(() => {
    const fetchKawaiiData = async () => {
      try {
        const res = await fetch(
          "https://api.waifu.im/search?included_tags=maid&many=true"
        );
        const data = await res.json();
        setKawaiiItems(data?.images?.slice(0, 12) || []);
      } catch (e) {
        console.error("Error fetching data:", e);
      } finally {
        setIsLoading(false);
      }
    };

    fetchKawaiiData();
  }, []);

  // Trigger cast via mini-app frame
  const sendToFrame = async (item) => {
    if (!isAuthenticated) {
      alert("Login Farcaster dulu!");
      return;
    }

    try {
      const payload = {
        fid: user.fid,
        url: item.url,
        tag: item.tags[0]?.name || "kawaii",
      };

      await fetch("/api/frame", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      alert("Frame sent! Lihat di Warpcast ✨");
    } catch (err) {
      console.error("Failed:", err);
    }
  };

  if (isLoading) {
    return (
      <div className="loader-container">
        <div className="kawaii-loader"></div>
        <p>Loading kawaii...</p>
      </div>
    );
  }

  return (
    <div className="kawaii-app">
      <header>
        <h1>✨ Kawaii Universe ✨</h1>
        <p>Discover & share adorable anime moments</p>
      </header>

      {!isAuthenticated && (
        <button className="login-btn" onClick={loginWithFarcaster}>
          Login with Farcaster
        </button>
      )}

      <div className="content-grid">
        {kawaiiItems.map((item) => (
          <div
            className="kawaii-card"
            key={item.image_id}
            onClick={() => setSelectedItem(item)}
          >
            <img src={item.url} alt="kawaii" className="kawaii-image" />
            <div className="tags">
              {item.tags.slice(0, 2).map((t) => (
                <span key={t.tag_id}>#{t.name}</span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {selectedItem && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button
              className="close-btn"
              onClick={() => setSelectedItem(null)}
            >
              ✕
            </button>

            <img
              src={selectedItem.url}
              alt="Selected"
              className="modal-image"
            />

            <div className="modal-actions">
              <button onClick={() => sendToFrame(selectedItem)}>
                🎀 Cast as Frame
              </button>
              <button
                onClick={() =>
                  navigator.clipboard.writeText(selectedItem.url)
                }
              >
                📋 Copy URL
              </button>
            </div>
          </div>
        </div>
      )}

      <footer>
        {isAuthenticated ? (
          <p>Logged in as: {user.username || `FID ${user.fid}`}</p>
        ) : (
          <p>Please login to cast</p>
        )}
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AuthKitProvider config={config}>
      <KawaiiApp />
    </AuthKitProvider>
  );
}
