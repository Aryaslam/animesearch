$(function () {
  const API = "https://animesearch.aryasatyatridayaalam.workers.dev";
  const history = [];

  $("body").append(`
    <button id="chat-toggle" type="button">Chat</button>
    <div id="chat-box" hidden>
      <div id="chat-log"></div>
      <form id="chat-form">
        <input id="chat-input" placeholder="Ask about anime..." maxlength="500" autocomplete="off" aria-label="Message">
        <button type="submit">Send</button>
      </form>
    </div>`);

  const $log = $("#chat-log");
  const add = (cls, text) => {
    const $msg = $("<div>").addClass("msg " + cls).text(text).appendTo($log);
    $log.scrollTop($log[0].scrollHeight);
    return $msg;
  };

  const pageData = () =>
    $(".card").map(function () {
      const get = (s) => $(this).find(s).text().trim();
      return `${get(".card-title")} (${get(".card-category")}): ${get(".card-description").slice(0, 500)}`;
    }).get().join("\n");

  $("#chat-toggle").on("click", () => $("#chat-box").prop("hidden", (i, v) => !v));

  $("#chat-form").on("submit", function (e) {
    e.preventDefault();
    const $input = $("#chat-input");
    const $button = $(this).find("button");
    const text = $input.val().trim();
    if (!text || $button.prop("disabled")) return;

    $input.val("");
    $button.prop("disabled", true);
    add("user", text);
    history.push({ role: "user", text });
    const $wait = add("bot", "...");

    $.ajax({
      url: API,
      method: "POST",
      contentType: "application/json",
      data: JSON.stringify({ history: history.slice(-9), page: pageData() }),
    })
      .done((res) => {
        $wait.text(res.reply);
        history.push({ role: "model", text: res.reply });
      })
      .fail(() => {
        $wait.text("Request failed. Try again.");
        history.pop();
      })
      .always(() => {
        $button.prop("disabled", false);
        $log.scrollTop($log[0].scrollHeight);
      });
  });
});
