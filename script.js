/* ---------- Movie data ---------- */
const IMG = "https://image.tmdb.org/t/p/";
const TRAILER = "https://www.w3schools.com/html/mov_bbb.mp4"; // placeholder video

// Short helper so each movie fits on a few lines
const movie = (id, title, type, genre, rating, year, poster, backdrop, rows, description) => ({
  id, title, type, genre, rating, year, rows, description,
  poster: `${IMG}w500/${poster}.jpg`,
  background: `${IMG}original/${backdrop || poster}.jpg`,
});

// rows: t = Trending, p = Popular, r = Top Rated
const movies = [
  movie(1, "Interstellar", "movie", "Sci-Fi", 8.7, 2014, "gEU2QniE6E77NI6lCU6MxlNBvIx", "rAiYTfKGqDCRIIqo664sY9XZIvQ", "tr", "As Earth fails, a team of explorers travels through a wormhole to find humanity a new home."),
  movie(2, "Inception", "movie", "Sci-Fi", 8.8, 2010, "9gk7adHYeDvHkCSEqAvQNLV5Uge", "s3TBrRGB1iav7gFOCNx3H31MoES", "pr", "A thief who steals secrets through dreams is asked to plant an idea instead."),
  movie(3, "The Dark Knight", "movie", "Action", 9.0, 2008, "qJ2tW6WMUDux911r6m7haRef0WH", "nMKdUUepR0i5zn0y1T4CsSB5chy", "pr", "Batman faces the Joker, a criminal who wants to plunge Gotham into chaos."),
  movie(4, "Stranger Things", "tv", "Sci-Fi", 8.7, 2016, "49WJfeN0moxb9IPfGn8AIqMGskD", "56v2KjBlU4XaOv9rVYEQypROD7P", "tp", "When a boy vanishes, his friends uncover secret experiments and a strange girl."),
  movie(5, "Wednesday", "tv", "Comedy", 8.1, 2022, "9PFonBhy4cQy7Jz20NpMygczOkv", "", "tp", "Wednesday Addams investigates a string of murders at Nevermore Academy."),
  movie(6, "Extraction", "movie", "Action", 6.8, 2020, "wlfDxbGEsW58vGhFljKkcR5IxDj", "", "tp", "A mercenary takes on a deadly mission to rescue a kidnapped boy in Dhaka."),
  movie(7, "The Adam Project", "movie", "Sci-Fi", 6.7, 2022, "wFjboE0aFZNbVOF05fzrka9Fqyx", "", "t", "A time-travelling pilot teams up with his 12-year-old self to save the future."),
  movie(8, "Jumanji: Welcome to the Jungle", "movie", "Comedy", 6.9, 2017, "bXrZ5iHBEjH7WMidbUDQ0U2xbmr", "", "p", "Four teenagers are pulled into a video game and become its grown-up avatars."),
  movie(9, "The Matrix", "movie", "Sci-Fi", 8.7, 1999, "f89U3ADr1oiB1s9GkdPOEpXUk5H", "", "r", "A hacker learns that his world is a simulation and joins the fight against it."),
  movie(10, "Mad Max: Fury Road", "movie", "Action", 8.1, 2015, "8tZYtuWezp8JbcsvHYO0O46tFbo", "", "r", "In a desert wasteland, Max and Furiosa flee a tyrant in a relentless chase."),
  movie(11, "John Wick", "movie", "Action", 7.4, 2014, "fZPSd91yGE9fCcCe6OoQr6E3Bev", "", "p", "A retired hitman returns to the underworld to seek revenge."),
  movie(12, "Free Guy", "movie", "Comedy", 7.1, 2021, "xmbU4JTUm8rsdtn7Y3Fcm30GpeT", "", "t", "A bank teller discovers he is a background character in a video game."),
];

/* ---------- State ---------- */
const $ = (id) => document.getElementById(id);
let view = "home";      // home | tv | movie | list
let genre = "All";
let current = movies[0]; // movie shown in the modal
let heroIndex = 0;
let myList = [];
try { myList = JSON.parse(localStorage.getItem("myList")) || []; } catch {}

/** If a poster fails to load, draw a title card so the layout never breaks. */
function fallback(img, title) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450"><rect width="300" height="450" fill="#3a0d10"/><text x="150" y="220" fill="white" font-family="Arial" font-size="${title.length > 18 ? 16 : 26}" text-anchor="middle">${title}</text></svg>`;
  img.onerror = null;
  img.src = "data:image/svg+xml," + encodeURIComponent(svg);
}

/** Builds one movie card with its buttons. */
function createCard(m) {
  const card = document.createElement("article");
  const saved = myList.includes(m.id);
  card.className = "card";
  card.innerHTML = `
    <img src="${m.poster}" alt="${m.title} poster" loading="lazy">
    <div class="details">
      <h3>${m.title}</h3>
      <p>⭐ ${m.rating} | ${m.year}</p>
      <div class="extra">
        <p>${m.genre}</p>
        <button data-act="play" aria-label="Play">▶</button>
        <button data-act="list" aria-label="${saved ? "Remove from" : "Add to"} My List">${saved ? "✓" : "+"}</button>
        <button data-act="info" aria-label="More info">ⓘ</button>
      </div>
    </div>`;
  const img = card.querySelector("img");
  img.onerror = () => fallback(img, m.title);
  card.onclick = (e) => {
    const act = e.target.dataset.act;
    if (act === "list") toggleList(m.id);
    else if (act || e.target === img) openModal(m, act === "play");
  };
  return card;
}

