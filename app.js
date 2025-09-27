// Base URL for API
const DATA_URL = "data.json";

// Utility function for fetching data
async function fetchData(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Gagal memuat data portofolio:", error);
    // Display a fallback message to the user
    document.getElementById("main").innerHTML = `
            <section class="section-padding container text-center">
                <h2>Kesalahan Konten</h2>
                <p>Tidak dapat memuat data portofolio. Silakan periksa file 'data.json' atau koneksi jaringan.</p>
            </section>
        `;
    return null;
  }
}

// Function to safely get a DOM element
function getElement(id) {
  const el = document.getElementById(id);
  if (!el) {
    console.warn(`Elemen dengan ID '${id}' tidak ditemukan.`);
  }
  return el;
}

// Function to render the Header (Logo and Navigation)
function renderHeader(data) {
  const header = getElement("header");
  if (!header) return;

  // Set site title and theme color
  document.title = data.site.title;
  document.documentElement.style.setProperty("--color-accent", data.site.accentColor);

  const navLinksContainer = getElement("nav-links");
  const navLinksMobileContainer = getElement("nav-links-mobile");

  if (navLinksContainer && navLinksMobileContainer) {
    const links = ["about", "projects", "experience", "skills", "contact"];
    let html = "";
    let mobileHtml = "";

    links.forEach((section) => {
      const linkText = section.charAt(0).toUpperCase() + section.slice(1);
      html += `<a href="#${section}">${linkText}</a>`;
      mobileHtml += `<li><a href="#${section}" class="mobile-nav-link">${linkText}</a></li>`;
    });

    // CV Download button removed as per request.

    navLinksContainer.innerHTML = html;
    navLinksMobileContainer.innerHTML = mobileHtml;

    // Set logo text
    const logoEl = getElement("logo-text");
    if (logoEl) logoEl.textContent = data.hero.name.split(" ")[0] + ".";
  }
}

// Function to render the Hero Section
function renderHero(data) {
  const heroSection = getElement("hero");
  if (!heroSection) return;

  heroSection.innerHTML = `
        <div class="hero-content">
            <img src="${data.hero.profileImage}" alt="Foto Profil ${data.hero.name}" onerror="this.onerror=null;this.src='https://placehold.co/180x180/111827/F9FAFB?text=Profile';" loading="lazy">
            <h1 id="hero-name">${data.hero.name}</h1>
            <p>${data.hero.tagline}</p>
            <div class="hero-actions">
                ${data.hero.cta
                  .map(
                    (btn, index) => `
                    <a href="${btn.href}" class="btn btn-primary">${btn.text}</a>
                `
                  )
                  .join("")}
            </div>
        </div>
    `;
  // ScrollReveal is initialized later, removing redundant inline animation classes
}

// Function to render the About Section
function renderAbout(data) {
  const aboutSection = getElement("about-content");
  if (!aboutSection) return;

  const statsHtml = data.about.stats
    .map(
      (stat) => `
        <div class="stat-item">
            <div class="value">${stat.value}</div>
            <div class="label">${stat.label}</div>
        </div>
    `
    )
    .join("");

  // Applying classes for ScrollReveal targeting
  aboutSection.querySelector(".about-bio").classList.add("reveal-slide-up");
  aboutSection.querySelector(".about-bio p").innerHTML = data.about.bio;
  aboutSection.querySelector(".stats-grid").innerHTML = statsHtml;

  // Applying ScrollReveal class to stat items
  aboutSection.querySelectorAll(".stat-item").forEach((el) => el.classList.add("reveal-scale-up"));
}

// Function to render the Projects Section
function renderProjects(data) {
  const projectsGrid = getElement("projects-grid");
  if (!projectsGrid) return;

  const projectCards = data.projects
    .map((project) => {
      const techChips = project.tech.map((tech) => `<span class="tech-chip">${tech}</span>`).join("");
      const liveLink = project.liveUrl ? `<a href="${project.liveUrl}" target="_blank" aria-label="Lihat Proyek Live (Tautan Eksternal)">Live Demo</a>` : "";
      const repoLink = project.repoUrl ? `<a href="${project.repoUrl}" target="_blank" aria-label="Lihat Repositori Code (Tautan Eksternal)">Code Repo</a>` : "";

      return `
            <article class="project-card reveal-slide-up">
                <img src="${project.thumbnail}" alt="Thumbnail untuk ${project.title}" loading="lazy" onerror="this.onerror=null;this.src='https://placehold.co/400x250/4B5563/F9FAFB?text=Project+Thumbnail';" loading="lazy">
                <div class="project-info">
                    <h3>${project.title}</h3>
                    <p>${project.description}</p>
                    <div class="tech-stack">${techChips}</div>
                    <div class="project-links">
                        ${liveLink}
                        ${repoLink}
                    </div>
                </div>
            </article>
        `;
    })
    .join("");

  projectsGrid.innerHTML = projectCards;
}

