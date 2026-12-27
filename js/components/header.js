export function mountHeader(container) {
  container.innerHTML = `
    <div class="container header-inner">
      <a class="brand" href="#konten-utama">
        <img class="brand-mark" src="./favicon.svg" alt="" width="28" height="28" aria-hidden="true">
        <span class="brand-text">Monitor Energi ASEAN</span>
      </a>

      <button
        type="button"
        id="menu-toggle"
        class="menu-toggle"
        aria-expanded="false"
        aria-controls="site-nav"
      >
        <span class="menu-toggle-icon" aria-hidden="true">
          <span></span>
          <span></span>
        </span>
        <span>Menu</span>
      </button>

      <nav id="site-nav" class="site-nav" aria-label="Navigasi bagian dashboard">
        <ul class="nav-list">
          <li><a class="nav-link" href="#tren">Tren</a></li>
          <li><a class="nav-link" href="#perbandingan">Perbandingan ASEAN</a></li>
          <li><a class="nav-link" href="#bauran">Bauran Listrik</a></li>
          <li><a class="nav-link" href="#metodologi">Sumber</a></li>
        </ul>
      </nav>
    </div>
  `;

  const menuToggle = container.querySelector("#menu-toggle");
  const siteNav = container.querySelector("#site-nav");

  const closeMenu = (restoreFocus = false) => {
    siteNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    if (restoreFocus) {
      menuToggle.focus();
    }
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  siteNav.addEventListener("click", (event) => {
    if (event.target.closest("a.nav-link")) {
      closeMenu(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && siteNav.classList.contains("is-open")) {
      closeMenu(true);
    }
  });
}
