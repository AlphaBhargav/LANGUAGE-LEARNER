
const client = window.supabaseClient;

if (!client) {
    throw new Error("Supabase is not connected. Check supabase.js.");
}

// SIGNUP
const signupForm = document.getElementById("signupForm");

if (signupForm) {
    signupForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const name = document.getElementById("signupName").value.trim();
        const email = document.getElementById("signupEmail").value.trim();
        const password = document.getElementById("signupPassword").value;

        const button = document.getElementById("signupBtn");
        const message = document.getElementById("signupMessage");

        button.disabled = true;
        button.textContent = "Creating Account...";
        message.textContent = "";

        try {
            const { data, error } = await client.auth.signUp({
                email: email,
                password: password,
                options: {
                    data: {
                        full_name: name
                    }
                }
            });

            if (error) throw error;

            if (data.session) {
                message.style.color = "#22c55e";
                message.textContent = "Account created successfully!";
                window.location.href = "dashboard.html";
            } else {
                message.style.color = "#fbbf24";
                message.textContent =
                    "Account created! Please verify your email before logging in. Check your inbox and spam folder.";
                button.disabled = false;
                button.textContent = "Create Account";
            }

        } catch (error) {
            message.style.color = "#f87171";
            message.textContent = error.message;
            button.disabled = false;
            button.textContent = "Create Account";
        }
    });
}


// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        const button = document.getElementById("loginBtn");
        const message = document.getElementById("loginMessage");

        button.disabled = true;
        button.textContent = "Logging In...";
        message.textContent = "";

        try {
            const { data, error } = await client.auth.signInWithPassword({
                email: email,
                password: password
            });

            if (error) {
                if (error.message.toLowerCase().includes("email not confirmed")) {
                    message.style.color = "#fbbf24";
                    message.textContent =
                        "Please verify your email before logging in. Check your inbox and spam folder.";

                    button.disabled = false;
                    button.textContent = "Login";
                    return;
                }

                throw error;
            }

            message.style.color = "#22c55e";
            message.textContent = "Login successful!";

            window.location.href = "home.html";

        } catch (error) {
            message.style.color = "#f87171";
            message.textContent = error.message;

            button.disabled = false;
            button.textContent = "Login";
        }
    });
}


// PROTECT DASHBOARD
async function checkLogin() {
    const { data, error } = await client.auth.getSession();

    if (error || !data.session) {
        window.location.replace("index.html");
    }
}

if (window.location.pathname.endsWith("dashboard.html")) {
    checkLogin();
}
