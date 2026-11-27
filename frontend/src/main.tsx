import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { ProcessingProvider } from "./context/ProcessingContext";
import "./index.css";

ReactDOM.createRoot(document.getElementById("app")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <ProcessingProvider>
        <App />
      </ProcessingProvider>
    </BrowserRouter>
  </React.StrictMode>
);
