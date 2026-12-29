const search = document.querySelector("#search");
const veg = document.querySelector("#veg");
const tabs = document.querySelector("#tabs");
const toolbar = document.querySelector(".menu-tools");
const menuBody = document.querySelector(".menu");
const sections = document.querySelector("#sections");
const empty = document.querySelector("#empty");
const statusText = document.querySelector('[role="status"]');
document.querySelector(".sample").hidden = !sampleMenu;

function append(parent, type, className, text) {
  const element = document.createElement(type);
  if (className) element.className = className;
  if (text) element.textContent = text;
  parent.append(element);
  return element;
}

function icon(parent, id) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  const use = document.createElementNS(ns, "use");
  use.setAttribute("href", "#" + id);
  svg.setAttribute("aria-hidden", "true");
  svg.append(use);
  parent.append(svg);
}

function renderDish(list, dish) {
  const row = append(list, "li");
  const mark = append(row, "span", dish.veg ? "mark" : "mark meat");
  mark.setAttribute("role", "img");
  mark.setAttribute("aria-label", dish.veg ? "Vegetarian" : "Non-vegetarian");
  const heading = append(row, "div", "dish-heading");
  append(heading, "h4", "", dish.name);
  if (dish.tag) {
    const kind = dish.tag === "Spicy" ? "spicy" : "special";
    const tag = append(heading, "span", "tag " + kind);
    icon(tag, kind);
    tag.append(dish.tag);
  }
  append(row, "span", "price", "₹" + dish.price);
  append(row, "p", "", dish.description);
  return { row, veg: dish.veg, keywords: (dish.name + " " + dish.description).toLowerCase() };
}

// On tall screens two short sections can share the same final scroll position.
let bottomTarget = null;
let activeCuisine;
let motion;
const cuisines = menu.map(({ id, title, intro, groups }) => {
  const tab = append(tabs, "button");
  tab.type = "button";
  tab.setAttribute("aria-controls", id);
  icon(tab, id + "-icon");
  tab.append(title);

  const section = append(sections, "section");
  section.id = id;
  const titleBlock = append(section, "div", "cuisine-heading");
  const emblem = append(titleBlock, "span", "cuisine-emblem");
  icon(emblem, id + "-icon");
  const titleText = append(titleBlock, "div", "cuisine-copy");
  append(titleText, "h2", "", title);
  append(titleText, "p", "intro", intro);
  const dishGroups = append(section, "div", "dish-groups");
  const categories = groups.map(group => {
    const container = append(dishGroups, "div", "group");
    append(container, "h3", "", group.title);
    const list = append(container, "ul");
    return { container, dishes: group.dishes.map(dish => renderDish(list, dish)) };
  });

  tab.addEventListener("click", () => {
    const margin = parseFloat(getComputedStyle(section).scrollMarginTop);
    const destination = window.scrollY + section.getBoundingClientRect().top - margin;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    bottomTarget = destination >= maxScroll - 2 ? section : null;
    section.scrollIntoView({ block: "start" });
    updateActive();
  });
  return { tab, section, categories };
});

function updateActive() {
  const visible = cuisines.filter(cuisine => !cuisine.section.hidden);
  const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const threshold = (getComputedStyle(toolbar).position === "sticky" ? toolbar.offsetHeight : 0) + 28;
  let current = visible[0];
  if (atBottom) {
    current = visible.find(item => item.section === bottomTarget) ||
      (window.scrollY > 0 ? visible[visible.length - 1] : current);
  } else {
    for (const item of visible) {
      if (item.section.getBoundingClientRect().top <= threshold) current = item;
    }
  }

  if (activeCuisine !== current) {
    activeCuisine?.tab.removeAttribute("aria-current");
    current?.tab.setAttribute("aria-current", "location");
    activeCuisine = current;
    motion?.positionHighlight();
  }
}

