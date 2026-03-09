import mongoose from "mongoose";

//Person information-----------
const personSchema = new mongoose.Schema({
  name: { type: String, trim: true, default: "" },
  role: { type: String, trim: true, default: "" }, //use for cast
  file: { type: String, trim: true, default: null }, //url
}, {
  _id: false
});

//Date-Time information-----------
const slotSchema = new mongoose.Schema({
  date: { type: String, default: "" },
  time: { type: String, default: "" },
  ampm: { type: String, enum: ["AM", "PM"], default: "AM" },

}, {
  _id: false
});

//Trailer information-----------
const latestTrailerSchema = new mongoose.Schema({
  title: { type: String, trim: true },
  genres: [{ type: String }],
  duration: {
    hours: { type: Number, default: 0 },
    minutes: { type: Number, default: 0 },
  },
  year: { type: Number },
  description: { type: String, trim: true },
  thumbnail: { type: String, trim: true },
  videoId: { type: String, trim: true },
  directors: [personSchema],
  producers: [personSchema],
  singers: [personSchema],
}, {
  id: false
})

//Movie  information-----------
const movieSchema = new mongoose.Schema({

  type: {
    type: String,
    enum: ["normal", "featured", "releaseSoon", "latestTrailers"],
    default: "normal",
  },

  movieName: { type: String, trim: true },
  categories: [{ type: String }],
  poster: { type: String, trim: true }, //filename or url taken
  trailerUrl: { type: String, trim: true },
  videoUrl: { type: String, trim: true },
  rating: { type: Number, default: 0 },
  duration: { type: Number, default: 0 },


  //for pricing
  slots: [slotSchema],
  seatPrices: {
    standard: { type: Number, default: 0 },
    recliner: { type: Number, default: 0 },
  },

  auditorium: { type: String, trim: true, default: "Audi 1" },
  //people details
  cast: [personSchema],
  directors: [personSchema],
  producers: [personSchema],

  //story of particular pictures
  story: { type: String, trim: true },
  latestTrailer: latestTrailerSchema,
}, {
  timestamps: true
})


const Movie = mongoose.model.Movie || mongoose.model("Movie", movieSchema)

export default Movie;