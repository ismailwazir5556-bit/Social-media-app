$("#loginForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = $("#email").value.trim().toLowerCase();
    const password = $("#password").value;
    const user = read("users", []).find((u) => u.email.toLowerCase() === email && u.password === password);

    if (!user) {
        $("#error").textContent = "Wrong email or password. Check both and try again.";
        $("#error").hidden = false;
        return;
    }
    write("loginuser", user);
    location.href = "Dashbord.html";
});
