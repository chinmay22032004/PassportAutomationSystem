// main.jsx - Vite React entrypoint using Data Router with v7 future flags
import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import App from './App.jsx';
import './index.css';
import { AuthProvider } from './context/AuthContext.jsx';

const router = createBrowserRouter([
  { path: '*', element: (
      <AuthProvider>
        <App />
      </AuthProvider>
    ) },
], {
  future: {
    v7_startTransition: true,
    v7_relativeSplatPath: true,
  }
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} future={{ v7_startTransition: true, v7_relativeSplatPath: true }} />
  </React.StrictMode>
);
