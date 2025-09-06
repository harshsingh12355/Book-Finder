# 📚 Book Finder — for Alex

A clean, responsive React app to search books using the Open Library Search API. It lets Alex search by **title**, **author**, and **subject**, filter by **year range**, sort results, open book pages on Open Library, and **save favorites** locally.

## ✨ Features

- 🔎 Search by title, author, and subject (any combination)
- ⏱️ Client-side sort: relevance (default), title A→Z, year old→new, year new→old
- 🗓️ Filter by minimum/maximum first publish year
- 📷 Book covers via Covers API (fallback placeholder if none)
- ➕ Load More to fetch additional pages (no auth keys needed)
- ⭐ Favorites (persisted in `localStorage`)
- 📱 Responsive, accessible UI; graceful error states

## 🛠️ Stack

- **React 18** + **Vite**
- **CSS** (no extra CSS framework to keep the project light)
- **Open Library** Search + Covers APIs

## 🏃 Run locally

```bash
# 1) Install deps
npm install

# 2) Start dev server
npm run dev
# Vite prints the local URL, e.g., http://localhost:5173
```

## 🚀 Deploy (fast)

### Option A: StackBlitz
1. Go to **stackblitz.com** → "Create Project" → "Upload Project" (or "Import Project").
2. Upload this whole folder (or the provided ZIP).
3. Wait for dependencies to install.
4. The app auto-runs; share the StackBlitz URL.

### Option B: CodeSandbox
1. Go to **codesandbox.io** → "Create Sandbox" → "Upload".
2. Drop the ZIP or the folder.
3. It detects Vite and boots the dev server.
4. Share the sandbox URL.

## 🧪 Test checklist

- [ ] Search only by title (e.g., "Atomic Habits")
- [ ] Search by author (e.g., "Agatha Christie")
- [ ] Combine title + author
- [ ] Subject-only (e.g., "mystery")
- [ ] Year filter min/max works
- [ ] Sort toggles change order
- [ ] Load More appends results
- [ ] Add/remove favorites
- [ ] No-results state looks right
- [ ] Network-error message appears if offline

## 🧩 Notes on the API

- We call: `https://openlibrary.org/search.json?title=...&author=...&subject=...&page=...`
- We rely on the API's default paging (100 items/page). The UI shows **Load More** to fetch the next page.
- Covers are built with: `https://covers.openlibrary.org/b/id/{cover_i}-M.jpg`

## 📝 How to score your assignment levels

**Level 1 (50%) – Working with AI**  
- In ChatGPT, click **Share** → copy the **link to this conversation** and submit it.

**Level 2 (30%) – Working application**  
- Use **StackBlitz** or **CodeSandbox** (steps above) to deploy the app. Submit that link.

**Level 3 (20%) – Code sharing**  
- Submit your **GitHub repo** (optional) or share the sandbox link with the code visible.
- Add notes from this README into your repo’s README.

## 🙌 Future ideas (nice-to-have)

- Chips for quick subjects (e.g., *Fantasy*, *Science*, *History*)
- Advanced filters: language, edition count
- Detail modal with more metadata (subjects, publishers)
- Keyboard navigation + a11y enhancements
- E2E tests with Playwright

---

Made with ❤️ for Alex.
