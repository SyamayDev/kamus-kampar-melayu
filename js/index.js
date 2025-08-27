document.addEventListener("DOMContentLoaded", function () {
  // Temukan semua tautan yang harus memiliki transisi
  const transitionLinks = document.querySelectorAll("a.cta");

  transitionLinks.forEach((link) => {
    link.addEventListener("click", function (e) {
      // Mencegah navigasi default
      e.preventDefault();

      const destination = this.href;

      // Tambahkan kelas fade-out ke body
      document.body.classList.add("fade-out");

      // Tunggu animasi selesai, lalu pindah halaman
      setTimeout(() => {
        window.location.href = destination;
      }, 500); // Durasi harus sama dengan durasi animasi CSS (0.5s)
    });
  });
});
