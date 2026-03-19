import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import AddTrade from './pages/AddTrade'
import History from './pages/History'
import Evaluate from './pages/Evaluate'
import { useTrades } from './store/useTrades'

export default function App() {
  const { trades, addTrade, deleteTrade } = useTrades()

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-950 text-white">
        <Navbar />
        <main className="max-w-7xl mx-auto px-6 py-8">
          <Routes>
            <Route path="/" element={<Dashboard trades={trades} />} />
            <Route path="/add" element={<AddTrade onAdd={addTrade} trades={trades} />} />
            <Route path="/history" element={<History trades={trades} onDelete={deleteTrade} />} />
            <Route path="/evaluate" element={<Evaluate trades={trades} />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
