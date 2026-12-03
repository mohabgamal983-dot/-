"use strict";

const mapElement = document.getElementById("mindMap");
const mapViewport = document.getElementById("mapViewport");
const branchButtonsElement = document.getElementById("branchButtons");

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderMap() {
  mapElement.replaceChildren();

  branches.forEach((branch, index) => {
    const card = makeElement("section", "branch-card");
    card.id = `branch-${branch.id}`;
    card.style.setProperty("--branch-color", branch.color);

    const toggle = makeElement("button", "branch-toggle");
    toggle.type = "button";
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-controls", `content-${branch.id}`);

    const icon = makeElement("span", "branch-icon", branch.icon || "◆");
    icon.setAttribute("aria-hidden", "true");

    const heading = makeElement("span", "branch-heading");
    heading.append(
      makeElement("strong", "", `${index + 1}. ${branch.title}`),
      makeElement("small", "", "اضغط لطيّ هذا المحور أو فتحه")
    );

    const count = makeElement("span", "branch-count", `${branch.items.length} فكرة`);
    const chevron = makeElement("span", "toggle-chevron", "⌄");
    chevron.setAttribute("aria-hidden", "true");
    toggle.append(icon, heading, count, chevron);

    const content = makeElement("div", "branch-content");
    content.id = `content-${branch.id}`;

    const summary = makeElement("p", "branch-summary", branch.summary);
    const itemList = makeElement("div", "mind-items");

    branch.items.forEach(item => {
      const itemNode = makeElement("article", "mind-item");
      itemNode.append(
        makeElement("h3", "", item.title),
        makeElement("p", "", item.text)
      );
      itemList.appendChild(itemNode);
    });

    content.append(summary, itemList);
    toggle.addEventListener("click", () => {
      const isExpanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!isExpanded));
      content.hidden = isExpanded;
      card.classList.toggle("is-collapsed", isExpanded);
    });

    card.append(toggle, content);
    mapElement.appendChild(card);
  });
}

function renderNavigation() {
  branchButtonsElement.replaceChildren();

  branches.forEach(branch => {
    const button = makeElement("button", "branch-button", `${branch.icon || ""} ${branch.short || branch.title}`.trim());
    button.type = "button";
    button.dataset.target = `branch-${branch.id}`;
    button.style.setProperty("--branch-color", branch.color);

    button.addEventListener("click", () => {
      const target = document.getElementById(button.dataset.target);
      if (!target) return;

      const toggle = target.querySelector(".branch-toggle");
      const content = target.querySelector(".branch-content");
      toggle.setAttribute("aria-expanded", "true");
      content.hidden = false;
      target.classList.remove("is-collapsed");

      document.querySelectorAll(".branch-button").forEach(item => item.classList.remove("active"));
      button.classList.add("active");
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    branchButtonsElement.appendChild(button);
  });
}

function setAllBranches(expanded) {
  document.querySelectorAll(".branch-card").forEach(card => {
    const toggle = card.querySelector(".branch-toggle");
    const content = card.querySelector(".branch-content");
    toggle.setAttribute("aria-expanded", String(expanded));
    content.hidden = !expanded;
    card.classList.toggle("is-collapsed", !expanded);
  });
}

let zoom = 1;

function updateZoom() {
  document.documentElement.style.setProperty("--zoom", String(zoom));
  document.getElementById("zoomLevel").textContent = `${Math.round(zoom * 100)}%`;
}

document.getElementById("zoomIn").addEventListener("click", () => {
  zoom = Math.min(1.35, +(zoom + 0.1).toFixed(2));
  updateZoom();
});

document.getElementById("zoomOut").addEventListener("click", () => {
  zoom = Math.max(0.75, +(zoom - 0.1).toFixed(2));
  updateZoom();
});

document.getElementById("resetView").addEventListener("click", () => {
  zoom = 1;
  updateZoom();
  mapViewport.scrollTo({ top: 0, behavior: "smooth" });
});

document.getElementById("expandAll").addEventListener("click", () => setAllBranches(true));
document.getElementById("collapseAll").addEventListener("click", () => setAllBranches(false));
document.getElementById("printButton").addEventListener("click", () => {
  // اطبع المحتوى كاملاً حتى لو كانت بعض الفروع مطوية على الشاشة.
  setAllBranches(true);
  window.print();
});

window.addEventListener("beforeprint", () => setAllBranches(true));

renderMap();
renderNavigation();
updateZoom();