import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { ActorProvider } from "./actor.jsx";
import "./styles.css";
ReactDOM.createRoot(document.getElementById("root")).render(
  <ActorProvider>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </ActorProvider>
);
