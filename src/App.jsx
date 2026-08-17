import { Routes, Route } from 'react-router-dom'
import { Toaster } from 'sonner'
import { Landing } from './pages/Landing.jsx'
import { BoardPage } from './pages/BoardPage.jsx'
import { NotFound } from './pages/NotFound.jsx'
import { BoardLayout } from './layouts/BoardLayout.jsx'

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route element={<BoardLayout />}>
          <Route path="/board" element={<BoardPage />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Toaster position="top-center" richColors />
    </>
  )
}

export default App
