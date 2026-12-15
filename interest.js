import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./supabase.js";

const { createClient } = await import(
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm"
);

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const params = new URLSearchParams(window.location.search);
const categoryId = params.get("id");

const titleElement = document.getElementById("categoryTitle");
const descriptionElement = document.getElementById("categoryDescription");
const itemsContainer = document.getElementById("interestItems");

async function loadInterestPage() {
  if (!categoryId || !/^\d+$/.test(categoryId)) {
    titleElement.textContent = "Category not found";
    itemsContainer.textContent = "Please select a valid category.";
    return;
  }

  const { data: category, error: categoryError } = await supabase
    .from("interest_categories")
    .select("*")
    .eq("id", categoryId)
    .maybeSingle();

  if (categoryError || !category) {
    titleElement.textContent = "Category not found";
    itemsContainer.textContent = "Unable to find this category.";
    return;
  }

  titleElement.textContent = category.title;
  descriptionElement.textContent = category.description || "";

  const { data: items, error } = await supabase
    .from("interest_items")
    .select("*")
    .eq("category_id", categoryId)
    .order("id", { ascending: false });

  if (error) {
    itemsContainer.textContent = "Unable to load content.";
    console.error(error);
    return;
  }

  if (!items || items.length === 0) {
    itemsContainer.textContent = "No content added yet.";
    return;
  }

  itemsContainer.innerHTML = items.map(item => `
    <article class="interest-item-card">
      ${item.image_url ? `
        <img src="${escapeHTML(item.image_url)}" alt="${escapeHTML(item.title)}">
      ` : ""}
      <div class="interest-item-content">
        <h2>${escapeHTML(item.title)}</h2>
        <p>${escapeHTML(item.description || "")}</p>
      </div>
    </article>
  `).join("");
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

loadInterestPage();
