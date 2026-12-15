
import { defaultContent } from "./content.js";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./supabase.js";

const configured =
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("YOUR_") &&
  !SUPABASE_ANON_KEY.includes("YOUR_");

const notice = document.getElementById("setupNotice");
const loginCard = document.getElementById("loginCard");
const editorCard = document.getElementById("editorCard");

const status = (id, msg, kind = "") => {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = msg;
    el.className = "status " + kind;
  }
};

const val = id => document.getElementById(id).value.trim();
const put = (id, value) => {
  document.getElementById(id).value = value;
};

let sb = null;
let current = { ...defaultContent };

if (!configured) {
  loginCard.hidden = true;
} else {
  notice.hidden = true;

  const { createClient } = await import(
    "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm"
  );

  sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  sb.auth.onAuthStateChange((_event, session) => {
    if (session) loadEditor();
    else {
      editorCard.hidden = true;
      loginCard.hidden = false;
    }
  });

  const { data } = await sb.auth.getSession();
  if (data.session) await loadEditor();
}

document.getElementById("loginForm").addEventListener("submit", async e => {
  e.preventDefault();

  status("loginStatus", "Signing in…");

  const { error } = await sb.auth.signInWithPassword({
    email: val("loginEmail"),
    password: val("loginPassword")
  });

  status(
    "loginStatus",
    error ? error.message : "Signed in.",
    error ? "error" : "success"
  );
});

async function loadEditor() {
  loginCard.hidden = true;
  editorCard.hidden = false;

  const { data, error } = await sb
    .from("portfolio_content")
    .select("content")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    status("saveStatus", error.message, "error");
    return;
  }

  current = {
    ...defaultContent,
    ...(data?.content || {})
  };

  [
    "fullName", "preferredName", "role", "department",
    "university", "batch", "profileImage", "cvUrl",
    "email", "tagline", "about", "contactText"
  ].forEach(k => put(k, current[k] || ""));

  ["education", "skills", "projects"].forEach(k =>
    put(k, JSON.stringify(current[k] || [], null, 2))
  );

  await loadCategories();
}

document.getElementById("editorForm").addEventListener("submit", async e => {
  e.preventDefault();

  let updated = { ...current };

  [
    "fullName", "preferredName", "role", "department",
    "university", "batch", "profileImage", "cvUrl",
    "email", "tagline", "about", "contactText"
  ].forEach(k => updated[k] = val(k));

  try {
    ["education", "skills", "projects"].forEach(k =>
      updated[k] = JSON.parse(val(k))
    );
  } catch (err) {
    status("saveStatus", "JSON format error: " + err.message, "error");
    return;
  }

  status("saveStatus", "Saving…");

  const { error } = await sb
    .from("portfolio_content")
    .upsert({ id: 1, content: updated });

  if (error) {
    status("saveStatus", error.message, "error");
    return;
  }

  current = updated;
  status("saveStatus", "Saved successfully.", "success");
});

// ADD CATEGORY
document.getElementById("categoryForm").addEventListener("submit", async e => {
  e.preventDefault();

  status("categoryStatus", "Adding category…");

  const { error } = await sb.from("interest_categories").insert({
    title: val("categoryTitle"),
    description: val("categoryDescription"),
    image_url: val("categoryImage") || null
  });

  if (error) {
    status("categoryStatus", error.message, "error");
    return;
  }

  e.target.reset();
  status("categoryStatus", "Category added successfully.", "success");
  await loadCategories();
});

// ADD ITEM
document.getElementById("itemForm").addEventListener("submit", async e => {
  e.preventDefault();

  status("itemStatus", "Adding content…");

  const { error } = await sb.from("interest_items").insert({
    category_id: Number(val("itemCategory")),
    title: val("itemTitle"),
    description: val("itemDescription"),
    image_url: val("itemImage") || null
  });

  if (error) {
    status("itemStatus", error.message, "error");
    return;
  }

  e.target.reset();
  status("itemStatus", "Content added successfully.", "success");
  await loadCategories();
});

// LOAD CATEGORIES AND CONTENT
async function loadCategories() {
  const { data: categories, error } = await sb
    .from("interest_categories")
    .select("*")
    .order("id", { ascending: false });

  if (error) {
    status("categoryStatus", error.message, "error");
    return;
  }

  const select = document.getElementById("itemCategory");
  select.innerHTML = '<option value="">Select a category</option>';

  const list = document.getElementById("categoryList");
  list.innerHTML = "";

  for (const category of categories || []) {
    const option = document.createElement("option");
    option.value = category.id;
    option.textContent = category.title;
    select.appendChild(option);

    const card = document.createElement("div");
    card.className = "admin-interest-entry";

    const heading = document.createElement("h4");
    heading.textContent = category.title;

    const description = document.createElement("p");
    description.textContent = category.description || "";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "button button-ghost";
    deleteButton.textContent = "Delete Category";

    deleteButton.addEventListener("click", async () => {
      if (!confirm("Delete this category and all its content?")) return;

      const { error } = await sb
        .from("interest_categories")
        .delete()
        .eq("id", category.id);

      if (error) {
        status("categoryStatus", error.message, "error");
        return;
      }

      await loadCategories();
    });

    card.append(heading, description, deleteButton);
    list.appendChild(card);
  }

  const { data: items, error: itemError } = await sb
    .from("interest_items")
    .select("*, interest_categories(title)")
    .order("id", { ascending: false });

  if (itemError) {
    status("itemStatus", itemError.message, "error");
    return;
  }

  const itemList = document.getElementById("interestItemList");
  itemList.innerHTML = "";

  for (const item of items || []) {
    const card = document.createElement("div");
    card.className = "admin-interest-entry";

    const heading = document.createElement("h4");
    heading.textContent = item.title;

    const category = document.createElement("p");
    category.textContent =
      "Category: " + (item.interest_categories?.title || "");

    const description = document.createElement("p");
    description.textContent = item.description || "";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "button button-ghost";
    deleteButton.textContent = "Delete Content";

    deleteButton.addEventListener("click", async () => {
      if (!confirm("Delete this content?")) return;

      const { error } = await sb
        .from("interest_items")
        .delete()
        .eq("id", item.id);

      if (error) {
        status("itemStatus", error.message, "error");
        return;
      }

      await loadCategories();
    });

    card.append(heading, category, description, deleteButton);
    itemList.appendChild(card);
  }
}

document.getElementById("logoutBtn").addEventListener("click", () => {
  sb.auth.signOut();
});
