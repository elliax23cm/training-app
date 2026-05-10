import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from '@/components/Layout'
import Hem from '@/pages/Hem'
import Program from '@/pages/Program'
import Trana from '@/pages/Trana'
import Progress from '@/pages/Progress'
import Ovningar from '@/pages/Ovningar'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Hem />} />
          <Route path="program" element={<Program />} />
          <Route path="trana" element={<Trana />} />
          <Route path="progress" element={<Progress />} />
          <Route path="ovningar" element={<Ovningar />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
