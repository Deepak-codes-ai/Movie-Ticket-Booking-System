import React from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import MoviePages from "../components/MoviePages";

const Movie = () => {
  return (
    <div>
      <Navbar />
      <MoviePages />
      <Footer />
    </div>
  );
};

export default Movie;
