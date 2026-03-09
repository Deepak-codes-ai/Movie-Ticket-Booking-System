import { useEffect, useState } from "react";
import Home from "./pages/Home";
import { Routes, Route, useLocation } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Movie from "./pages/Movie";
import Release from "./pages/Release";
import Booking from "./pages/Booking";
import Contact from "./pages/Contact";
import MovieDetailPage from "./pages/MovieDetailPage";
import MoviesDetailHome from "./pages/MoviesDetailHome";
import SeatSelector from "./pages/seatSelector";
import SeatSeectorHome from "./components/SeatSeectorHome";
import VerifyPayments from "../VerifyPayments";

function ScrollToTop() {
  const location = useLocation();

  // Disable browser auto scroll restoration (do once)
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "scrollRestoration" in window.history
    ) {
      try {
        window.history.scrollRestoration = "manual";
      } catch (e) {
        // ignore
      }
    }
  }, []);

  useEffect(() => {
    // If there's a hash (e.g. /page#section), try to jump to that element
    if (location.hash) {
      const id = location.hash.replace("#", "");
      const el =
        document.getElementById(id) || document.querySelector(location.hash);
      if (el) {
        el.scrollIntoView({
          behavior: "auto",
          block: "start",
          inline: "nearest",
        });
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
        return;
      }
    }

    // Force immediate top-of-page
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [location.pathname, location.search, location.hash]);

  return null;
}

const App = () => {
  useEffect(() => {
    const prevHtmlOverflowX = document.documentElement.style.overflowX;
    const prevBodyOverflowX = document.body.style.overflowX;

    document.documentElement.style.overflowX = "hidden";
    document.body.style.overflowX = "hidden";

    return () => {
      // restore previous values just in case other scripts rely on them
      document.documentElement.style.overflowX = prevHtmlOverflowX;
      document.body.style.overflowX = prevBodyOverflowX;
    };
  }, []);

  return (
    <>
      <ScrollToTop />
      <div className="min-h-screen w-full overflow-x-hidden">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/movies" element={<Movie />} />
          <Route path="/releases" element={<Release />} />
          <Route path="/bookings" element={<Booking />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/movies/:id" element={<MovieDetailPage />} />
          <Route path="/movie/:id" element={<MoviesDetailHome />} />
          <Route path="/movie/:id/seat/:slot" element={<SeatSelector />} />
          <Route
            path="/movies/:id/seat-selector/:slot"
            element={<SeatSelector />}
          />

          <Route path="/movie/:id/seat/:slot" element={<SeatSeectorHome />} />
          <Route
            path="/movie/:id/seat-selector/:slot"
            element={<SeatSeectorHome />}
          />

          <Route path="/success" element={<VerifyPayments />} />
          <Route path="/cancel" element={<VerifyPayments />} />
        </Routes>
      </div>
    </>
  );
};

export default App;
