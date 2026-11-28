import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import TopBar from "./TopBar";
import Navbar from "./Navbar";
import Footer from "./Footer";
import FeaturesStrip from "./FeaturesStrip";
import Loader from "../ui/Loader";

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <TopBar />
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<Loader fullPage />}>
          <Outlet />
        </Suspense>
      </main>
      <div className="border-t border-gray-100 bg-green-50/40 py-6">
        <FeaturesStrip compact />
      </div>
      <Footer />
    </div>
  );
}