function filterMenu() {
  bottomTarget = null;
  const query = search.value.trim().toLowerCase();
  let count = 0;
  for (const { tab, section, categories } of cuisines) {
    let sectionCount = 0;
    for (const { container, dishes } of categories) {
      let groupCount = 0;
      for (const dish of dishes) {
        dish.row.hidden = (veg.checked && !dish.veg) || !dish.keywords.includes(query);
        if (!dish.row.hidden) groupCount++;
      }
      container.hidden = !groupCount;
      sectionCount += groupCount;
    }
    tab.disabled = section.hidden = !sectionCount;
    count += sectionCount;
  }
  empty.hidden = count !== 0;
  statusText.textContent = query || veg.checked ? count + (count === 1 ? " dish found" : " dishes found") : "";
  updateActive();
}

function applyFilters() {
  const wasPastMenuStart = menuBody.getBoundingClientRect().top < toolbar.offsetHeight;
  motion?.stopReveals();
  filterMenu();
  if (wasPastMenuStart) menuBody.scrollIntoView({ behavior: "instant", block: "start" });
  motion?.observeReveals(true);
}

search.addEventListener("input", applyFilters);
search.addEventListener("keydown", event => {
  if (event.key === "Enter") search.blur();
});
veg.addEventListener("change", applyFilters);
empty.querySelector("button").addEventListener("click", () => {
  search.value = "";
  veg.checked = false;
  applyFilters();
  search.focus();
});
let previousY = window.scrollY;
window.addEventListener("scroll", () => {
  if (window.scrollY < previousY) bottomTarget = null;
  previousY = window.scrollY;
  updateActive();
}, { passive: true });
window.addEventListener("resize", () => {
  updateActive();
  motion?.positionHighlight();
});
new ResizeObserver(() => {
  document.documentElement.style.setProperty("--toolbar-height", toolbar.offsetHeight + "px");
  updateActive();
}).observe(toolbar);
window.addEventListener("pageshow", () => {
  if (search.value.trim() || veg.checked) motion?.stopReveals();
  filterMenu();
});
filterMenu();
motion = setupMotion();

