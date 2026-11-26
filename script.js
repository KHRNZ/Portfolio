(() => {
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");

  menuButton?.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    nav?.classList.toggle("open", !isOpen);
  });

  nav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      menuButton?.setAttribute("aria-expanded", "false");
    });
  });

  // Image slots activate automatically when the matching file is added to /assets.
  document.querySelectorAll(".image-slot img").forEach((img) => {
    const slot = img.closest(".image-slot");
    const activate = () => slot?.classList.add("has-image");
    const deactivate = () => slot?.classList.remove("has-image");
    if (img.complete && img.naturalWidth > 0) activate();
    img.addEventListener("load", activate);
    img.addEventListener("error", deactivate);
  });

  // Reveal-on-scroll animation. Respects reduced-motion preferences.
  const revealElements = document.querySelectorAll(".reveal");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reducedMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealElements.forEach((element) => observer.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add("is-visible"));
  }

  // Highlight the section currently in view.
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav a[href^='#']");
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
          });
        }
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach((section) => sectionObserver.observe(section));
  }

  const year = document.querySelector("#year");
  if (year) year.textContent = new Date().getFullYear();
})();



// ======================================
// VIDEO LAZY LOADING & AUTO PLAY
// ======================================

const galleryVideos = document.querySelectorAll(
  ".mini-gallery .video-slot video"
);

const videoObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const video = entry.target;

      if (entry.isIntersecting) {
        // Muat video hanya ketika mendekati layar
        if (!video.src && video.dataset.src) {
          video.src = video.dataset.src;
          video.load();
        }

        // Putar video jika sudah siap
        video.play().catch(() => {});
      } else {
        // Hentikan sementara ketika jauh dari layar
        video.pause();
      }
    });
  },
  {
    rootMargin: "150px 0px",
    threshold: 0.1
  }
);

galleryVideos.forEach((video) => {
  videoObserver.observe(video);
});


// ======================================
// VIDEO ZOOM / LIGHTBOX
// ======================================

const videoLightbox = document.getElementById("videoLightbox");
const lightboxVideo = document.getElementById("lightboxVideo");

galleryVideos.forEach((video) => {
  video.addEventListener("click", () => {

    const videoSource = video.dataset.src || video.src;

    lightboxVideo.src = videoSource;
    videoLightbox.classList.add("active");

    lightboxVideo.play().catch(() => {});

  });
});


// ======================================
// CLOSE VIDEO LIGHTBOX
// ======================================

function closeVideoLightbox() {
  videoLightbox.classList.remove("active");

  lightboxVideo.pause();
  lightboxVideo.removeAttribute("src");
  lightboxVideo.load();
}

videoLightbox.addEventListener("click", (event) => {
  if (event.target === videoLightbox) {
    closeVideoLightbox();
  }
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    videoLightbox.classList.contains("active")
  ) {
    closeVideoLightbox();
  }
});


// ======================================
// IMAGE ZOOM / LIGHTBOX
// ======================================

document.addEventListener("DOMContentLoaded", () => {
  const imageLightbox = document.getElementById("imageLightbox");
  const lightboxImage = document.getElementById("lightboxImage");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const closeImageButton = document.getElementById("closeImageLightbox");

  // Pastikan seluruh elemen modal tersedia
  if (
    !imageLightbox ||
    !lightboxImage ||
    !lightboxCaption ||
    !closeImageButton
  ) {
    console.error(
      "Image Lightbox gagal: periksa HTML dengan ID imageLightbox, lightboxImage, lightboxCaption, dan closeImageLightbox."
    );
    return;
  }

  // Buka gambar ketika image-slot diklik
  document.addEventListener("click", (event) => {
    const imageSlot = event.target.closest(".image-slot");

    if (!imageSlot) return;

    // Jangan mengganggu video lightbox
    if (imageSlot.classList.contains("video-slot")) return;

    const image = imageSlot.querySelector("img");

    if (!image) return;

    const imageSource =
      imageSlot.dataset.image ||
      image.currentSrc ||
      image.src;

    const imageLabel =
      imageSlot.dataset.label ||
      image.alt ||
      "";

    if (!imageSource) return;

    lightboxImage.src = imageSource;
    lightboxImage.alt = imageLabel;
    lightboxCaption.textContent = imageLabel;

    imageLightbox.classList.add("active");
    document.body.style.overflow = "hidden";
  });

  // Fungsi menutup modal
  function closeImageLightbox() {
    imageLightbox.classList.remove("active");

    lightboxImage.removeAttribute("src");
    lightboxImage.alt = "";
    lightboxCaption.textContent = "";

    document.body.style.overflow = "";
  }

  // Tombol close
  closeImageButton.addEventListener("click", closeImageLightbox);

  // Klik area latar belakang
  imageLightbox.addEventListener("click", (event) => {
    if (event.target === imageLightbox) {
      closeImageLightbox();
    }
  });

  // Tombol Escape
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      imageLightbox.classList.contains("active")
    ) {
      closeImageLightbox();
    }
  });

});
