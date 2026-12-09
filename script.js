document.addEventListener("DOMContentLoaded", () => {
    // Theme toggle shared by all pages.
    const themeToggle = document.getElementById("theme-toggle");
    const savedTheme = localStorage.getItem("theme");

    if (savedTheme === "dark" || savedTheme === "light") {
        document.documentElement.setAttribute("data-theme", savedTheme);
    }

    if (themeToggle) {
        themeToggle.addEventListener("click", () => {
            const currentTheme =
                document.documentElement.getAttribute("data-theme") ||
                (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
            const nextTheme = currentTheme === "dark" ? "light" : "dark";
            document.documentElement.setAttribute("data-theme", nextTheme);
            localStorage.setItem("theme", nextTheme);
        });
    }

    // Responsive navigation menu.
    const navToggle = document.querySelector(".nav-toggle");
    const navMenu = document.getElementById("navMenu");
    if (navToggle && navMenu) {
        navToggle.addEventListener("click", () => {
            const isOpen = navMenu.classList.toggle("active");
            navToggle.classList.toggle("open", isOpen);
            navToggle.setAttribute("aria-expanded", String(isOpen));
        });
    }

    // Keep support for the legacy side drawer on pages that still include it.
    const sideToggle = document.getElementById("side-nav-toggle");
    const sidebar = document.getElementById("myWorkSidebar");
    if (sideToggle && sidebar) {
        const closeSidebar = () => {
            sidebar.classList.remove("open");
            sideToggle.classList.remove("active");
            document.body.classList.remove("sidebar-is-open");
        };
        sideToggle.addEventListener("click", (event) => {
            event.stopPropagation();
            const isOpen = sidebar.classList.toggle("open");
            sideToggle.classList.toggle("active", isOpen);
            document.body.classList.toggle("sidebar-is-open", isOpen);
        });
        sidebar.querySelectorAll(".myWorkNavlinks a").forEach((link) => link.addEventListener("click", closeSidebar));
        document.addEventListener("click", (event) => {
            if (!sidebar.contains(event.target) && !sideToggle.contains(event.target)) closeSidebar();
        });
    }

    // Expanding project viewer — only runs on My Work, where its markup exists.
    const overlay = document.getElementById("projectOverlay");
    if (!overlay) return;

    const cards = Array.from(document.querySelectorAll(".project-card[data-project-id]"));
    const content = document.getElementById("projectOverlayContent");
    const count = document.getElementById("projectOverlayCount");
    const closeButton = document.getElementById("projectClose");
    const previousButton = document.getElementById("projectPrevious");
    const nextButton = document.getElementById("projectNext");
    const footerNext = document.getElementById("projectFooterNext");
    const backGallery = document.getElementById("projectBackGallery");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let activeIndex = -1;
    let returnFocus = null;
    let previousScrollY = 0;
    let isClosing = false;

    const projectIdFromHash = () => {
        const match = window.location.hash.match(/^#project=(.+)$/);
        return match ? decodeURIComponent(match[1]) : null;
    };

    const setHash = (id, replace = false) => {
        const nextUrl = `${window.location.pathname}${window.location.search}#project=${encodeURIComponent(id)}`;
        const method = replace ? "replaceState" : "pushState";
        history[method]({ projectOverlay: id }, "", nextUrl);
    };

    const updateControls = () => {
        count.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}`;
        previousButton.disabled = activeIndex <= 0;
        nextButton.disabled = activeIndex >= cards.length - 1;
        footerNext.disabled = nextButton.disabled;
        footerNext.textContent = nextButton.disabled ? "Last project" : `Next: ${cards[activeIndex + 1].querySelector("h2").textContent}`;
    };

    const renderProject = (index) => {
        const card = cards[index];
        const id = card.dataset.projectId;
        const template = document.querySelector(`[data-project-template="${CSS.escape(id)}"]`);
        if (!template) return false;
        overlay.dataset.project = id;
        content.replaceChildren(template.content.cloneNode(true));
        activeIndex = index;
        updateControls();
        overlay.setAttribute("aria-label", `${card.querySelector("h2").textContent} project details`);
        return true;
    };

    const animateFromCard = (card) => {
        const rect = card.getBoundingClientRect();
        const scaleX = Math.max(rect.width / window.innerWidth, 0.01);
        const scaleY = Math.max(rect.height / window.innerHeight, 0.01);
        overlay.style.transform = `translate(${rect.left}px, ${rect.top}px) scale(${scaleX}, ${scaleY})`;
    };

    const openProject = (index, { updateHistory = true, fromCard = true } = {}) => {
        if (index < 0 || index >= cards.length || isClosing) return;
        const wasOpen = !overlay.hidden;
        if (!renderProject(index)) return;

        if (!wasOpen) {
            returnFocus = document.activeElement;
            previousScrollY = window.scrollY;
            document.body.classList.add("project-overlay-open");
            overlay.hidden = false;
            overlay.setAttribute("aria-hidden", "false");
            if (fromCard) animateFromCard(cards[index]);
            else overlay.style.transform = "translate(0, 0) scale(1, 1)";
            overlay.style.opacity = "0";
            overlay.scrollTop = 0;
            requestAnimationFrame(() => requestAnimationFrame(() => {
                overlay.classList.add("is-open");
                overlay.style.transform = "none";
                overlay.style.opacity = "1";
            }));
        } else {
            overlay.scrollTop = 0;
        }
        if (updateHistory) setHash(cards[index].dataset.projectId, wasOpen);
        closeButton.focus({ preventScroll: true });
    };

    const closeProject = ({ updateHistory = true, restoreFocus = true } = {}) => {
        if (overlay.hidden || isClosing) return;
        isClosing = true;
        overlay.classList.remove("is-open");
        const finish = () => {
            overlay.hidden = true;
            overlay.setAttribute("aria-hidden", "true");
            overlay.style.transform = "";
            overlay.style.opacity = "";
            content.replaceChildren();
            document.body.classList.remove("project-overlay-open");
            window.scrollTo(0, previousScrollY);
            isClosing = false;
            if (restoreFocus && returnFocus && typeof returnFocus.focus === "function") returnFocus.focus({ preventScroll: true });
        };
        if (updateHistory && window.location.hash.startsWith("#project=")) {
            const cleanUrl = `${window.location.pathname}${window.location.search}`;
            history.replaceState(null, "", cleanUrl);
        }
        if (reducedMotion.matches) {
            finish();
            return;
        }
        const card = cards[activeIndex];
        if (card) {
            const rect = card.getBoundingClientRect();
            const scaleX = Math.max(rect.width / window.innerWidth, 0.01);
            const scaleY = Math.max(rect.height / window.innerHeight, 0.01);
            overlay.style.transform = `translate(${rect.left}px, ${rect.top}px) scale(${scaleX}, ${scaleY})`;
            overlay.style.opacity = "0";
        }
        window.setTimeout(finish, 680);
    };

    cards.forEach((card, index) => {
        card.addEventListener("click", () => openProject(index));
        card.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openProject(index);
            }
        });
    });
    backGallery.addEventListener("click", () => closeProject());
    footerNext.addEventListener("click", () => openProject(activeIndex + 1));
    closeButton.addEventListener("click", () => closeProject());
    previousButton.addEventListener("click", () => openProject(activeIndex - 1));
    nextButton.addEventListener("click", () => openProject(activeIndex + 1));

    document.addEventListener("keydown", (event) => {
        if (overlay.hidden) return;
        if (event.key === "Escape") {
            event.preventDefault();
            closeProject();
        } else if (event.key === "Tab") {
            const focusable = Array.from(overlay.querySelectorAll("button:not(:disabled), a[href], iframe, [tabindex]:not([tabindex='-1'])"))
                .filter((element) => element.offsetParent !== null);
            if (!focusable.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault(); last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault(); first.focus();
            }
        }
    });

    window.addEventListener("popstate", () => {
        const id = projectIdFromHash();
        if (!id) {
            if (!overlay.hidden) closeProject({ updateHistory: false });
            return;
        }
        const index = cards.findIndex((card) => card.dataset.projectId === id);
        if (index >= 0) openProject(index, { updateHistory: false, fromCard: false });
    });

    // Support direct links to a project and browser refresh while one is open.
    const initialProjectId = projectIdFromHash();
    if (initialProjectId) {
        const initialIndex = cards.findIndex((card) => card.dataset.projectId === initialProjectId);
        if (initialIndex >= 0) openProject(initialIndex, { updateHistory: false, fromCard: false });
    }
});
