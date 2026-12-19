
document.addEventListener("DOMContentLoaded", async function () {

    const client = window.supabaseClient;

    if (!client) {
        console.error("Supabase client not found!");
        return;
    }

    // Get logged-in user
    const { data: userData, error: userError } =
        await client.auth.getUser();

    if (userError || !userData.user) {
        window.location.href = "login.html";
        return;
    }

    const user = userData.user;
    const sections = document.querySelectorAll("main section");

    // Load completed C lessons for current user
    const { data: progressData, error: progressError } =
        await client
            .from("learning_progress")
            .select("lesson_name, completed")
            .eq("user_id", user.id)
            .eq("language", "C")
            .eq("completed", true);

    if (progressError) {
        console.error("Progress loading error:", progressError);
        alert("Could not load C progress: " + progressError.message);
        return;
    }

    const completedLessons = new Set(
        progressData.map(item => item.lesson_name)
    );

    sections.forEach(function (section) {

        const heading = section.querySelector("h2");

        if (!heading) return;

        const lessonName = heading.textContent.trim();

        const button = document.createElement("button");

        button.className = "lesson-complete-btn";

        const message = document.createElement("p");
        message.className = "lesson-progress-message";

        if (completedLessons.has(lessonName)) {
            button.textContent = "✓ Completed";
            button.classList.add("completed");
            button.disabled = true;
        } else {
            button.textContent = "✓ Mark as Completed";
        }

        section.appendChild(button);
        section.appendChild(message);

        button.addEventListener("click", async function () {

            button.disabled = true;
            button.textContent = "Saving...";

            const { error } = await client
                .from("learning_progress")
                .upsert({
                    user_id: user.id,
                    language: "C",
                    lesson_name: lessonName,
                    completed: true,
                    completed_at: new Date().toISOString()
                }, {
                    onConflict: "user_id,language,lesson_name"
                });

            if (error) {
                console.error("Saving progress error:", error);
                button.disabled = false;
                button.textContent = "✓ Mark as Completed";
                message.textContent = "Error: " + error.message;
                return;
            }

            button.textContent = "✓ Completed";
            button.classList.add("completed");
            button.disabled = true;

            message.textContent = "Your progress has been saved!";
        });

    });

});
