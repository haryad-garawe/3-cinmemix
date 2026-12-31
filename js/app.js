"use strict";

document.addEventListener("DOMContentLoaded", function () {

  const catalogue = window.CINEMIXCatalogue || [];
  const storage = window.CINEMIXStorage;
  const sources = window.CINEMIXSources;

  const $ = id => document.getElementById(id);

  const grid = $("catalogueGrid");
  const searchInput = $("searchInput");
  const typeFilter = $("typeFilter");
  const subtitleFilter = $("subtitleFilter");
  const resultCount = $("resultCount");
  const emptyMessage = $("emptyMessage");

  const detailsDialog = $("detailsDialog");
  const detailsContent = $("detailsContent");

  const profileDialog = $("profileDialog");
  const profileButton = $("profileButton");
  const profileName = $("profileName");

  const reviewFeed = $("reviewFeed");
  const watchlistGrid = $("watchlistGrid");

  if (!storage || !grid || !searchInput || !Array.isArray(catalogue)) {
    console.error("CINEMIX: Required files or elements are missing.");
    grid.innerHTML =
      '<p class="empty-message">هەڵەیەک ڕوویدا. فایلەکانی پڕۆژەکە بپشکنە.</p>';
    return;
  }

  /* SAFE TEXT */

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  function getMovie(id) {
    return catalogue.find(movie => movie.id === id);
  }

  /* RATINGS */

  function getAverageRating(id) {

    const reviews = storage.getReviews()
      .filter(review => review.movieId === id);

    if (!reviews.length) {
      return "—";
    }

    const total = reviews.reduce(
      (sum, review) => sum + Number(review.rating),
      0
    );

    return (total / reviews.length).toFixed(1);
  }

  /* MOVIE CARD */

  function createCard(movie) {

    const saved = storage.getWatchlist().includes(movie.id);

    const subtitleText =
      movie.kurdish === true
        ? "ژێرنووسی کوردی: هەیە"
        : movie.kurdish === false
          ? "ژێرنووسی کوردی: نییە"
          : "ژێرنووسی کوردی: نەسەلمێنراوە";

    return `
      <article class="movie-card">

        <div
          class="movie-poster"
          style="--poster-bg:${movie.palette}"
        >

          <span class="poster-year">
            ${escapeHTML(movie.year)}
          </span>

          <span class="poster-type">
            ${movie.type === "movie" ? "فیلم" : "زنجیرە"}
          </span>

          <span class="poster-title">
            ${escapeHTML(movie.tag)}
          </span>

          <button
            class="save-btn ${saved ? "saved" : ""}"
            data-save="${escapeHTML(movie.id)}"
            aria-label="زیادکردن بۆ لیستی بینین"
            type="button"
          >
            ${saved ? "✓" : "+"}
          </button>

        </div>

        <div class="movie-info">

          <div class="movie-title-row">
            <span class="movie-title">
              ${escapeHTML(movie.title)}
            </span>

            <span class="rating-mini">
              ★ ${getAverageRating(movie.id)}
            </span>
          </div>

          <div class="movie-meta">
            ${escapeHTML(movie.genres.join(" • "))}
          </div>

          <div class="review-count">
            ${subtitleText}
          </div>

          <button
            class="details-button"
            data-details="${escapeHTML(movie.id)}"
            type="button"
          >
            وردەکاری
          </button>

        </div>

      </article>
    `;
  }

  /* CATALOGUE */

  function renderCatalogue() {

    const query = searchInput.value
      .trim()
      .toLowerCase();

    const type = typeFilter.value;
    const subtitle = subtitleFilter.value;

    const filtered = catalogue.filter(movie => {

      const searchable = [
        movie.title,
        movie.year,
        ...movie.genres
      ].join(" ").toLowerCase();

      const matchesSearch =
        searchable.includes(query);

      const matchesType =
        type === "all" || movie.type === type;

      const matchesSubtitle =
        subtitle === "all" ||
        (subtitle === "yes" && movie.kurdish === true) ||
        (subtitle === "no" && movie.kurdish === false);

      return (
        matchesSearch &&
        matchesType &&
        matchesSubtitle
      );

    });

    grid.innerHTML = filtered.map(createCard).join("");

    resultCount.textContent =
      filtered.length + " ئەنجام";

    emptyMessage.hidden = filtered.length > 0;
  }

  /* WATCHLIST */

  function renderWatchlist() {

    const ids = storage.getWatchlist();

    const movies = catalogue.filter(movie =>
      ids.includes(movie.id)
    );

    if (!movies.length) {
      watchlistGrid.innerHTML =
        '<p class="empty-message">لیستەکەت بەتاڵە.</p>';
      return;
    }

    watchlistGrid.innerHTML =
      movies.map(createCard).join("");
  }

  /* REVIEWS */

  function renderReviews() {

    const reviews = storage.getReviews();

    if (!reviews.length) {
      reviewFeed.innerHTML =
        '<p class="empty-message">هێشتا هەڵسەنگاندنێک نییە.</p>';
      return;
    }

    reviewFeed.innerHTML = reviews.map(review => {

      const movie = getMovie(review.movieId);

      const rating = Math.max(
        1,
        Math.min(5, Number(review.rating) || 1)
      );

      return `
        <article class="review-card">

          <div class="review-head">

            <span class="review-user">
              ${escapeHTML(review.username)}
            </span>

            <span class="review-stars">
              ${"★".repeat(rating)}${"☆".repeat(5 - rating)}
            </span>

          </div>

          <h4>
            ${escapeHTML(movie ? movie.title : "فیلمی نەناسراو")}
          </h4>

          <p>${escapeHTML(review.text)}</p>

        </article>
      `;

    }).join("");
  }

  /* MOVIE DETAILS */

  function openDetails(id) {

    const movie = getMovie(id);

    if (!movie) return;

    const movieSources = sources
      ? sources.getMovieSources(movie.title)
      : [];

    detailsContent.innerHTML = `

      <span class="eyebrow">
        CINEMIX / ${escapeHTML(movie.year)}
      </span>

      <h2>${escapeHTML(movie.title)}</h2>

      <p>${escapeHTML(movie.description)}</p>

      <p>
        ${escapeHTML(movie.genres.join(" • "))}
      </p>

      <div class="source-links">

        <h3>سەرچاوە کوردییەکان</h3>

        ${movieSources.map(source => `

          <a
            href="${escapeHTML(source.searchUrl)}"
            target="_blank"
            rel="noopener noreferrer"
          >
            گەڕان لە ${escapeHTML(source.name)}
          </a>

        `).join("")}

      </div>

      <hr>

      <h3>هەڵسەنگاندنی خۆت</h3>

      <label for="reviewRating">
        نمرە بدە
      </label>

      <select id="reviewRating">

        <option value="5">★★★★★ — 5</option>
        <option value="4">★★★★☆ — 4</option>
        <option value="3">★★★☆☆ — 3</option>
        <option value="2">★★☆☆☆ — 2</option>
        <option value="1">★☆☆☆☆ — 1</option>

      </select>

      <textarea
        id="reviewText"
        maxlength="1000"
        placeholder="بۆچوونەکەت بنووسە..."
      ></textarea>

      <button
        id="submitReview"
        class="primary-button"
        type="button"
      >
        بڵاوکردنەوە
      </button>

    `;

    detailsDialog.showModal();

    $("submitReview").addEventListener("click", function () {

      const rating = Number($("reviewRating").value);
      const text = $("reviewText").value.trim();

      if (!text) {
        alert("تکایە بۆچوونەکەت بنووسە.");
        return;
      }

      const profile = storage.getProfile();

      const review = {
        id: Date.now().toString(),
        movieId: movie.id,
        username: profile.name || "میوان",
        rating: rating,
        text: text,
        createdAt: new Date().toISOString()
      };

      if (!storage.saveReview(review)) {
        alert("پاشەکەوتکردن سەرکەوتوو نەبوو.");
        return;
      }

      storage.saveMyRating(movie.id, rating);

      detailsDialog.close();

      renderCatalogue();
      renderReviews();
      renderWatchlist();

    });

  }

  /* CARD BUTTONS */

  function handleCardClick(event) {

    const saveButton = event.target.closest("[data-save]");
    const detailsButton = event.target.closest("[data-details]");

    if (saveButton) {

      storage.toggleWatchlist(saveButton.dataset.save);

      renderCatalogue();
      renderWatchlist();

      return;
    }

    if (detailsButton) {
      openDetails(detailsButton.dataset.details);
    }

  }

  grid.addEventListener("click", handleCardClick);
  watchlistGrid.addEventListener("click", handleCardClick);

  /* SEARCH AND FILTERS */

  searchInput.addEventListener("input", renderCatalogue);
  typeFilter.addEventListener("change", renderCatalogue);
  subtitleFilter.addEventListener("change", renderCatalogue);

  /* DETAILS DIALOG */

  $("closeDetails").addEventListener("click", function () {
    detailsDialog.close();
  });

  /* PROFILE */

  profileButton.addEventListener("click", function () {

    profileName.value = storage.getProfile().name || "";

    profileDialog.showModal();

  });

  $("closeProfile").addEventListener("click", function () {
    profileDialog.close();
  });

  $("saveProfile").addEventListener("click", function () {

    const name = profileName.value.trim();

    if (!name) {
      alert("تکایە ناوەکەت بنووسە.");
      return;
    }

    if (!storage.saveProfile(name)) {
      alert("پاشەکەوتکردنی ناو سەرکەوتوو نەبوو.");
      return;
    }

    profileButton.textContent = name;

    profileDialog.close();

    renderReviews();

  });

  /* INITIAL LOAD */

  const profile = storage.getProfile();

  profileButton.textContent =
    profile.name || "هەژمار";

  renderCatalogue();
  renderReviews();
  renderWatchlist();

  console.log("CINEMIX initialized successfully.");

});
