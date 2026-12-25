import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

const Layout = () => (
  <div className="min-h-screen bg-[#F6F6F4]">
    <Navbar />
    <div className="lg:pl-60">
      <main className="mx-auto max-w-[1160px] px-4 py-6 sm:px-8 sm:py-8">
        <Outlet />
      </main>
    </div>
  </div>
);

export default Layout;
