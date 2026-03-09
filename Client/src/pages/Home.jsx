import React from "react";
import Navbar from "../components/Navbar";
import Banner from "../components/Banner";
import Movies from "../components/Movies";
import Trailer from "../components/Trailer";
import News from "../components/News";
import Footer from "../components/Footer";

const Home = () => {
  return (
    <div>
      <Navbar />
      <Banner />
      <Movies />
      <Trailer />
      <News />
      <Footer/>
    </div>
  );
};

export default Home;
