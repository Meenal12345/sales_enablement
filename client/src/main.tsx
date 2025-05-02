import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { useStore } from "@/lib/store";

// Initialize the store when the app first loads
const initializeApp = async () => {
  try {
    // Fetch current user data
    const response = await fetch("/api/me");
    if (response.ok) {
      const userData = await response.json();
      useStore.getState().setCurrentUser(userData);
    }
  } catch (error) {
    console.error("Failed to initialize app:", error);
  }
};

// Initialize app then render
initializeApp().then(() => {
  createRoot(document.getElementById("root")!).render(<App />);
});
