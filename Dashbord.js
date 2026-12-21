const me = currentUser();

if (me) {
    $("#welcomeUser").textContent = "Hi, " + me.firstName;

    const stats = () => {
        const mine = read("posts", []).filter((p) => p.authorEmail === me.email);
        const pub = mine.filter((p) => p.privacy === "public").length;
        $("#statTotal").textContent = mine.length;
        $("#statPublic").textContent = pub;
        $("#statPrivate").textContent = mine.length - pub;
    };
    const draw = mountPosts($("#showPosts"), (p, u) => p.authorEmail === u.email, "You haven't written anything yet. Your posts will appear here.", stats);

    $("#postForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const posts = read("posts", []);
        posts.push({
            id: Date.now(),
            title: $("#postTitle").value.trim(),
            description: $("#description").value.trim(),
            privacy: $("#privacy").value,
            authorEmail: me.email,
            authorName: me.firstName + " " + me.lastName,
            date: new Date().toLocaleString()
        });
        write("posts", posts);
        e.target.reset();
        draw();
        toast("Post published");
    });
}