// Function to render the Experience Section (Timeline)
function renderExperience(data) {
  const timelineContainer = getElement("timeline");
  if (!timelineContainer) return;

  const timelineItems = data.experience
    .map((job) => {
      const formatDate = (dateString) => {
        if (dateString.toLowerCase() === "present") return "Saat Ini";
        const [year, month] = dateString.split("-");
        // Use Indonesian locale if available, fallback to short month name
        return new Date(year, month - 1).toLocaleString("id-ID", { year: "numeric", month: "short" });
      };
      const period = `${formatDate(job.start)} – ${formatDate(job.end)}`;

      return `
            <div class="timeline-item reveal-slide-up">
                <div class="date">${period}</div>
                <h4>${job.role}</h4>
                <div class="role">${job.company}</div>
                <p>${job.summary}</p>
            </div>
        `;
    })
    .join("");

  timelineContainer.innerHTML = timelineItems;
}

// Function to render the Skills Section (using dynamic chips/tags)
function renderSkills(data) {
  const skillsContainer = getElement("skills-grid");
  if (!skillsContainer) return;

  // Rendering skills as visually appealing chips/tags
  const skillChips = data.skills
    .map((skill) => {
      return `
            <div class="skill-chip reveal-scale-up">
                <span>${skill.name}</span>
            </div>
        `;
    })
    .join("");

  skillsContainer.innerHTML = skillChips;
  // Progress bar logic removed.
}

/**
 * Initializes ScrollReveal for complex scroll-based animations (replacing IntersectionObserver).
 */
function initScrollAnimations() {
  // Check if ScrollReveal is loaded
  if (typeof ScrollReveal === "undefined") {
    console.error("ScrollReveal not loaded. Ensure the CDN link is present in index.html.");
    return;
  }

  // Configuration for ScrollReveal (Modern, Complex Animations)
  const sr = ScrollReveal({
    duration: 1200, // Longer duration for smoother effect
    delay: 150,
    distance: "60px",
    easing: "cubic-bezier(0.5, 0, 0, 1)",
    origin: "bottom",
    mobile: true,
    reset: false, // Only animate once
  });

  // Animate Hero content (specific targeting for entrance)
  sr.reveal(".hero-content h1", { origin: "top", distance: "30px", duration: 900 });
  sr.reveal(".hero-content p", { origin: "top", distance: "30px", duration: 900, delay: 300 });
  sr.reveal(".hero-content img", { scale: 0.8, duration: 1200, delay: 100 });
  sr.reveal(".hero-actions a", { interval: 150, origin: "bottom", delay: 500 });

  // Animate Section Headers
  sr.reveal("h2", { origin: "left", distance: "40px", duration: 800, reset: true });

  // Animate Content Sections
  sr.reveal(".about-bio, .contact-info", { origin: "left", distance: "60px", delay: 200, reset: true });
  sr.reveal(".contact-form", { origin: "right", distance: "60px", delay: 300, reset: true });

  // Animate Grids (Projects, Stats, Timeline)
  sr.reveal(".project-card", { interval: 150, origin: "bottom", reset: true });
  sr.reveal(".stat-item", { interval: 100, origin: "bottom", reset: true });
  sr.reveal(".timeline-item", { interval: 180, origin: "left", distance: "50px", reset: true });

  // Animate Skills (Scale-up effect for a complex, popping feel)
  sr.reveal(".skill-chip", {
    interval: 80,
    scale: 0.5, // Start small
    duration: 900,
    easing: "cubic-bezier(0.175, 0.885, 0.32, 1.275)", // Spring/Bounce effect
    reset: true,
  });
}