function setupMotion() {
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const highlight = tabs.querySelector(".tab-highlight");
  const header = document.querySelector("header");
  const revealTargets = sections.querySelectorAll(".cuisine-copy, li");
  const seen = new WeakSet();
  const passive = { passive: true };
  let point = null;
  let headerFrame = 0;
  let highlightPosition = "";
  let tappedRow = null;

  const reveals = typeof IntersectionObserver === "function" ? new IntersectionObserver(entries => {
    if (preference.matches || search.value.trim() || veg.checked) return;
    let rowDelay = 0;
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || seen.has(target)) continue;
      seen.add(target);
      reveals.unobserve(target);
      if (target.matches("li")) {
        target.style.setProperty("--stagger", Math.min(rowDelay * 40, 120) + "ms");
        target.classList.add("dish-arriving");
        rowDelay++;
      } else {
        target.classList.add("page-opening");
      }
    }
  }, { threshold: .05 }) : null;

  function stopReveals() {
    reveals?.disconnect();
    reveals?.takeRecords();
    for (const target of revealTargets) target.classList.remove("page-opening", "dish-arriving");
    tappedRow?.classList.remove("dish-tapped");
    tappedRow = null;
  }

  function observeReveals(skipVisible = false) {
    if (!reveals || preference.matches || search.value.trim() || veg.checked) return;
    for (const target of revealTargets) {
      if (seen.has(target)) continue;
      if (skipVisible) {
        const box = target.getBoundingClientRect();
        if (box.bottom > 0 && box.top < innerHeight) {
          seen.add(target);
          continue;
        }
      }
      reveals.observe(target);
    }
  }

  function positionHighlight() {
    const tab = activeCuisine?.tab;
    if (preference.matches || !tab) {
      highlight.hidden = true;
      highlightPosition = "";
      return;
    }
    const x = tab.offsetLeft;
    const y = tab.offsetTop + tab.offsetHeight - 2;
    const width = tab.offsetWidth;
    const position = [x, y, width].join(",");
    if (highlightPosition === position) return;
    highlightPosition = position;
    highlight.style.setProperty("--highlight-x", x + "px");
    highlight.style.setProperty("--highlight-y", y + "px");
    highlight.style.setProperty("--highlight-width", width / 100);
    highlight.hidden = false;
  }

  function relativePoint(x, y, box) {
    const normalized = (offset, size) => Math.max(-1, Math.min(1, offset / size * 2 - 1));
    return [normalized(x - box.left, box.width), normalized(y - box.top, box.height)];
  }

  function updateHeader() {
    headerFrame = 0;
    const box = header.getBoundingClientRect();
    const offscreen = box.bottom <= 0 || box.top >= innerHeight;
    header.classList.toggle("rain-offscreen", offscreen);
    if (offscreen || preference.matches) return;
    const [x, y] = point ? relativePoint(point.clientX, point.clientY, box) : [0, 0];
    const scrollProgress = Math.min(1, Math.max(0, -box.top / box.height));
    for (const [layer, depth] of [["far", 3], ["middle", 6], ["near", 10]]) {
      header.style.setProperty("--" + layer + "-x", Math.round(x * depth) + "px");
      header.style.setProperty("--" + layer + "-y", Math.round(y * depth + scrollProgress * depth) + "px");
    }
    const titleX = Math.round(x * -4);
    const titleY = Math.round(y * -3 + scrollProgress * 9);
    header.style.setProperty("--title-position", titleX || titleY
      ? `translate3d(${titleX}px, ${titleY}px, 0)` : "none");
  }

  function scheduleHeader() {
    if (!preference.matches && !headerFrame) headerFrame = requestAnimationFrame(updateHeader);
  }

  function clearHeaderPoint() {
    point = null;
    scheduleHeader();
  }

  header.addEventListener("pointermove", event => {
    if (event.pointerType === "touch") return;
    point = event;
    scheduleHeader();
  }, passive);
  header.addEventListener("pointerleave", event => {
    if (event.pointerType !== "touch") clearHeaderPoint();
  }, passive);
  function followTouch(event) {
    if (event.touches.length !== 1) {
      clearHeaderPoint();
      return;
    }
    point = event.touches[0];
    scheduleHeader();
  }
  header.addEventListener("touchstart", followTouch, passive);
  header.addEventListener("touchmove", followTouch, passive);
  header.addEventListener("touchend", clearHeaderPoint, passive);
  header.addEventListener("touchcancel", clearHeaderPoint, passive);
  window.addEventListener("scroll", scheduleHeader, passive);
  window.addEventListener("resize", scheduleHeader);
  document.fonts?.ready.then(positionHighlight);

  sections.addEventListener("pointerdown", event => {
    const row = event.target.closest("li");
    if (!row || preference.matches || !event.isPrimary || event.button !== 0) return;
    tappedRow?.classList.remove("dish-tapped");
    row.classList.remove("dish-arriving");
    // Measure from the resting position so repeat taps restart cleanly.
    const [x, y] = relativePoint(event.clientX, event.clientY, row.getBoundingClientRect());
    seen.add(row);
    reveals?.unobserve(row);
    row.style.setProperty("--tap-x", (y * -4).toFixed(2) + "deg");
    row.style.setProperty("--tap-y", (x * 4).toFixed(2) + "deg");
    row.classList.add("dish-tapped");
    tappedRow = row;
  }, passive);
  sections.addEventListener("pointercancel", event => {
    if (event.isPrimary) tappedRow?.classList.remove("dish-tapped");
  }, passive);
  sections.addEventListener("animationend", event => {
    if (["page-opening", "dish-arriving", "dish-tapped"].includes(event.animationName)) {
      event.target.classList.remove(event.animationName);
      if (event.animationName === "dish-tapped") tappedRow = null;
    }
  });

  function applyMotionPreference() {
    positionHighlight();
    clearHeaderPoint();
    if (preference.matches) {
      stopReveals();
    } else {
      observeReveals();
    }
  }
  preference.addEventListener("change", applyMotionPreference);
  applyMotionPreference();
  return { stopReveals, observeReveals, positionHighlight };
}
