/**
 * MY-G-YM — client routes under `<Layout>`.
 * Home, BMI, 3D Gym, Cardio, Nutrition (AI).
 */
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { HomePage } from './pages/HomePage'
import { CalculatorPage } from './pages/CalculatorPage'
import { CardioPage } from './pages/CardioPage'
import { GymPage } from './pages/GymPage'
import { NutritionPage } from './pages/NutritionPage'
import { WeightPage } from './pages/WeightPage'
import { LoginPage } from './pages/LoginPage'
import { SignupPage } from './pages/SignupPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<SignupPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/calculator" element={<CalculatorPage />} />
            <Route path="/cardio" element={<CardioPage />} />
            <Route path="/gym" element={<GymPage />} />
            <Route path="/nutrition" element={<NutritionPage />} />
            <Route path="/weight" element={<WeightPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
