import { createRoot } from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import { AuthProvider } from './auth/AuthContext.jsx'

createRoot(document.getElementById('root')).render(
    <AuthProvider>
        <Toaster position="top-right" toastOptions={{
            duration: 3500,
            style: {
                background: "var(--surface, white)", color: "var(--green)",
                border: "1px solid var(--sage)", fontFamily: "Inter, system-ui, sans-serif",
                pointerEvents: "none", fontSize: "14px", maxWidth: "min(360px, calc(100vw - 32px))", overflowWrap: "anywhere",
            },
            success: { iconTheme: { primary: "#235347", secondary: "#fff" } },
            error: { duration: 4500 },
            loading: { duration: Infinity },
        }} />
        <App />
    </AuthProvider>
)
