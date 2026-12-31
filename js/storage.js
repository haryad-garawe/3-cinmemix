"use strict";

(function () {

  const PREFIX = "cinemix_v2_";

  function read(key, fallback) {
    try {
      const value = localStorage.getItem(PREFIX + key);

      return value === null
        ? fallback
        : JSON.parse(value);

    } catch (error) {
      console.error("CINEMIX storage read error:", error);
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(
        PREFIX + key,
        JSON.stringify(value)
      );

      return true;

    } catch (error) {
      console.error("CINEMIX storage write error:", error);
      return false;
    }
  }

  function getReviews() {
    const reviews = read("reviews", []);

    return Array.isArray(reviews) ? reviews : [];
  }

  function saveReview(review) {
    const reviews = getReviews();

    reviews.unshift(review);

    return write("reviews", reviews);
  }

  function getWatchlist() {
    const list = read("watchlist", []);

    return Array.isArray(list) ? list : [];
  }

  function toggleWatchlist(id) {
    const list = getWatchlist();

    const updated = list.includes(id)
      ? list.filter(item => item !== id)
      : [...list, id];

    if (!write("watchlist", updated)) {
      return list;
    }

    return updated;
  }

  function getProfile() {
    return read("profile", {
      name: "میوان"
    });
  }

  function saveProfile(name) {
    const profile = {
      name: String(name).trim()
    };

    return write("profile", profile);
  }

  function getRatings() {
    return read("ratings", {});
  }

  function saveMyRating(id, rating) {
    const ratings = getRatings();

    ratings[id] = Number(rating);

    return write("ratings", ratings);
  }

  window.CINEMIXStorage = {
    getReviews,
    saveReview,
    getWatchlist,
    toggleWatchlist,
    getProfile,
    saveProfile,
    getRatings,
    saveMyRating
  };

})();
