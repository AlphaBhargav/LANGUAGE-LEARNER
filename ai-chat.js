
const chatHTML = `
    <button id="ai-launcher" aria-label="Open AI chat">✦</button>

    <section id="ai-window">
        <div class="ai-header">
            <h3>✦ Language Learner AI</h3>
            <button id="ai-close" aria-label="Close chat">×</button>
        </div>

        <div id="ai-messages">
            <div class="ai-message ai-bot">
                Hello! 👋 I'm your coding assistant.
                Ask me anything about programming!
            </div>
        </div>

        <div class="ai-input-area">
            <textarea id="ai-input"
                placeholder="Ask a coding question..."
                rows="2"></textarea>
            <button id="ai-send">➤</button>
        </div>
    </section>
`;

document.body.insertAdjacentHTML("beforeend", chatHTML);

const launcher = document.getElementById("ai-launcher");
const chatWindow = document.getElementById("ai-window");
const closeButton = document.getElementById("ai-close");
const messagesBox = document.getElementById("ai-messages");
const input = document.getElementById("ai-input");
const sendButton = document.getElementById("ai-send");

let conversation = [];
let sending = false;

launcher.addEventListener("click", () => {
    chatWindow.classList.add("ai-open");
});

closeButton.addEventListener("click", () => {
    chatWindow.classList.remove("ai-open");
});

function addMessage(text, type) {
    const message = document.createElement("div");

    message.className = "ai-message " +
        (type === "user" ? "ai-user" : "ai-bot");

    message.textContent = text;

    messagesBox.appendChild(message);
    messagesBox.scrollTop = messagesBox.scrollHeight;

    return message;
}

async function sendMessage() {
    const question = input.value.trim();

    if (!question || sending) return;

    if (question.length > 4000) {
        addMessage("Please keep your message under 4000 characters.", "bot");
        return;
    }

    sending = true;
    sendButton.disabled = true;

    addMessage(question, "user");
    input.value = "";

    conversation.push({
        role: "user",
        content: question
    });

    const loading = addMessage("Thinking...", "bot");

    try {
        const { data: sessionData, error: sessionError } =
            await supabaseClient.auth.getSession();

        if (sessionError) throw sessionError;

        if (!sessionData.session) {
            throw new Error("Please sign in before using the AI assistant.");
        }

        const { data, error } =
            await supabaseClient.functions.invoke("ai-chat", {
                body: {
                    messages: conversation.slice(-12)
                }
            });

        if (error) throw error;
        if (!data || !data.reply) {
            throw new Error(data?.error || "No answer received.");
        }

        loading.textContent = data.reply;

        conversation.push({
            role: "assistant",
            content: data.reply
        });

        conversation = conversation.slice(-12);

    } catch (error) {
        loading.textContent =
            "Sorry! " + (error.message || "Something went wrong.");

    } finally {
        sending = false;
        sendButton.disabled = false;
        input.focus();
    }
}

sendButton.addEventListener("click", sendMessage);

input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});