/** Builds a horizontal row with left and right scroll arrows. */
function createRow(title, items) {
  const row = document.createElement("section");
  row.className = "row";
  row.innerHTML = `<h2>${title}</h2>
    <button class="arrow left" aria-label="Scroll left">‹</button>
    <div class="track"></div>
    <button class="arrow right" aria-label="Scroll right">›</button>`;
  const track = row.querySelector(".track");
  track.append(...items.map(createCard));
  const scroll = (dir) => track.scrollBy({ left: dir * track.clientWidth * 0.8 });
  row.querySelector(".left").onclick = () => scroll(-1);
  row.querySelector(".right").onclick = () => scroll(1);
  return row;
}

/** Redraws the page for the current tab, genre filter and search text. */
function render() {
  const query = $("search").value.trim().toLowerCase();
  let list = movies.filter((m) =>
    (genre === "All" || m.genre === genre) &&
    (view !== "tv" || m.type === "tv") &&
    (view !== "movie" || m.type === "movie") &&
    (view !== "list" || myList.includes(m.id)) &&
    `${m.title} ${m.genre}`.toLowerCase().includes(query));

  const gridMode = query !== "" || view === "list";
  document.body.classList.toggle("browsing", gridMode);
  $("rows").innerHTML = "";

  if (gridMode || list.length === 0) {
    const grid = document.createElement("div");
    grid.className = "grid";
    grid.append(...list.map(createCard));
    if (!list.length) grid.textContent = view === "list" && !query && genre === "All"
      ? "Your list is empty. Press + on any title to save it here."
      : "No matching titles. Try another search or category.";
    const heading = document.createElement("h2");
    heading.className = "page-title";
    heading.textContent = query ? `Results for “${query}”` : view === "list" ? "My List" : "Browse";
    $("rows").append(heading, grid);
    return;
  }

  const inRow = (key) => list.filter((m) => m.rows.includes(key));
  const sections = [
    ["Trending Now", inRow("t")],
    ["Popular on CineFlix", inRow("p")],
    ["Action Movies", list.filter((m) => m.genre === "Action" && m.type === "movie")],
    ["Comedy Movies", list.filter((m) => m.genre === "Comedy" && m.type === "movie")],
    ["Sci-Fi Movies", list.filter((m) => m.genre === "Sci-Fi" && m.type === "movie")],
    ["Top Rated", list.filter((m) => m.rating >= 8).sort((a, b) => b.rating - a.rating)],
  ];
  sections.forEach(([title, items]) => {
    if (items.length) $("rows").append(createRow(title, items));
  });
}

/** Adds or removes a movie from My List and saves it in localStorage. */
function toggleList(id) {
  const saved = myList.includes(id);
  myList = saved ? myList.filter((x) => x !== id) : [...myList, id];
  try { localStorage.setItem("myList", JSON.stringify(myList)); } catch {}
  toast(saved ? "Removed from My List" : "Added to My List");
  render();
  updateListButton();
}

function updateListButton() {
  $("mList").textContent = myList.includes(current.id) ? "✓ Remove from My List" : "+ Add to My List";
}

/** Opens the details popup. When play is true, the trailer starts. */
function openModal(m, play) {
  current = m;
  $("mTitle").textContent = m.title;
  $("mMeta").textContent = `⭐ ${m.rating} | ${m.year} | ${m.genre}`;
  $("mDesc").textContent = m.description;
  updateListButton();
  if (play) playTrailer();
  else {
    $("media").innerHTML = `<img src="${m.background}" alt="">`;
    const img = $("media").firstChild;
    img.onerror = () => fallback(img, m.title);
  }
  if (!$("modal").open) $("modal").showModal();
}

function playTrailer() {
  $("media").innerHTML = `<video src="${TRAILER}" controls autoplay playsinline></video>`;
}

/** Shows a featured title in the large banner. */
function showHero() {
  const m = movies[heroIndex];
  $("hero").style.backgroundImage =
    `linear-gradient(to top, #141414, transparent 55%), linear-gradient(to right, #000d, transparent 75%), url("${m.background}"), linear-gradient(135deg, #3a0d10, #141414)`;
  $("heroTitle").textContent = m.title;
  $("heroMeta").textContent = `${m.genre} | ${m.year} | ⭐ ${m.rating}`;
  $("heroDesc").textContent = m.description;
}

function toast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => $("toast").classList.remove("show"), 1800);
}

/* ---------- Events ---------- */
document.querySelectorAll("[data-view]").forEach((el) => {
  el.onclick = (e) => {
    e.preventDefault();
    view = el.dataset.view;
    genre = "All";
    $("search").value = "";
    document.querySelectorAll("nav button").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
    drawFilters();
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
});

function drawFilters() {
  $("filters").innerHTML = "";
  ["All", "Action", "Comedy", "Sci-Fi"].forEach((g) => {
    const b = document.createElement("button");
    b.textContent = g;
    b.className = g === genre ? "active" : "";
    b.onclick = () => { genre = g; drawFilters(); render(); };
    $("filters").append(b);
  });
}

$("search").oninput = () => { render(); window.scrollTo(0, 0); };
$("avatar").onclick = () => toast(`Demo profile: ${myList.length} title(s) in My List`);
$("heroPlay").onclick = () => openModal(movies[heroIndex], true);
$("heroInfo").onclick = () => openModal(movies[heroIndex], false);
$("mPlay").onclick = playTrailer;
$("mList").onclick = () => toggleList(current.id);
$("close").onclick = () => $("modal").close();
$("modal").onclick = (e) => { if (e.target === $("modal")) $("modal").close(); }; // click outside
$("modal").onclose = () => ($("media").innerHTML = ""); // stops the video
window.onscroll = () => $("navbar").classList.toggle("scrolled", window.scrollY > 40);

// Rotate the banner every 8 seconds (first four titles)
setInterval(() => {
  if ($("modal").open) return;
  heroIndex = (heroIndex + 1) % 4;
  showHero();
}, 8000);

showHero();
drawFilters();
render();
