$("#signupForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const gender = document.querySelector('input[name="gender"]:checked');
    const email = $("#email").value.trim().toLowerCase();
    const users = read("users", []);
    const error = $("#error");

    if (users.some((u) => u.email.toLowerCase() === email)) {
        error.textContent = "An account with this email already exists. Log in instead.";
        error.hidden = false;
        return;
    }
    if (!gender) {
        error.textContent = "Choose a gender to continue.";
        error.hidden = false;
        return;
    }

    users.push({
        firstName: $("#fname").value.trim(),
        lastName: $("#lname").value.trim(),
        email: email,
        password: $("#password").value,
        gender: gender.value
    });
    write("users", users);
    toast("Account created");
    setTimeout(() => (location.href = "login.html"), 900);
});
