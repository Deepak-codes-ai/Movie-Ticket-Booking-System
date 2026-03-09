import React, { useEffect, useState } from "react";
import { moviesPageStyles } from "../assets/dummyStyles";
import { Link } from "react-router-dom";

const API_BASE = "http://localhost:3001";

const COLLAPSE_COUNT = 12;
const PLACEHOLDER = "https://via.placeholder.com/400x600?text=No+Poster";

const getUploadUrl = (maybe) => {
  if (!maybe) return null;
  if (typeof maybe !== "string") return null;
  if (maybe.startsWith("http://") || maybe.startsWith("https://")) return maybe;
  return `${API_BASE}/uploads/${String(maybe).replace(/^uploads\//, "")}`;
};

const categoriesList = [
  { id: "all", name: "All Movies" },
  { id: "action", name: "Action" },
  { id: "horror", name: "Horror" },
  { id: "comedy", name: "Comedy" },
  { id: "adventure", name: "Adventure" },
];

const mapBackendMovie = (m) => {
  const id = m._id || m.id || "";
  const title = m.movieName || m.title || "Untitled";
  const rawImg = m.poster || m.latestTrailer?.thumbnail || m.thumbnail || null;
  const image = getUploadUrl(rawImg) || PLACEHOLDER;

  // pick first category (normalize to lowercase for category id comparisons)
  const cat =
    (Array.isArray(m.categories) && m.categories[0]) ||
    m.category ||
    (Array.isArray(m.latestTrailer?.genres) && m.latestTrailer.genres[0]) ||
    "General";

  const category = String(cat || "General");

  return { id, title, image, category, raw: m };
};

const MoviePages = () => {
  const [activeCategory, setactiveCategory] = useState("all");
  const [showAll, setShowAll] = useState(false);
  const [movies, setMovies] = useState([]);
  const [loading, setloading] = useState(true);
  const [error, seterror] = useState(null);

  useEffect(() => {
    const ac = new AbortController();
    let mounted = true;

    async function load() {
      setloading(true);
      seterror(null);

      try {
        const url = `${API_BASE}/api/movies?limit=200`;
        const res = await fetch(url, { signal: ac.signal });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const json = await res.json();
        const items = Array.isArray(json.items) ? json.items : [];

        const mapped = items.map(mapBackendMovie);

        console.log("Movies loaded:", mapped);

        if (mounted) {
          setMovies(mapped);
          setloading(false);
        }
      } catch (err) {
        if (err.name === "AbortError") return;

        console.error("Failed to load movies:", err);

        try {
          const res2 = await fetch(`${API_BASE}/api/movies?limit=200`);
          if (!res2.ok) throw new Error(`Fallback HTTP ${res2.status}`);

          const json2 = await res2.json();
          const items2 = Array.isArray(json2.items) ? json2.items : [];

          const mapped2 = items2.map(mapBackendMovie);

          if (mounted) {
            setMovies(mapped2);
            setloading(false);
          }
        } catch (err2) {
          if (err2.name === "AbortError") return;

          console.error("Movies fallback failed:", err2);

          if (mounted) {
            seterror("Unable to load movies.");
            setloading(false);
          }
        }
      }
    }

    load();

    return () => {
      mounted = false;
      ac.abort();
    };
  }, []);
  const filteredMovies =
    activeCategory === "all"
      ? movies
      : movies.filter(
          (movie) =>
            movie.category &&
            movie.category.toLowerCase() === activeCategory.toLowerCase(),
        );

  useEffect(() => {
    setShowAll(false);
  }, [activeCategory]);

  const visibleMovies = showAll
    ? filteredMovies
    : filteredMovies.slice(0, COLLAPSE_COUNT);

  return (
    <div className={moviesPageStyles.container}>
      <section className={moviesPageStyles.categoriesSection}>
        <div className={moviesPageStyles.categoriesContainer}>
          <div className={moviesPageStyles.categoriesFlex}>
            {categoriesList.map((category) => (
              <button
                key={category.id}
                className={`${moviesPageStyles.categoryButton.base} ${activeCategory === category.id ? moviesPageStyles.categoryButton.active : moviesPageStyles.categoryButton.inactive}`}
                onClick={() => setactiveCategory(category.id)}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className={moviesPageStyles.moviesSection}>
        <div className={moviesPageStyles.moviesContainer}>
          {loading ? (
            <div className="py-12 text-center text-gray-300">
              Loading Movies...
            </div>
          ) : error ? (
            <div className="py-12 text-center text-red-400">{error}</div>
          ) : (
            <div className={moviesPageStyles.moviesGrid}>
              {visibleMovies.map((movie) => (
                <Link
                  key={movie.id}
                  to={`/movies/${movie.id}`}
                  state={{ movie }}
                  className={moviesPageStyles.movieCard}
                >
                  <div className={moviesPageStyles.movieImageContainer}>
                    <img
                      src={movie.image}
                      alt={movie.title}
                      className={moviesPageStyles.movieImage}
                    />
                  </div>

                  <div className={moviesPageStyles.movieInfo}>
                    <h4 className={moviesPageStyles.movieTitle}>
                      {movie.title}
                    </h4>
                    <div className={moviesPageStyles.movieCategory}>
                      <span className={moviesPageStyles.movieCategoryText}>
                        {movie.category}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}

              {filteredMovies.length === 0 && (
                <div className={moviesPageStyles.emptyState}>
                  No movie found in this category.
                </div>
              )}
            </div>
          )}

          {filteredMovies.length > COLLAPSE_COUNT && (
            <div className={moviesPageStyles.showMoreContainer}>
              <button
                onClick={() => setShowAll((prev) => !prev)}
                className={moviesPageStyles.showMoreButton}
                type="button"
              >
                {showAll
                  ? "Show Less"
                  : `Show More (${filteredMovies.length - COLLAPSE_COUNT} more)`}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default MoviePages;
