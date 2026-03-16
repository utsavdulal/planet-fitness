/* ==========================================
   Planet Fitness Itahari — Frontend JS
   ========================================== */

const API = "";  // same origin

document.addEventListener("DOMContentLoaded", () => {

  /* ---------- Mobile Navigation ---------- */
  const navToggle = document.getElementById("navToggle");
  const navMenu   = document.getElementById("navMenu");

  navToggle.addEventListener("click", () => {
    navToggle.classList.toggle("active");
    navMenu.classList.toggle("open");
  });

  document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", () => {
      navToggle.classList.remove("active");
      navMenu.classList.remove("open");
    });
  });

  /* ---------- Navbar Scroll ---------- */
  const navbar = document.getElementById("navbar");
  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 60);
  });

  /* ---------- Active Nav Link ---------- */
  const sections = document.querySelectorAll("section[id]");
  const navLinks  = document.querySelectorAll(".nav-link");

  function updateActiveNav() {
    const scrollPos = window.scrollY + 150;
    sections.forEach(section => {
      const top = section.offsetTop;
      const id  = section.getAttribute("id");
      if (scrollPos >= top && scrollPos < top + section.offsetHeight) {
        navLinks.forEach(link => {
          link.classList.remove("active");
          if (link.getAttribute("href") === `#${id}`) link.classList.add("active");
        });
      }
    });
  }
  window.addEventListener("scroll", updateActiveNav);

  /* ---------- Scroll Animations ---------- */
  const observer = new IntersectionObserver(
    entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("visible"); }),
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  document.querySelectorAll("[data-animate]").forEach(el => observer.observe(el));

  /* ---------- Counter Animation ---------- */
  const counters = document.querySelectorAll("[data-count]");
  let countersDone = false;

  function animateCounters() {
    if (countersDone) return;
    counters.forEach(counter => {
      const rect = counter.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        countersDone = true;
        const target   = parseInt(counter.getAttribute("data-count"), 10);
        const duration = 2000;
        const start    = performance.now();
        function tick(now) {
          const elapsed  = now - start;
          const progress = Math.min(elapsed / duration, 1);
          const eased    = 1 - Math.pow(1 - progress, 3);
          counter.textContent = Math.floor(target * eased);
          if (progress < 1) requestAnimationFrame(tick);
          else counter.textContent = target;
        }
        requestAnimationFrame(tick);
      }
    });
  }
  window.addEventListener("scroll", animateCounters);
  animateCounters();

  /* ---------- Hero Particles ---------- */
  const particleContainer = document.getElementById("heroParticles");
  for (let i = 0; i < 22; i++) {
    const p = document.createElement("div");
    p.classList.add("particle");
    p.style.left              = Math.random() * 100 + "%";
    p.style.animationDelay    = Math.random() * 6 + "s";
    p.style.animationDuration = 4 + Math.random() * 4 + "s";
    particleContainer.appendChild(p);
  }

  /* ---------- Announcement Bar ---------- */
  const announcementBar   = document.getElementById("announcementBar");
  const announcementClose = document.getElementById("announcementClose");

  if (announcementClose && announcementBar) {
    announcementClose.addEventListener("click", () => {
      announcementBar.style.display = "none";
      // Move navbar up when announcement closed
      document.getElementById("navbar").style.top = "0";
      // Push down page adjustment: navbar is fixed so no shift needed
    });
  }

  // Load live announcement from API if available
  fetch(`${API}/api/admin/announcements`)
    .then(r => r.ok ? r.json() : null)
    .catch(() => null)
    .then(data => {
      if (data && data.data && data.data.length > 0) {
        const ann = data.data[0];
        const el  = document.getElementById("announcementText");
        if (el) el.textContent = ann.content;
      }
    });

  /* ---------- Smooth Scroll ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", e => {
      const target = document.querySelector(anchor.getAttribute("href"));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: "smooth", block: "start" }); }
    });
  });

  /* ---------- Contact Form ---------- */
  const contactForm = document.getElementById("contactForm");
  const formStatus  = document.getElementById("formStatus");
  const submitBtn   = document.getElementById("submitBtn");

  contactForm.addEventListener("submit", async e => {
    e.preventDefault();
    const name    = document.getElementById("name").value.trim();
    const email   = document.getElementById("email").value.trim();
    const phone   = document.getElementById("phone").value.trim();
    const subject = document.getElementById("subject").value.trim();
    const message = document.getElementById("message").value.trim();

    if (!name || !email || !subject || !message) {
      showStatus(formStatus, "Please fill in all required fields.", "error");
      return;
    }

    submitBtn.classList.add("loading");
    submitBtn.textContent = "Sending...";
    formStatus.textContent = "";
    formStatus.className = "form-status";

    try {
      const res  = await fetch(`${API}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = await res.json();
      if (data.success) {
        showStatus(formStatus, "✓ " + data.message, "success");
        contactForm.reset();
      } else {
        showStatus(formStatus, "✗ " + (data.message || "Something went wrong."), "error");
      }
    } catch {
      showStatus(formStatus, "✗ Network error. Please try again.", "error");
    } finally {
      submitBtn.classList.remove("loading");
      submitBtn.textContent = "Send Message";
    }
  });

  /* ---------- Reviews: Load from API ---------- */
  loadReviews();

  async function loadReviews() {
    try {
      const res  = await fetch(`${API}/api/reviews`);
      const data = await res.json();
      if (data.success && data.data && data.data.length > 0) {
        const grid = document.getElementById("reviewsGrid");
        if (!grid) return;
        grid.innerHTML = "";
        data.data.forEach((review, i) => {
          const initials = review.member_name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();
          const colors   = ["#11998e,#38ef7d", "#667eea,#764ba2", "#ff6b35,#f7c948", "#f093fb,#f5576c", "#4facfe,#00f2fe"];
          const color    = colors[i % colors.length];
          const stars    = "★".repeat(review.rating) + "☆".repeat(5 - review.rating);
          const card     = document.createElement("div");
          card.className = "review-card";
          card.setAttribute("data-animate", "fade-up");
          card.innerHTML = `
            <div class="review-header">
              <div class="reviewer-avatar" style="background:linear-gradient(135deg,${color})">${initials}</div>
              <div>
                <strong>${escHtml(review.member_name)}</strong>
                <div class="review-stars">${stars}</div>
              </div>
              <span class="review-date">${timeAgo(review.created_at)}</span>
            </div>
            <p>"${escHtml(review.review_text)}"</p>
          `;
          grid.appendChild(card);
          setTimeout(() => card.classList.add("visible"), 100 * i);
        });
      }
    } catch { /* keep static fallback */ }
  }

  /* ---------- Star Picker ---------- */
  const starPicker  = document.getElementById("starPicker");
  const ratingInput = document.getElementById("ratingValue");
  let currentRating = 0;

  if (starPicker) {
    const stars = starPicker.querySelectorAll("span");

    function highlightStars(n) {
      stars.forEach((s, i) => s.classList.toggle("active", i < n));
    }

    stars.forEach(star => {
      star.addEventListener("mouseenter", () => highlightStars(+star.dataset.val));
      star.addEventListener("mouseleave", () => highlightStars(currentRating));
      star.addEventListener("click", () => {
        currentRating = +star.dataset.val;
        ratingInput.value = currentRating;
        highlightStars(currentRating);
      });
    });
  }

  /* ---------- Review Form ---------- */
  const reviewForm      = document.getElementById("reviewForm");
  const reviewStatus    = document.getElementById("reviewStatus");
  const reviewSubmitBtn = document.getElementById("reviewSubmitBtn");

  if (reviewForm) {
    reviewForm.addEventListener("submit", async e => {
      e.preventDefault();

      const name     = document.getElementById("reviewName").value.trim();
      const email    = document.getElementById("reviewEmail").value.trim();
      const password = document.getElementById("reviewPassword").value;
      const text     = document.getElementById("reviewText").value.trim();
      const rating   = parseInt(ratingInput.value, 10);

      if (!name || !email || !password || !text) {
        showStatus(reviewStatus, "Please fill in all fields.", "error"); return;
      }
      if (!rating || rating < 1 || rating > 5) {
        showStatus(reviewStatus, "Please select a star rating.", "error"); return;
      }

      reviewSubmitBtn.classList.add("loading");
      reviewSubmitBtn.textContent = "Submitting...";
      reviewStatus.textContent = "";
      reviewStatus.className = "form-status";

      try {
        // Try login first, then register if needed
        let token = await tryAuth(email, password, name);

        const res  = await fetch(`${API}/api/reviews`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ rating, review_text: text }),
        });
        const data = await res.json();

        if (data.success) {
          showStatus(reviewStatus, "✓ " + data.message, "success");
          reviewForm.reset();
          currentRating = 0;
          if (starPicker) starPicker.querySelectorAll("span").forEach(s => s.classList.remove("active"));
        } else {
          showStatus(reviewStatus, "✗ " + data.message, "error");
        }
      } catch (err) {
        showStatus(reviewStatus, "✗ " + (err.message || "Error submitting review."), "error");
      } finally {
        reviewSubmitBtn.classList.remove("loading");
        reviewSubmitBtn.textContent = "Submit Review";
      }
    });
  }

  /* ---------- Helpers ---------- */
  async function tryAuth(email, password, name) {
    // Try login
    let res = await fetch(`${API}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    let data = await res.json();
    if (data.success) return data.token;

    // If not found, try register
    res = await fetch(`${API}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    data = await res.json();
    if (data.success) return data.token;

    throw new Error(data.message || "Authentication failed.");
  }

  function showStatus(el, msg, type) {
    el.textContent = msg;
    el.className = `form-status ${type}`;
  }

  function escHtml(str) {
    const div = document.createElement("div");
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  function timeAgo(dateStr) {
    if (!dateStr) return "";
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `${days}d ago`;
    const months = Math.floor(days / 30);
    if (months < 12) return `${months} month${months > 1 ? "s" : ""} ago`;
    return Math.floor(months / 12) + " year(s) ago";
  }
});
