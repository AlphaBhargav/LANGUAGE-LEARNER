
document.addEventListener("DOMContentLoaded", async function () {

    const supabase = window.supabaseClient;

    if (!supabase) {
        console.error("Supabase client not found!");
        return;
    }

    try {
        // Get logged-in user
        const { data: userData, error: userError } =
            await supabase.auth.getUser();

        if (userError || !userData.user) {
            alert("Please login first to save lesson progress.");
            return;
        }

        const user = userData.user;

        // Get language name
        const language = document.body.dataset.language;

        if (!language) {
            console.error("Add data-language to your body tag!");
            return;
        }

        console.log("Tracking language:", language);
        console.log("Logged in user:", user.id);

       const sections = document.querySelectorAll("section, .lesson, .topic, main > div, body > div");

        if (sections.length === 0) {
            console.error("No lesson sections found! Check your HTML structure.");
            return;
        }

        // Load completed lessons
        const { data: progressData, error: progressError } =
            await supabase
                .from("learning_progress")
                .select("lesson_name")
                .eq("user_id", user.id)
                .eq("language", language)
                .eq("completed", true);

        if (progressError) {
            console.error("Progress loading error:", progressError);
            alert("Unable to load progress. Check Supabase permissions.");
            return;
        }

        const completedLessons = new Set(
            (progressData || []).map(item => item.lesson_name)
        );

        sections.forEach(function (section) {

            const heading = section.querySelector("h2");

            if (!heading) return;

            const lessonName = heading.innerText.trim();

            if (section.querySelector(".progress-button")) return;

            const button = document.createElement("button");

            button.type = "button"; // Important: prevents form submission
            button.className = "progress-button";

            button.style.cssText = `
                background: #38bdf8;
                color: #0f172a;
                padding: 12px 20px;
                border: none;
                border-radius: 8px;
                font-weight: bold;
                cursor: pointer;
                margin: 15px 0;
                font-size: 15px;
            `;

            function showCompleted() {
                button.innerText = "✓ Completed";
                button.style.background = "#4ade80";
                button.style.color = "#052e16";
            }

            if (completedLessons.has(lessonName)) {
                showCompleted();
            } else {
                button.innerText = "Mark as Completed";
            }

            section.appendChild(button);

            button.addEventListener("click", async function () {

                if (completedLessons.has(lessonName)) {
                    alert("This lesson is already completed!");
                    return;
                }

                button.disabled = true;
                button.innerText = "Saving...";

                try {
                    const { error } = await supabase
                        .from("learning_progress")
                        .upsert(
                            {
                                user_id: user.id,
                                language: language,
                                lesson_name: lessonName,
                                completed: true,
                                completed_at: new Date().toISOString()
                            },
                            {
                                onConflict: "user_id,language,lesson_name"
                            }
                        );

                    if (error) {
                        console.error("Progress save error:", error);
                        button.innerText = "Failed - Try Again";
                        button.style.background = "#f87171";
                        button.disabled = false;

                        alert(error.message);
                        return;
                    }

                    completedLessons.add(lessonName);
                    showCompleted();

                    alert("Lesson completed successfully!");

                } catch (err) {
                    console.error("Unexpected error:", err);
                    button.innerText = "Failed - Try Again";
                    button.style.background = "#f87171";
                }

                button.disabled = false;
            });

        });

    } catch (err) {
        console.error("Progress tracking error:", err);
    }

});
