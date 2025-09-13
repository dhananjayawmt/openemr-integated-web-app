import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import App from './pages/App'
import Callback from './pages/Callback'
import Patients from './pages/Patients'

const router = createBrowserRouter([
    { path: '/', element: <App /> },
    { path: '/callback', element: <Callback /> },
    { path: '/patients', element: <Patients /> },
])

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <RouterProvider router={router} />
    </React.StrictMode>
)
