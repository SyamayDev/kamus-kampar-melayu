document.addEventListener("DOMContentLoaded", function () {
  let dictionary = [];
  let currentData = []; // Data yang sedang ditampilkan (bisa semua data atau hasil filter)
  let listening = false;
  let page = 1;
  const itemsPerPage = 15; // Tampilkan 12 item (lebih baik untuk layout grid 3 kolom)
  let isLoading = false; // Flag untuk mencegah loading ganda

  // Ambil elemen dari DOM
  const searchInput = document.getElementById("searchInput");
  const resultsContainer = document.getElementById("results");
  const searchLabel = document.getElementById("search-label");
  const voiceSearchBtn = document.getElementById("voiceSearchBtn");
  const searchContainer = document.querySelector(".search-container"); // Target untuk sticky
  const mainNavbar = document.querySelector(".navbar"); // Navbar utama sebagai referensi

  // Fungsi untuk memfilter dan menampilkan hasil
  function handleSearch() {
    // Hentikan infinite scroll saat mencari
    window.removeEventListener("scroll", handleScroll);
    const query = searchInput.value.toLowerCase();

    if (query) {
      currentData = dictionary.filter(
        (item) =>
          item.indonesian.toLowerCase().includes(query) ||
          item.melayu_kampar.toLowerCase().includes(query) ||
          (item.english && item.english.toLowerCase().includes(query))
      );
      resultsContainer.innerHTML = ""; // Kosongkan dulu sebelum menampilkan hasil pencarian
      displayResults(currentData);
    } else {
      // Jika input kosong, reset ke tampilan awal dengan infinite scroll
      resetToInitialView();
    }
  }

  function displayResults(data, append = false) {
    if (!append) {
      resultsContainer.innerHTML = ""; // Kosongkan hasil jika tidak dalam mode append
    }

    if (data.length === 0) {
      resultsContainer.innerHTML = `<p class="text-center text-muted col-12 mt-4">Kata tidak ditemukan.</p>`;
      return;
    }

    data.forEach((item) => {
      const card = `
            <div class="col-12 col-md-6 col-lg-4">
                <div class="card">
                    <div class="card-body">
                        <h5 class="card-title">${item.indonesian}</h5>
                        <p class="card-text"><strong>Melayu:</strong> ${item.melayu_kampar}</p>
                        <p class="card-text"><strong>Inggris:</strong> ${item.english}</p>
                    </div>
                </div>
            </div>
        `;
      resultsContainer.insertAdjacentHTML("beforeend", card);
    });
  }

  // Event listener untuk input ketikan
  searchInput.addEventListener("input", () => {
    // Sembunyikan/tampilkan label placeholder
    if (searchInput.value.length === 0) {
      searchLabel.classList.remove("a11y-hidden");
    } else {
      searchLabel.classList.add("a11y-hidden");
    }
    // Lakukan pencarian
    handleSearch();
  });

  // --- Logika untuk Pencarian Suara ---
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

    navigator.mediaDevices.getUserMedia({ audio: true })
  .then(() => {
    console.log("Izin mikrofon diberikan");
  })
  .catch(err => {
    console.error("Izin mikrofon ditolak:", err);
  });


  
  if (SpeechRecognition) {
    // Tombol mic langsung muncul tanpa delay
    voiceSearchBtn.classList.add("show");
    const labelSpan = searchLabel.querySelector("span");
    if (labelSpan) {
      labelSpan.classList.add("show");
    }

    voiceSearchBtn.addEventListener("click", () => {
      if (!listening) {
        const recognition = new SpeechRecognition();
        recognition.lang = "id-ID"; // Atur bahasa ke Indonesia

        recognition.onstart = () => {
          voiceSearchBtn.classList.add("active");
          listening = true;
        };

        recognition.onspeechend = () => {
          recognition.stop();
          voiceSearchBtn.classList.remove("active");
          listening = false;
        };

        recognition.onerror = () => {
          voiceSearchBtn.classList.remove("active");
          listening = false;
        };

        recognition.onresult = (event) => {
          const transcript = event.results[0][0].transcript;
          searchInput.value = transcript;
          // Memicu event 'input' secara manual agar pencarian langsung berjalan
          searchInput.dispatchEvent(new Event("input", { bubbles: true }));
        };

        recognition.start();
      }
    });
  }

  // --- Logika untuk Sticky Search Header ---
  if (searchContainer) {
    const placeholder = document.createElement("div");
    placeholder.classList.add("search-placeholder");
    searchContainer.after(placeholder); // Sisipkan placeholder setelah search bar

    const triggerPoint = searchContainer.offsetTop;

    window.addEventListener("scroll", () => {
      if (window.scrollY > triggerPoint) {
        if (!searchContainer.classList.contains("is-sticky")) {
          placeholder.style.height = `${searchContainer.offsetHeight}px`;
          searchContainer.classList.add("is-sticky");
        }
      } else {
        if (searchContainer.classList.contains("is-sticky")) {
          searchContainer.classList.remove("is-sticky");
          placeholder.style.height = "0px";
        }
      }
    });
  }

  // --- Logika untuk Infinite Scroll ---
  function loadMoreItems() {
    isLoading = true;
    // Tampilkan loading spinner jika ada
    const start = (page - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const itemsToDisplay = currentData.slice(start, end);

    if (itemsToDisplay.length > 0) {
      displayResults(itemsToDisplay, true); // true untuk append
      page++;
    }
    isLoading = false;
  }

  function handleScroll() {
    // Cek jika pengguna sudah scroll mendekati bagian bawah
    if (
      window.innerHeight + window.scrollY >=
        document.documentElement.offsetHeight - 200 &&
      !isLoading
    ) {
      loadMoreItems();
    }
  }

  function resetToInitialView() {
    resultsContainer.innerHTML = "";
    page = 1;
    currentData = dictionary;
    loadMoreItems();
    // Pasang lagi event listener untuk scroll
    window.addEventListener("scroll", handleScroll);
  }

  // Muat data kamus dari JSON saat halaman pertama kali dibuka
  fetch("data.json")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Gagal memuat data.json");
      }
      return response.json();
    })
    .then((data) => {
      dictionary = data;
      resetToInitialView(); // Ganti displayResults dengan ini
    })
    .catch((error) => {
      console.error("Error:", error);
      resultsContainer.innerHTML = `<p class="text-center text-danger col-12 mt-4">Tidak dapat memuat data kamus.</p>`;
    });
});