// Function to render the Contact and Footer Sections
function renderContactAndFooter(data) {
  // 1. Contact Info
  const contactInfoEl = getElement("contact-info-details");
  if (contactInfoEl) {
    contactInfoEl.innerHTML = `
            <div class="contact-detail">
                <span>&#x2709;</span> <!-- Envelope icon -->
                <a href="mailto:${data.contact.email}">${data.contact.email}</a>
            </div>
            <div class="contact-detail">
                <span>&#x1F4DE;</span> <!-- Phone icon -->
                <a href="tel:${data.contact.phone}">${data.contact.phone}</a>
            </div>
            <div class="social-links">
                ${data.contact.social
                  .map(
                    (s) => `
                    <a href="${s.url}" target="_blank" aria-label="Profil ${s.name}">
                        ${s.name}
                    </a>
                `
                  )
                  .join("")}
            </div>
        `;
    // Update form action to mailto
    const contactForm = getElement("contact-form");
    if (contactForm) {
      contactForm.setAttribute("action", `mailto:${data.contact.email}?subject=Portofolio Inquiry`);
      contactForm.setAttribute("enctype", "text/plain");
    }
  }

  // 2. Footer Social Links
  const footerSocialsEl = getElement("footer-social-links");
  if (footerSocialsEl) {
    footerSocialsEl.innerHTML = data.contact.social
      .map(
        (s) => `
            <a href="${s.url}" target="_blank" aria-label="Profil ${s.name}">
                ${s.name.charAt(0)}
            </a>
        `
      )
      .join("");
  }

  // 3. Footer Copyright
  const year = new Date().getFullYear();
  const footerEl = getElement("footer-text");
  if (footerEl) {
    footerEl.textContent = `© ${year} ${data.hero.name}. Hak cipta dilindungi.`;
  }
}

// --- Interactivity and Animation Functions (Remaining) ---

/**
 * Implements smooth scrolling for internal links.
 */
function initSmoothScrolling() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();
      const targetId = this.getAttribute("href").substring(1);
      const targetElement = getElement(targetId);

      if (targetElement) {
        // Close mobile menu if open
        const mobileMenu = getElement("mobile-menu");
        if (mobileMenu && mobileMenu.classList.contains("open")) {
          mobileMenu.classList.remove("open");
        }

        targetElement.scrollIntoView({
          behavior: "smooth",
        });
      }
    });
  });
}

/**
 * Handles the fixed header becoming opaque on scroll.
 */
function initHeaderScroll() {
  const header = getElement("header");
  if (!header) return;

  window.addEventListener("scroll", () => {
    if (window.scrollY > 80) {
      // Sticky transition slightly further down
      header.classList.add("sticky");
    } else {
      header.classList.remove("sticky");
    }
  });
}

/**
 * Handles the mobile menu open/close logic.
 */
function initMobileMenu() {
  const menuToggle = getElement("menu-toggle");
  const menuClose = getElement("menu-close-btn");
  const mobileMenu = getElement("mobile-menu");
  const mobileLinks = document.querySelectorAll(".mobile-nav-link");

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      mobileMenu.classList.add("open");
      document.body.style.overflow = "hidden"; // Prevent scrolling background
    });
  }
  if (menuClose && mobileMenu) {
    menuClose.addEventListener("click", () => {
      mobileMenu.classList.remove("open");
      document.body.style.overflow = "";
    });
  }

  // Close menu when a link is clicked
  mobileLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (mobileMenu) {
        mobileMenu.classList.remove("open");
        document.body.style.overflow = "";
      }
    });
  });
}

/**
 * Main initialization function.
 */
async function initPortfolio() {
  const data = await fetchData(DATA_URL);
  if (!data) return;

  // Render all content dynamically
  renderHeader(data);
  renderHero(data);
  renderAbout(data);
  renderProjects(data);
  renderExperience(data);
  renderSkills(data); // Renders the skill bars with width: 0
  renderContactAndFooter(data);

  // Initialize interactivity and animations
  initHeaderScroll();
  initMobileMenu();
  initSmoothScrolling();

  // Use ScrollReveal for complex animations
  initScrollAnimations();

  console.log("Portofolio berhasil dimuat dan dirender.");
}

// Start the application when the DOM is fully loaded
document.addEventListener("DOMContentLoaded", initPortfolio);
