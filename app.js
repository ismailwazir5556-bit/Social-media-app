/* Shared helpers used by every page */
const $ = (s) => document.querySelector(s);
const read = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch (e) { return fallback; } };
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const currentUser = () => read("loginuser", null);
const getCurrentUser = currentUser;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* page protection */
(function () {
    const page = document.body.dataset.page;
    const user = currentUser();
    if (page === "protected" && !user) location.replace("login.html");
    if (page === "auth" && user) location.replace("Dashbord.html");
})();

function logout() {
    localStorage.removeItem("loginuser");
    location.replace("login.html");
}

function toast(msg) {
    let t = $("#toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; document.body.appendChild(t); }
    t.textContent = msg;
    t.className = "show";
    clearTimeout(t.timer);
    t.timer = setTimeout(() => (t.className = ""), 2200);
}

/* sidebar navigation, built once for all protected pages */
const ICONS = {
    dashboard: '<path d="M3 11l9-8 9 8v10H3z"/>',
    posts: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    logout: '<path d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9"/>'
};
const icon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;

function renderNav() {
    const el = $("#nav");
    if (!el) return;
    const u = currentUser();
    const active = document.body.dataset.nav;
    const links = [["Dashbord.html", "dashboard", "Dashboard"], ["post.html", "posts", "Community"], ["profile.html", "profile", "Profile"]];
    el.className = "sidebar";
    el.innerHTML = `<a class="brand" href="Dashbord.html">Notebook</a><nav>` +
        links.map(([h, k, t]) => `<a href="${h}"${k === active ? ' class="active"' : ""}>${icon(k)}${t}</a>`).join("") +
        `<button type="button" id="logoutBtn">${icon("logout")}Log out</button></nav>` +
        (u ? `<div class="me"><span class="avatar">${esc(u.firstName.charAt(0).toUpperCase())}</span><div><strong>${esc(u.firstName + " " + u.lastName)}</strong><small>${esc(u.email)}</small></div></div>` : "");
    $("#logoutBtn").onclick = logout;
}
renderNav();

/* post card + edit form (used by Dashboard and Community) */
function postCard(p, user) {
    const mine = p.authorEmail === user.email;
    const initial = esc((p.authorName || "?").trim().charAt(0).toUpperCase());
    return `<article class="post ${p.privacy}${mine ? " mine" : ""}" data-id="${p.id}">
        <header>
            <div class="who"><span class="avatar">${initial}</span>
                <div><strong>${esc(p.authorName)}${mine ? " (you)" : ""}</strong><small>${esc(p.date || "")}</small></div></div>
            <span class="badge ${p.privacy}">${p.privacy === "private" ? "Private" : "Public"}</span>
        </header>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.description)}</p>
        ${mine ? `<footer><button class="ghost" data-act="edit">Edit</button><button class="danger" data-act="delete">Delete</button></footer>` : ""}
    </article>`;
}

function editForm(p) {
    return `<form class="post editing ${p.privacy}" data-id="${p.id}">
        <div class="field"><label>Title</label><input name="t" value="${esc(p.title)}" required></div>
        <div class="field"><label>Description</label><textarea name="d" required>${esc(p.description)}</textarea></div>
        <div class="row">
            <div class="field"><label>Who can see it</label>
                <select name="v"><option value="public"${p.privacy === "public" ? " selected" : ""}>Public</option>
                <option value="private"${p.privacy === "private" ? " selected" : ""}>Private</option></select></div>
            <button type="submit">Save changes</button>
            <button type="button" class="ghost" data-act="cancel">Cancel</button>
        </div></form>`;
}

/* fills a container with posts and handles edit / delete; returns a redraw function */
function mountPosts(box, isVisible, emptyText, after) {
    const user = currentUser();
    const draw = () => {
        const list = read("posts", []).filter((p) => isVisible(p, user)).reverse();
        box.innerHTML = list.length ? list.map((p) => postCard(p, user)).join("") : `<p class="empty">${emptyText}</p>`;
        if (after) after();
    };

    box.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-act]");
        if (!btn) return;
        const card = btn.closest(".post");
        const posts = read("posts", []);
        const i = posts.findIndex((p) => p.id === Number(card.dataset.id) && p.authorEmail === user.email);
        if (i < 0) return;
        if (btn.dataset.act === "edit") card.outerHTML = editForm(posts[i]);
        if (btn.dataset.act === "cancel") draw();
        if (btn.dataset.act === "delete" && confirm("Delete this post?")) {
            posts.splice(i, 1);
            write("posts", posts);
            draw();
            toast("Post deleted");
        }
    });

    box.addEventListener("submit", (e) => {
        e.preventDefault();
        const f = e.target.elements;
        const posts = read("posts", []);
        const p = posts.find((x) => x.id === Number(e.target.dataset.id) && x.authorEmail === user.email);
        if (!p) return;
        if (!f.t.value.trim() || !f.d.value.trim()) return toast("Title and description are required");
        p.title = f.t.value.trim();
        p.description = f.d.value.trim();
        p.privacy = f.v.value;
        write("posts", posts);
        draw();
        toast("Post updated");
    });

    draw();
    return draw;
}
