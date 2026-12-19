
document.addEventListener("DOMContentLoaded", async function () {

    const supabase = window.supabaseClient;

    if (!supabase) {
        console.error("Supabase client not found!");
        return;
    }

    // Get current logged-in user
    const { data: userData, error: userError } =
        await supabase.auth.getUser();

    if (userError || !userData.user) {
        console.log("Please login to track your progress.");
        return;
    }

    const user = userData.user;

    // Get all C++ lesson sections
    const sections = document.querySelectorAll("main section");

    // Load saved C++ progress
    const { data: progressData, error: progressError } =
        await supabase
            .from("learning_progress")
            .select("lesson_name, completed")
            .eq("user_id", user.id)
            .eq("language", "C++")
            .eq("completed", true);

    if (progressError) {
        console.error("Could not load C++ progress:", progressError);
    }

    const completedLessons = new Set(
        (progressData || []).map(item => item.lesson_name)
    );

    sections.forEach(function (section) {

        const heading = section.querySelector("h2");

        if (!heading) return;

        const lessonName = heading.innerText.trim();

        // Create progress button
        const button = document.createElement("button");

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

        // Display saved status
        if (completedLessons.has(lessonName)) {
            button.innerText = "✓ Completed";
            button.style.background = "#4ade80";
        } else {
            button.innerText = "Mark as Completed";
        }

        // Add button to lesson section
        section.appendChild(button);

        // Save progress on click
        button.addEventListener("click", async function () {

            button.disabled = true;
            button.innerText = "Saving...";

            const { error } = await supabase
                .from("learning_progress")
                .upsert(
                    {
                        user_id: user.id,
                        language: "C++",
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

                return;
            }

            completedLessons.add(lessonName);

            button.innerText = "✓ Completed";
            button.style.background = "#4ade80";
            button.disabled = false;

            alert("C++ lesson completed successfully!");
        });

    });

});
