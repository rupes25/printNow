import ProtectedRoute from './auth/ProtectedRoute'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import LandingPage from './common/LandingPage'
import Login from './common/Login'
import Signup from './common/Signup'
import UserHomepage from './user/UserHomepage'
import UserSelectOption from './user/UserSelectOption'
import OwnerShopCreate from './owner/OwnerShopCreate'
import OwnerHomepage from './owner/OwnerHomepage'
import OwnerPriceChange from './owner/OwnerPriceChange'
import OwnerRequests from './owner/OwnerRequests'
import OwnnerPriceZone from './owner/OwnnerPriceZone'
import OwnerPriceEdit from './owner/OwnerPriceEdit'
import UserPrintForm from './user/UserPrintForm'
import OwnerComponentCreate from './owner/OwnerComponentCreate'


const App = () => {
  return (
    <BrowserRouter>
      <Routes>

        {/* Common routes */}
        <Route path='/' element={<LandingPage />} />
        <Route path='/login' element={<Login />} />
        <Route path='/signup' element={<Signup />} />

        <Route element={<ProtectedRoute role="user" />}>
          <Route path='/user' element={<UserHomepage />} />
          <Route path='/user/home' element={<UserHomepage />} />
          <Route path='/user/shopoption' element={<UserSelectOption />} />
          <Route path='/user/shopoption/:shopId' element={<UserSelectOption />} />
          <Route path='/user/printdetails' element={<UserPrintForm />} />
        </Route>

        <Route element={<ProtectedRoute role="owner" />}>
          <Route path='/owner' element={<OwnerHomepage />} />
          <Route path='/owner/home' element={<OwnerHomepage />} />
          <Route path='/owner/shopcreate' element={<OwnerShopCreate />} />
          <Route path='/owner/request' element={<OwnerRequests />} />
          <Route path='/owner/requests' element={<OwnerRequests />} />
          <Route path='/owner/pricing' element={<OwnerPriceChange />} />
          <Route path='/owner/pricing/zone/:serviceId' element={<OwnerPriceEdit />} />
          <Route path='/owner/pricing/zone' element={<OwnnerPriceZone />} />
          <Route path='/owner/services' element={<OwnerComponentCreate />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
