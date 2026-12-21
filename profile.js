const me = currentUser();

function showProfile() {
    const u = currentUser();
    $("#fname").value = u.firstName;
    $("#lname").value = u.lastName;
    $("#email").value = u.email;
    $("#password").value = u.password;
    $("#gender").value = u.gender;
    $("#avatarBig").textContent = u.firstName.charAt(0).toUpperCase();
}

if (me) {
    showProfile();

    $("#profileForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const users = read("users", []);
        const u = users.find((x) => x.email === me.email);
        if (!u) return;

        u.firstName = $("#fname").value.trim();
        u.lastName = $("#lname").value.trim();
        u.password = $("#password").value;
        u.gender = $("#gender").value;
        write("users", users);
        write("loginuser", u);

        /* keep the author name on existing posts in sync */
        const posts = read("posts", []);
        posts.forEach((p) => { if (p.authorEmail === u.email) p.authorName = u.firstName + " " + u.lastName; });
        write("posts", posts);

        showProfile();
        toast("Profile saved");
    });
}
