import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./fonts.css";
import "./index.css";
import "./customer-theme.css";

try {
  ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
} catch (err) {
  console.error("Error rendering app:", err);
  document.getElementById("root").innerHTML =
    '<div style="color: red; padding: 20px;">Error: ' + err.message + "</div>";
}
