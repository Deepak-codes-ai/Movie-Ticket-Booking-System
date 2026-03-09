import React from "react";
import { bannerStyles } from "../assets/dummyStyles";
import Video from "../assets/MovieBannerVideo.mp4";
import { Info, Star, Ticket } from "lucide-react";

const Banner = () => {
  return (
    <div className={bannerStyles.container}>
      <div className={bannerStyles.videoContainer}>
        <video autoPlay loop muted playsInline className={bannerStyles.video}>
          <source src={Video} type="video/mp4" />
          {/* fallback text */}
          Your browser does'nt suuport the video tag.
        </video>
        <div className={bannerStyles.overlay}></div>
      </div>

      {/* Content */}
      <div className={bannerStyles.content}>
        <div className={bannerStyles.contentInner}>
          <h1
            className={bannerStyles.title}
            style={{ fontFamily: "'Dancing Script',cursive" }}
          >
            Legacy of Lights
          </h1>
          <p className={bannerStyles.description}>
            From classic storytelling to modern blockbusters, reserve your seats
            and relive the magic of cinema.
          </p>
          <div className={bannerStyles.ratingGenreContainer}>
            <div className={bannerStyles.ratingContainer}>
              <div className={bannerStyles.starsContainer}>
                {[1, 2, 3, 4, 5].map((stars) => (
                  <Star
                  fill="yellow"
                  stroke="none"
                    key={stars}
                    className={bannerStyles.star}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <span className={bannerStyles.ratingText}>4.8/5</span>
            </div>
            <div className={bannerStyles.genreText}>
              ● Adventure ● Adventure ● FAntasy
            </div>
          </div>

          {/* Buttons */}

          <div className={bannerStyles.buttonsContainer}>
            <a href="/movies" className={bannerStyles.bookButton}>
              <Ticket className={bannerStyles.icon} fill="white" />
              Book Movies
            </a>

            <a href="/contact" className={bannerStyles.infoButton}>
              <Info className={bannerStyles.icon} />
              More Info
            </a>
          </div>
        </div>
      </div>
      <style>{bannerStyles.customCSS}</style>
    </div>
  );
};

export default Banner;
