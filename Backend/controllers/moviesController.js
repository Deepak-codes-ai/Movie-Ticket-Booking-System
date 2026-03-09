import mongoose from "mongoose";
import Movie from '../models/movieModels.js';
import path from 'path';
import fs from 'fs';

const API_BASE = 'http://localhost:3001';

/* ---------------------- small helpers ---------------------- */
// Builds a full upload URL from a filename or returns null if invalid
const getUploadUrl = (val) => {
  if (!val) return null;
  if (typeof val === "string" && /^(https?:\/\/)/.test(val)) return val;
  const cleaned = String(val).replace(/^uploads\//, "");
  if (!cleaned) return null;
  return `${API_BASE}/uploads/${cleaned}`;
};

// Extracts the filename from a URL or upload path
const extractFilenameFromUrl = (u) => {
  if (!u || typeof u !== "string") return null;
  const parts = u.split("/uploads/");
  if (parts[1]) return parts[1];
  if (u.startsWith("uploads/")) return u.replace(/^uploads\//, "");
  return /^[^\/]+\.[a-zA-Z0-9]+$/.test(u) ? u : null;
};

// Deletes a file from the uploads folder if it exists
const tryUnlinkUploadUrl = (urlOrFilename) => {
  const fn = extractFilenameFromUrl(urlOrFilename);
  if (!fn) return;
  const filepath = path.join(process.cwd(), "uploads", fn);
  fs.unlink(filepath, (err) => {
    if (err) console.warn("Failed to unlink file", filepath, err?.message || err);
  });
};

// Safely parses JSON and returns null on failure
const safeParseJSON = (v) => {
  if (!v) return null;
  if (typeof v === "object") return v;
  try { return JSON.parse(v); } catch { return null; }
};

// Normalizes a person file value to a simple filename
const normalizeLatestPersonFilename = (value) => {
  if (!value) return null;
  if (typeof value === "string") {
    const fn = extractFilenameFromUrl(value);
    return fn || value;
  }
  if (typeof value === "object") {
    const candidate = value.filename || value.path || value.url || value.file || value.image || value.preview || null;
    return candidate ? normalizeLatestPersonFilename(candidate) : null;
  }
  return null;
};

// Converts a person object into a {name, role, preview} format
const personToPreview = (p) => {
  if (!p) return { name: "", role: "", preview: null };
  const candidate = p.preview || p.file || p.image || p.url || null;
  return { name: p.name || "", role: p.role || "", preview: candidate ? getUploadUrl(candidate) : null };
};



/* ---------------------- shared transformers ---------------------- */
const buildLatestTrailerPeople = (arr = []) =>
  (arr || []).map((p) => ({
    name: (p && p.name) || "",
    role: (p && p.role) || "",
    file: normalizeLatestPersonFilename(p && (p.file || p.preview || p.url || p.image))
  }));

const enrichLatestTrailerForOutput = (lt = {}) => {
  const copy = { ...lt };
  copy.thumbnail = copy.thumbnail ? getUploadUrl(copy.thumbnail) : copy.thumbnail || null;
  const mapPerson = (p) => {
    const c = { ...(p || {}) };
    c.preview = c.file ? getUploadUrl(c.file) : (c.preview ? getUploadUrl(c.preview) : null);
    c.name = c.name || "";
    c.role = c.role || "";
    return c;
  };
  copy.directors = (copy.directors || []).map(mapPerson);
  copy.producers = (copy.producers || []).map(mapPerson);
  copy.singers = (copy.singers || []).map(mapPerson);
  return copy;
};

const normalizeItemForOutput = (it = {}) => {
  const obj = { ...it };
  obj.thumbnail = it.latestTrailer?.thumbnail ? getUploadUrl(it.latestTrailer.thumbnail) : (it.poster ? getUploadUrl(it.poster) : null);
  obj.trailerUrl = it.trailerUrl || (it.latestTrailer?.url || it.latestTrailer?.videoId) || null;

  if (it.type === "latestTrailers" && it.latestTrailer) {
    const lt = it.latestTrailer;
    obj.genres = obj.genres || lt.genres || [];
    obj.year = obj.year || lt.year || null;
    obj.rating = obj.rating || lt.rating || null;
    obj.duration = obj.duration || lt.duration || null;
    obj.description = obj.description || lt.description || lt.excerpt || "";
  }

  obj.cast = (it.cast || []).map(personToPreview);
  obj.directors = (it.directors || []).map(personToPreview);
  obj.producers = (it.producers || []).map(personToPreview);

  if (it.latestTrailer) obj.latestTrailer = enrichLatestTrailerForOutput(it.latestTrailer);

  // NEW: include auditorium in normalized output (keep null if not present)
  obj.auditorium = it.auditorium || null;

  return obj;
};


//CREATE A MOVIE--------------

export async function createMovie(req, res) {
  try {
    const body = req.body || {};
    //createMovie
    const posterUrl = req.files?.poster?.[0]?.filename ? getUploadUrl(req.files.poster[0].filename) : (body.poster || null);
    const trailerUrl = req.files?.trailerUrl?.[0]?.filename ? getUploadUrl(req.files.trailerUrl[0].filename) : (body.trailerUrl || null);
    const videoUrl = req.files?.videoUrl?.[0]?.filename ? getUploadUrl(req.files.videoUrl[0].filename) : (body.videoUrl || null);

    const categories = safeParseJSON(body.categories) || (body.categories ? String(body.categories).split(",").map(s => s.trim()).filter(Boolean) : []);
    const slots = safeParseJSON(body.slots) || [];
    const seatPrices = safeParseJSON(body.seatPrices) || { standard: Number(body.standard || 0), recliner: Number(body.recliner || 0) };

    const cast = safeParseJSON(body.cast) || [];
    const directors = safeParseJSON(body.directors) || [];
    const producers = safeParseJSON(body.producers) || [];

    const attachFiles = (filesArrName, targetArr, toFilename = (f) => getUploadUrl(f)) => {
      if (!req.files?.[filesArrName]) return;
      req.files[filesArrName].forEach((file, idx) => {
        if (targetArr[idx]) targetArr[idx].file = toFilename(file.filename);
        else targetArr[idx] = { name: "", file: toFilename(file.filename) };
      });
    };
    attachFiles("castFiles", cast);
    attachFiles("directorFiles", directors);
    attachFiles("producerFiles", producers);

    // latest trailer
    const latestTrailerBody = safeParseJSON(body.latestTrailer) || {};
    if (req.files?.ltThumbnail?.[0]?.filename) latestTrailerBody.thumbnail = req.files.ltThumbnail[0].filename;
    else if (body.ltThumbnail) {
      const fn = extractFilenameFromUrl(body.ltThumbnail);
      latestTrailerBody.thumbnail = fn ? fn : body.ltThumbnail;
    }
    if (body.ltVideoUrl) latestTrailerBody.videoId = body.ltVideoUrl;
    if (body.ltUrl) latestTrailerBody.url = body.ltUrl;
    if (body.ltTitle) latestTrailerBody.title = body.ltTitle;

    latestTrailerBody.directors = latestTrailerBody.directors || [];
    latestTrailerBody.producers = latestTrailerBody.producers || [];
    latestTrailerBody.singers = latestTrailerBody.singers || [];

    const attachLtFiles = (fieldName, arrName) => {
      if (!req.files?.[fieldName]) return;
      req.files[fieldName].forEach((file, idx) => {
        const filename = file.filename;
        if (latestTrailerBody[arrName][idx]) latestTrailerBody[arrName][idx].file = filename;
        else latestTrailerBody[arrName][idx] = { name: "", file: filename };
      });
    };
    attachLtFiles("ltDirectorFiles", "directors");
    attachLtFiles("ltProducerFiles", "producers");
    attachLtFiles("ltSingerFiles", "singers");

    latestTrailerBody.directors = buildLatestTrailerPeople(latestTrailerBody.directors);
    latestTrailerBody.producers = buildLatestTrailerPeople(latestTrailerBody.producers);
    latestTrailerBody.singers = buildLatestTrailerPeople(latestTrailerBody.singers);

    const auditoriumValue = (typeof body.auditorium === "string" && body.auditorium.trim()) ? String(body.auditorium).trim() : "Audi 1";

    const doc = new Movie({
      _id: new mongoose.Types.ObjectId(),
      type: body.type || "normal",
      movieName: body.movieName || body.title || "",
      categories,
      poster: posterUrl,
      trailerUrl,
      videoUrl,
      rating: Number(body.rating) || 0,
      duration: Number(body.duration) || 0,
      slots,
      seatPrices,
      cast,
      directors,
      producers,
      story: body.story || "",
      latestTrailer: latestTrailerBody,
      auditorium: auditoriumValue,
    });
    const saved = await doc.save();
    return res.status(201).json({
      success: true,
      message: "Movie Create successfully",
      data: saved
    })

  } catch (error) {
    console.error("Create movie error", error)
    return res.status(500).json({
      success: false,
      message: 'Server Error'
    })
  }
}

//GET MOVIES
export async function getMovies(req, res) {
  try {
    const { category, type, sort = 'createdAt', page = 1, limit = 1000, search, latestTrailer } = req.query;

    let filter = {};
    // getMovies
    if (typeof category === "string" && category.trim()) filter.categories = { $in: [category.trim()] };
    if (typeof type === "string" && type.trim()) filter.type = type.trim();
    if (typeof search === "string" && search.trim()) {
      const q = search.trim();
      filter.$or = [
        { movieName: { $regex: q, $options: "i" } },
        { "latestTrailer.title": { $regex: q, $options: "i" } },
        { story: { $regex: q, $options: "i" } },
      ];
    }

    if (latestTrailer && String(latestTrailer).toLowerCase() != 'false') {
      filter = Object.keys(filter).length === 0 ? {
        type: 'latestTrailer'
      } : {
        $and: [filter, {
          type: 'latestTrailer'
        }]
      }
    }

    const pg = Math.max(1, parseInt(page, 10) || 1);
    const lim = Math.min(200, parseInt(limit, 10) || 200);
    const skip = (pg - 1) * lim;

    const total = await Movie.countDocuments(filter);
    const items = await Movie.find(filter).sort(sort).skip(skip).limit(lim).lean();

    const normalized = (items || []).map(normalizeItemForOutput);
    return res.json({
      success: true,
      total,
      page: pg,
      limit: lim,
      items: normalized
    })

  } catch (error) {
    console.error('Getmovies Err', error);
    return res.status(500).json({
      success: false,
      message: 'Server Error'
    })
  }
}

//GET A MOVIE BY ID

export async function getMoviebyId(req, res) {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "ID is required."
      });
    }

    const item = await Movie.findById(id).lean();

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Movie not found."
      });
    }

    const object = normalizeItemForOutput(item);

    if (item.type === "latestTrailers" && item.latestTrailer) {
      const lt = item.latestTrailer;

      object.genres = object.genres || lt.genres || [];
      object.year = object.year || lt.year || null;
      object.rating = object.rating || lt.rating || null;
      object.duration = object.duration || lt.duration || null;
      object.description =
        object.description ||
        lt.description ||
        lt.excerpt ||
        "";
    }

    return res.json({
      success: true,
      item: object
    });

  } catch (error) {
    console.error("GetmoviesById Err", error);

    return res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
}

