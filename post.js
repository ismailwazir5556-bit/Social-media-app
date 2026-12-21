if (currentUser()) {
    mountPosts($("#allPosts"), (p, u) => p.privacy === "public" || p.authorEmail === u.email, "No posts yet. Write the first one from your dashboard.");
}
