const API_KEY = "c2689dbd";

const searchBtn = document.getElementById("searchBtn");
const input = document.getElementById("searchInput");
const container = document.getElementById("moviesContainer");

//  LOAD FAVORITES FROM STORAGE
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

// SEARCH BUTTON CLICK
searchBtn.addEventListener("click", () => {
  const query = input.value.trim();

  if (!query) {
    container.innerHTML = "<p>Please enter a movie name</p>";
    return;
  }

  searchMovies(query);
});

// ENTER KEY SEARCH
input.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    const query = input.value.trim();
    if (!query) return;

    searchMovies(query);
  }
});

// SEARCH MOVIES
async function searchMovies(query) {
  container.innerHTML = "<p>Loading...</p>";

  try {
    const res = await fetch(`https://www.omdbapi.com/?s=${query}&apikey=${API_KEY}`);
    const data = await res.json();

    if (!data.Search) {
      container.innerHTML = "<p>No movies found</p>";
      return;
    }

    displayMovies(data.Search);

  } catch (error) {
    container.innerHTML = "<p>Error fetching movies</p>";
  }
}

// DISPLAY MOVIES
function displayMovies(movies) {
  container.innerHTML = "";

  movies.forEach(movie => {
    const movieDiv = document.createElement("div");
    movieDiv.classList.add("movie");

    movieDiv.innerHTML = `
      <img src="${movie.Poster}" alt="${movie.Title}" />
      <h3>${movie.Title}</h3>
      <p>${movie.Year}</p>
    `;

    movieDiv.addEventListener("click", () => {
      getMovieDetails(movie.imdbID);
    });

    container.appendChild(movieDiv);
  });
}

// GET MOVIE DETAILS
async function getMovieDetails(id) {
  container.innerHTML = "<p>Loading details...</p>";

  try {
    const res = await fetch(`https://www.omdbapi.com/?i=${id}&apikey=${API_KEY}`);
    const data = await res.json();

    showMovieDetails(data);

  } catch (error) {
    container.innerHTML = "<p>Error loading movie details</p>";
  }
}

// SHOW MOVIE DETAILS
function showMovieDetails(movie) {
  container.innerHTML = `
    <div class="movie-details">
      <h2>${movie.Title}</h2>
      <img src="${movie.Poster}" alt="${movie.Title}" />
      <p><strong>Year:</strong> ${movie.Year}</p>
      <p><strong>Genre:</strong> ${movie.Genre}</p>
      <p><strong>Actors:</strong> ${movie.Actors}</p>
      <p><strong>Plot:</strong> ${movie.Plot}</p>

      <button id="saveFavBtn"> Save to Favorites</button>
      <button id="backBtn">Back</button>
    </div>
  `;

  document.getElementById("saveFavBtn").addEventListener("click", () => {
    saveToFavorites(movie);
  });

  document.getElementById("backBtn").addEventListener("click", () => {
    searchMovies(input.value.trim());
  });
}

// SAVE TO FAVORITES
function saveToFavorites(movie) {
  const exists = favorites.some(fav => fav.imdbID === movie.imdbID);

  if (!exists) {
    favorites.push(movie);
    localStorage.setItem("favorites", JSON.stringify(favorites));
    alert("Added to favorites!");
  } else {
    alert("Already in favorites");
  }
}

//  VIEW FAVORITES
function showFavorites() {
  if (favorites.length === 0) {
    container.innerHTML = "<p>No favorites yet</p>";
    return;
  }

  container.innerHTML = "";

  favorites.forEach(movie => {
    const movieDiv = document.createElement("div");
    movieDiv.classList.add("movie");

    movieDiv.innerHTML = `
      <img src="${movie.Poster}" />
      <h3>${movie.Title}</h3>
      <p>${movie.Year}</p>
      <button class="removeBtn">Remove</button>
    `;

    movieDiv.addEventListener("click", (e) => {
      if (!e.target.classList.contains("removeBtn")) {
        getMovieDetails(movie.imdbID);
      }
    });

    movieDiv.querySelector(".removeBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      removeFavorite(movie.imdbID);
    });

    container.appendChild(movieDiv);
  });
}

//  REMOVE FAVORITE
function removeFavorite(id) {
  favorites = favorites.filter(movie => movie.imdbID !== id);
  localStorage.setItem("favorites", JSON.stringify(favorites));
  showFavorites();
}