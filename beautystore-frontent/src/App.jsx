
import { Route, Router, RouterContextProvider, Routes } from 'react-router-dom'
import './App.css'
import Home from './users/pages/Home'
import BeautyPro from './users/pages/BeautyPro'
import Footer from './components/Footer'
import Beautician from './beauticianArea/Beautician'
import Contact from './users/pages/Contact'
import Auth from './pages/Auth'
import Registrations from './beauticianArea/Registerations'
import AdminCollection from './admin/pages/AdminCollection'
import BeauticianLogin from './beauticianArea/BeauticianLogin'
import BeauticiansProfile from './beauticianArea/BeauticiansProfile'
import BeauticianBooking from './beauticianArea/BeauticianBooking'
import Cart from './users/pages/Cart'
import BeautyProReg from './admin/pages/BeautyProReg'
import UserProfile from './users/pages/UserProfile'



function App() {
  

  return (
    <>

  
      
         <Routes>
                <Route path='/' element={<Home/>}/>
                <Route path='/products' element={<BeautyPro/>}/>
                 <Route path='/beauticians' element={<Beautician/>}/>
                 <Route path='/contact' element={<Contact/>}/>
                 <Route path='/login' element={<Auth/>}/>
                 <Route path='/register' element={<Auth isLogin={true}/>}/>
                 <Route path='/registration' element={<Registrations/>}/>
                 <Route path='/admin' element={<AdminCollection/>}/>
                 <Route path='/blogin' element={<BeauticianLogin/>}/>
                <Route path='/beautician-profile/:id' element={<BeauticiansProfile/>}/>
                <Route path="/beautician-booking" element={<BeauticianBooking />} />
                <Route path="/productcart" element={<Cart />} />
                <Route path="/proreg" element={<BeautyProReg />} />
                <Route path="/profile" element={<UserProfile />} />

    
         </Routes>
     

     <Footer/>
   </>
  )
}

export default App
