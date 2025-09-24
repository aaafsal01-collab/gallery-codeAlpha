// ----------------------
// PHOTO DATA (10 samples)
// ----------------------
let images = [
  { id: 1, src: "https://picsum.photos/id/1015/600/400", favorite: false, deleted: false, hidden: false },
  { id: 2, src: "https://picsum.photos/id/1016/600/400", favorite: false, deleted: false, hidden: false },
  { id: 3, src: "https://picsum.photos/id/1025/600/400", favorite: false, deleted: false, hidden: false },
  { id: 4, src: "https://picsum.photos/id/1035/600/400", favorite: false, deleted: false, hidden: false },
  { id: 5, src: "https://picsum.photos/id/1043/600/400", favorite: false, deleted: false, hidden: false },
  { id: 6, src: "https://picsum.photos/id/1050/600/400", favorite: false, deleted: false, hidden: false },
  { id: 7, src: "https://picsum.photos/id/1062/600/400", favorite: false, deleted: false, hidden: false },
  { id: 8, src: "https://picsum.photos/id/1070/600/400", favorite: false, deleted: false, hidden: false },
  { id: 9, src: "https://picsum.photos/id/1080/600/400", favorite: false, deleted: false, hidden: false },
  { id: 10, src: "https://picsum.photos/id/1084/600/400", favorite: false, deleted: false, hidden: false }
];

const gallery = document.getElementById("gallery");
const trash = document.getElementById("trash");
const favorites = document.getElementById("favorites");
const hiddenSec = document.getElementById("hidden");
const searchBar = document.getElementById("searchBar");

let currentSection = "all"; 
let currentIndex = 0;

// ----------------------
// RENDER
// ----------------------
function renderGallery() {
  gallery.innerHTML = "";
  trash.innerHTML = "";
  favorites.innerHTML = "";
  hiddenSec.innerHTML = "";

  images.forEach((img, i) => {
    const el = document.createElement("div");
    el.classList.add("photo-item");

    const imageEl = document.createElement("img");
    imageEl.src = img.src;
    imageEl.onclick = () => openLightbox(i);
    el.appendChild(imageEl);

    // Recover button for trash
    if (img.deleted) {
      const recBtn = document.createElement("button");
      recBtn.textContent = "Recover";
      recBtn.onclick = () => recoverImage(img.id);
      el.appendChild(recBtn);
      trash.appendChild(el);
    } else if (img.hidden) {
      hiddenSec.appendChild(el);
    } else {
      if (img.favorite) favorites.appendChild(el);
      if (currentSection === "all") gallery.appendChild(el);
      if (currentSection === "favorites" && img.favorite) gallery.appendChild(el);
      if (currentSection === "hidden" && img.hidden) hiddenSec.appendChild(el);
    }
  });
}

function showSection(section) {
  currentSection = section;
  document.querySelectorAll("main section").forEach(s => s.classList.add("hidden"));
  document.getElementById(section).classList.remove("hidden");
  renderGallery();
}

// ----------------------
// LIGHTBOX
// ----------------------
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
let rotation = 0;

function openLightbox(index) {
  currentIndex = index;
  lightbox.style.display = "flex";
  loadLightbox();
}

function loadLightbox() {
  if (images[currentIndex]) {
    lightboxImg.src = images[currentIndex].src;
    lightboxImg.style.filter = "none";
    lightboxImg.style.transform = "rotate(0deg)";
    rotation = 0;
  }
}

function closeLightbox() { lightbox.style.display = "none"; }

function changeSlide(dir) {
  do {
    currentIndex = (currentIndex + dir + images.length) % images.length;
  } while (images[currentIndex].deleted);
  loadLightbox();
}

// ----------------------
// ACTIONS
// ----------------------
function toggleFavorite() {
  images[currentIndex].favorite = !images[currentIndex].favorite;
  renderGallery();
}

function toggleHidden() {
  images[currentIndex].hidden = !images[currentIndex].hidden;
  closeLightbox();
  renderGallery();
}

function applyFilter(type) {
  if (type === "grayscale") lightboxImg.style.filter = "grayscale(100%)";
  if (type === "sepia") lightboxImg.style.filter = "sepia(100%)";
  if (type === "brightness") lightboxImg.style.filter = "brightness(1.3)";
}

function rotateImage() {
  rotation += 90;
  lightboxImg.style.transform = `rotate(${rotation}deg)`;
}

function deleteImage() {
  images[currentIndex].deleted = true;
  closeLightbox();
  renderGallery();
}

function recoverImage(id) {
  const img = images.find(x => x.id === id);
  if (img) {
    img.deleted = false;
    renderGallery();
  }
}

// ----------------------
// SEARCH
// ----------------------
searchBar.addEventListener("input", () => {
  let term = searchBar.value.toLowerCase();
  gallery.innerHTML = "";
  images.forEach((img, i) => {
    if (!img.deleted && !img.hidden && img.src.toLowerCase().includes(term)) {
      const el = document.createElement("img");
      el.src = img.src;
      el.onclick = () => openLightbox(i);
      gallery.appendChild(el);
    }
  });
});

// ----------------------
// DARK MODE
// ----------------------
document.getElementById("darkModeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

// ----------------------
// SLIDESHOW
// ----------------------
let slideshowInterval;
function startSlideshow() {
  openLightbox(0);
  clearInterval(slideshowInterval);
  slideshowInterval = setInterval(() => changeSlide(1), 2000);
}

// ----------------------
// UPLOAD
// ----------------------
const fileInput = document.getElementById("fileInput");
const uploadArea = document.getElementById("uploadArea");

uploadArea.addEventListener("click", () => fileInput.click());
uploadArea.addEventListener("dragover", e => { e.preventDefault(); uploadArea.style.background = "#222"; });
uploadArea.addEventListener("dragleave", () => uploadArea.style.background = "transparent");
uploadArea.addEventListener("drop", e => {
  e.preventDefault();
  uploadArea.style.background = "transparent";
  handleFiles(e.dataTransfer.files);
});
fileInput.addEventListener("change", () => handleFiles(fileInput.files));

function handleFiles(files) {
  for (let file of files) {
    const reader = new FileReader();
    reader.onload = e => {
      images.push({ id: Date.now(), src: e.target.result, favorite: false, deleted: false, hidden: false });
      renderGallery();
    };
    reader.readAsDataURL(file);
  }
}

// ----------------------
// INIT
// ----------------------
renderGallery();
