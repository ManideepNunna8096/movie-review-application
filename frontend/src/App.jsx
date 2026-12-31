import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Header from './components/Header'
import Home from './components/Home'
import MovieDetails from './components/MovieDetails'
import { AuthProvider } from './context/AuthContext'
import AdminReports from './components/AdminReports'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/movies/:imdbId" element={<MovieDetails />} />
          <Route path="/admin/reports" element={<AdminReports />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
