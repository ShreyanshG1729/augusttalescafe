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

  for (const cuisine of cuisines) {
    if (cuisine === current) cuisine.tab.setAttribute("aria-current", "location");
    else cuisine.tab.removeAttribute("aria-current");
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
  filterMenu();
  if (wasPastMenuStart) menuBody.scrollIntoView({ behavior: "instant", block: "start" });
}

search.addEventListener("input", applyFilters);
search.addEventListener("keydown", event => {
  if (event.key === "Enter") search.blur();
});
veg.addEventListener("change", applyFilters);
empty.querySelector("button").addEventListener("click", () => {
  search.value = "";
  veg.checked = false;
  filterMenu();
  search.focus();
});
let previousY = window.scrollY;
window.addEventListener("scroll", () => {
  if (window.scrollY < previousY) bottomTarget = null;
  previousY = window.scrollY;
  updateActive();
}, { passive: true });
window.addEventListener("resize", updateActive);
new ResizeObserver(() => {
  document.documentElement.style.setProperty("--toolbar-height", toolbar.offsetHeight + "px");
  updateActive();
}).observe(toolbar);
window.addEventListener("pageshow", filterMenu);
filterMenu();