//DELET A MOVIE...........
export async function deletMovieById(req, res) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({
      success: false,
      message: "ID id required."
    })

    const mov = await Movie.findById(id).lean();
    if (!mov) return res.status(404).json({
      success: false,
      message: "Movie not found."
    });

    //unlinking 
    if (mov.poster) tryUnlinkUploadUrl(mov.poster);
    if (mov.latestTrailer && mov.latestTrailer.thumbnail) tryUnlinkUploadUrl(mov.latestTrailer.thumbnail);

    // unlink person files
    [(mov.cast || []), (mov.directors || []), (mov.producers || [])].forEach(arr =>
      arr.forEach(p => { if (p && p.file) tryUnlinkUploadUrl(p.file); })
    );

    if (mov.latestTrailer) {
      ([...(mov.latestTrailer.directors || []), ...(mov.latestTrailer.producers || []), ...(mov.latestTrailer.singers || [])])
        .forEach(p => { if (p && p.file) tryUnlinkUploadUrl(p.file); });
    }

    await Movie.findByIdAndDelete(id)
    res.json({ success: true, message: "Movie Deleted." });
  } catch (error) {
    console.error('Delete Movie Err', error);
    return res.status(500).json({
      success: false,
      message: 'Server Error'
    })
  }
}

export default { createMovie, getMovies, getMoviebyId, deletMovieById, }