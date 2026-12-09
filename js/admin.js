/* Seller inbox. The server stores authentication in an HttpOnly cookie,
   so the password is never saved in the browser. */
(function () {
  const login = document.getElementById("login");
  const inbox = document.getElementById("inbox");
  const list = document.getElementById("msg-list");
  const count = document.getElementById("inbox-count");
  const err = document.getElementById("login-err");

  /* Send JSON requests and surface API error messages to the caller. */
  const api = (url, options) => fetch(
    url,
    Object.assign(
      { credentials: "same-origin" },
      options,
      { headers: { "Content-Type": "application/json" } }
    )
  ).then(async response => {
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw Object.assign(new Error(data.error || "Request failed."), {
        status: response.status
      });
    }
    return data;
  });

  function showInbox(isOpen) {
    login.hidden = isOpen;
    inbox.hidden = !isOpen;
  }

  /* Build an escaped inbox card with safe reply links and message actions. */
  function messageCard(message) {
    const phoneDigits = (message.phone || "").replace(/\D/g, "");
    const unreadBadge = message.read ? "" : ' <span class="stock in">New</span>';
    const whatsappLink = phoneDigits
      ? '<a class="btn btn-ghost" target="_blank" rel="noopener noreferrer" href="https://wa.me/' +
        phoneDigits + '">Reply on WhatsApp</a>'
      : "";

    return '<article class="glass msg' + (message.read ? "" : " unread") +
      '" data-id="' + esc(message.id) + '">' +
      '<div class="msg-top"><h3>' + esc(message.name) + unreadBadge + "</h3>" +
        '<time class="muted small">' +
          esc(new Date(message.createdAt).toLocaleString()) +
        "</time>" +
      "</div>" +
      '<p class="msg-body">' + esc(message.message) + "</p>" +
      '<p class="small muted"><a href="mailto:' + esc(message.email) + '">' +
        esc(message.email) + "</a>" +
        (message.phone
          ? '<br><a href="tel:' + esc(message.phone) + '">' +
            esc(message.phone) + "</a>"
          : "") +
      "</p>" +
      '<div class="btn-row">' +
        '<a class="btn btn-primary" href="mailto:' + esc(message.email) +
          "?subject=" + encodeURIComponent("Re: your message to " + CONFIG.name) +
          '">Reply by email</a>' +
        whatsappLink +
        '<button class="btn btn-ghost" type="button" data-act="read">' +
          (message.read ? "Mark as unread" : "Mark as read") +
        "</button>" +
        '<button class="btn btn-ghost" type="button" data-act="del">Delete</button>' +
      "</div>" +
    "</article>";
  }

  function renderMessages(messages) {
    const unreadCount = messages.filter(message => !message.read).length;
    count.textContent = messages.length +
      (messages.length === 1 ? " message" : " messages") +
      ", " + unreadCount + " unread";

    list.innerHTML = messages.length
      ? messages.map(messageCard).join("")
      : '<div class="glass empty"><p>No messages yet. New messages from the contact form appear here.</p></div>';
  }

  /* Reload the inbox, retaining the login form when the session is invalid. */
  async function refresh(quiet) {
    try {
      renderMessages(await api("/api/messages"));
      showInbox(true);
    } catch (error) {
      if ([401, 503].includes(error.status)) {
        showInbox(false);
        if (!quiet) {
          err.textContent = error.message === "Please log in."
            ? "Your session ended. Please log in again."
            : error.message;
        }
      } else {
        count.textContent = "Could not reach the server. " + error.message;
      }
    }
  }

  /* Log in without persisting the password in page state. */
  login.addEventListener("submit", async event => {
    event.preventDefault();
    err.textContent = "";

    const field = document.getElementById("pw");
    try {
      await api("/api/login", {
        method: "POST",
        body: JSON.stringify({ password: field.value })
      });
      field.value = "";
      refresh();
    } catch (error) {
      err.textContent = error.status ? error.message : "Could not reach the server.";
      field.value = "";
    }
  });

  /* Delegate mark-read and delete actions from the message list. */
  list.addEventListener("click", async event => {
    const button = event.target.closest("[data-act]");
    if (!button) return;

    const card = button.closest(".msg");
    const id = card.dataset.id;
    try {
      if (button.dataset.act === "del") {
        if (!confirm("Delete this message? This cannot be undone.")) return;
        await api("/api/messages/" + id, { method: "DELETE" });
      } else {
        await api("/api/messages/" + id, {
          method: "PATCH",
          body: JSON.stringify({ read: card.classList.contains("unread") })
        });
      }
      refresh();
    } catch (error) {
      if (error.status === 401) refresh();
      else count.textContent = error.message;
    }
  });

  /* Keep the inbox current and clear the session when the seller logs out. */
  document.getElementById("refresh").addEventListener("click", () => refresh());
  document.getElementById("logout").addEventListener("click", async () => {
    try {
      await api("/api/logout", { method: "POST" });
    } catch (error) {
      // Logging out locally is still useful if the server is temporarily unreachable.
    }
    showInbox(false);
  });

  setInterval(() => {
    if (!inbox.hidden) refresh(true);
  }, 30000);

  refresh(true);
})();
