document.addEventListener("DOMContentLoaded", function () {
    const chatForm = document.getElementById("chat-form");
    const userInput = document.getElementById("user-input");
    const chatMessages = document.getElementById("chat-messages");
    const resetChatButton = document.getElementById("new-chat-button");
    const sendButton = document.querySelector(".bouton");
    const bandeau = document.querySelector(".empty-state");
    const loaderElement = document.getElementById("loader");
    const historyList = document.getElementById("history-list");

    let conversations = [];
    let currentConversationId = -1;

    const OLLAMA_API_URL = "http://localhost:11434/api/chat";

    let conversationHistory = [];

    sendButton.disabled = true;
    sendButton.style.backgroundColor = "#b3b3b3";
    sendButton.disabled = true;

    function appendMessage(sender, text) {
        const messageElement = document.createElement("div");
        messageElement.className = `message ${sender.toLowerCase()}-message`;

        const textElement = document.createElement("span");
        textElement.innerHTML = formatCodeBlocks(text);

        messageElement.appendChild(textElement);

        chatMessages.appendChild(messageElement);

        chatMessages.scrollTop = chatMessages.scrollHeight;

        if (bandeau) {
            bandeau.style.display = "none";
        }
    }

    function formatCodeBlocks(text) {
        const formattedText = text.replace(
            /```([a-z]*)\n([\s\S]*?)\n```/g,
            function (match, language, code) {
                return `<pre><code class="language-${language}">${escapeHTML(
                    code
                )}</code></pre>`;
            }
        );

        return formattedText.replace(/`([^`]+)`/g, "<code>$1</code>");
    }

    function escapeHTML(text) {
        return text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function saveConversationHistory() {

    if (conversationHistory.length === 0) return;

    const title = conversationHistory[0].content.substring(0, 30);

    conversations.push({
        title: title,
        messages: [...conversationHistory]
    });

    localStorage.setItem(
        "conversations",
        JSON.stringify(conversations)
    );

    renderHistory();
    }

    function loadConversationHistory() {
        console.log("Loading conversation history...");
        const savedHistory = localStorage.getItem("conversationHistory");

        if (savedHistory) {

            if (bandeau) {
                bandeau.style.display = "none";
            }

            conversationHistory = JSON.parse(savedHistory);

            chatMessages.innerHTML = "";

            conversationHistory.forEach((message) => {

                const sender =
                    message.role === "user"
                        ? "User"
                        : "Assistant";

                appendMessage(sender, message.content);
            });
        }
    }

    function resetConversation() {

        localStorage.removeItem("conversationHistory");

        conversationHistory = [];

        chatMessages.innerHTML = `
            <div class="empty-state">
                <div class="orb"></div>
                Comment puis-je vous aider aujourd'hui ?
            </div>
        `;

        if (bandeau) {
            bandeau.style.display = "flex";
        }
    }

    chatForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const userMessage = userInput.value.trim();

        if (!userMessage) return;

        appendMessage("User", userMessage);

        toggleLoaderVisibility(true);

        userInput.value = "";

        sendButton.disabled = true;
        sendButton.style.backgroundColor = "#b3b3b3";

        userInput.focus();

        try {

            conversationHistory.push({
                role: "user",
                content: userMessage,
            });



            const requestData = {
                model: "llama3.2:3b",
                messages: conversationHistory,
                stream: false,
            };

            const response = await fetch(OLLAMA_API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(requestData),
            });

            if (!response.ok) {
                throw new Error(`Erreur HTTP: ${response.status}`);
            }

            const data = await response.json();
            conversationHistory.push({
                role: "assistant",
                content: data.message.content,
            });

            appendMessage(
                "Assistant",
                data.message.content
            );

        } catch (error) {

            console.error(error);

            appendMessage(
                "Système",
                "Désolé, une erreur est survenue lors de la communication avec l'IA."
            );
        }finally {toggleLoaderVisibility(false);}
    });

    sendButton.disabled = true;

    function updateSendButton() {
    const hasText = userInput.value.trim().length > 0;

    sendButton.disabled = !hasText;

    // couleur dynamique sans casser ton CSS dark/light
    if (hasText) {
        sendButton.style.opacity = "1";
        sendButton.style.backgroundColor = "var(--button-send-bg)";
    } else {
        sendButton.style.opacity = "0.6";
        sendButton.style.backgroundColor = "#b3b3b3";
    }
}

// listener propre (UNE seule fois)
userInput.addEventListener("input", updateSendButton);

// état initial
updateSendButton();

    if (resetChatButton) {
        resetChatButton.addEventListener("click", resetConversation);
    }

    const savebutton = document.getElementById("save-chat-button");
    savebutton.addEventListener("click", function () {
        saveConversationHistory();
    });

    loadConversationHistory();

    function toggleLoaderVisibility(show) {
        if (loaderElement) {
            if (show) {
                loaderElement.classList.remove("loader-hidden");
            } else {

                loaderElement.classList.add("loader-hidden");
            }
        }
    }
    toggleLoaderVisibility(true);

    try {

    } catch (error) {
        console.error(error);

    } finally {
        toggleLoaderVisibility(false);
    }

   const themeButton = document.getElementById("change-mode");

function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("themePreference", theme);
}

function toggleTheme() {
    const currentTheme = localStorage.getItem("themePreference");

    // LIGHT = défaut → on part de là
    if (!currentTheme || currentTheme === "light") {
        applyTheme("dark");
    } else {
        applyTheme("light");
    }
}

// Initialisation au chargement de la page
(function initTheme() {
    const savedTheme = localStorage.getItem("themePreference");

    // si rien n’est sauvegardé LIGHT par défaut
    if (!savedTheme) {
        applyTheme("light");
    } else {
        applyTheme(savedTheme);
    }
})();

// Click sur ton bouton
if (themeButton) {
    themeButton.addEventListener("click", toggleTheme);
}
function renderHistory() {

    historyList.innerHTML = `
        <div class="history-title">
            Conversations
        </div>
    `;

    conversations.forEach((conversation, index) => {

        const item = document.createElement("div");

        item.classList.add("history-item");

        item.textContent = conversation.title;

        item.addEventListener("click", () => {

            conversationHistory = conversation.messages;

            chatMessages.innerHTML = "";

            conversation.messages.forEach((message) => {

                const sender =
                    message.role === "user"
                        ? "User"
                        : "Assistant";

                appendMessage(sender, message.content);
            });

            currentConversationId = index;
        });

        historyList.appendChild(item);
    });
}

function loadSavedConversations() {

    const saved = localStorage.getItem("conversations");

    if (saved) {

        conversations = JSON.parse(saved);

        renderHistory();
    }
}
loadSavedConversations();
});
