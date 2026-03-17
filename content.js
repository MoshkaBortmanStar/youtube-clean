/*
  Вспомогательная функция: ждёт появления элемента в DOM.
  YouTube — это SPA (одностраничное приложение), элементы появляются
  не сразу, а через время. MutationObserver следит за изменениями в
  документе и вызывает callback как только нужный элемент появится.

  Helper function: waits for an element to appear in the DOM.
  YouTube is a SPA (single-page app), so elements don't exist immediately —
  they render later. MutationObserver watches the document for changes
  and fires the callback as soon as the target element appears.
*/
function waitFor(selector, callback) {
  const el = document.querySelector(selector);
  if (el) return callback(el);

  const observer = new MutationObserver(() => {
    const el = document.querySelector(selector);
    if (el) {
      observer.disconnect();
      callback(el);
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}


/*
  Основная функция: вставляет наш поисковый блок на главную страницу.
  Сначала проверяет что мы именно на главной ("/"), потом ждёт
  появления контейнера #primary и вставляет внутрь него наш блок
  с заголовком и строкой поиска.

  Main function: injects our search block onto the homepage.
  First checks that we're actually on the homepage ("/"), then waits
  for the #primary container to appear and prepends our block
  with a title and search input inside it.
*/
function injectSearchBlock() {
  const isHome =
    location.pathname === "/" || location.pathname === "/feed/subscriptions";

  if (!isHome) return;

  if (document.getElementById("yt-clean-search-box")) return;

  waitFor("ytd-browse[page-subtype='home'] #primary, ytd-browse #primary", (primary) => {
    const pageType = document.querySelector("ytd-browse[page-subtype='home']");
    if (!pageType) return;

    /*
      Создаём HTML-блок с заголовком и формой поиска.
      Все стили написаны inline, чтобы не зависеть от стилей YouTube.

      Create an HTML block with a title and search form.
      All styles are inline so they don't depend on YouTube's own styles.
    */
    const box = document.createElement("div");
    box.id = "yt-clean-search-box";
    box.innerHTML = `
      <div style="
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 60vh;
        font-family: 'Roboto', sans-serif;
      ">
        <div style="font-size: 32px; font-weight: bold; color: #ff0000; margin-bottom: 8px;">
          ▶ YouTube Clean
        </div>

        <!-- Подзаголовок / Subtitle -->
        <div style="font-size: 14px; color: #888; margin-bottom: 32px;">
          No recommendations here. Search yourself.
        </div>

        <!-- Строка поиска / Search bar -->
        <form id="yt-clean-form" style="display: flex; gap: 8px; width: 100%; max-width: 580px;">
          <input
            id="yt-clean-input"
            type="text"
            placeholder="What do you want to watch?"
            autofocus
            style="
              flex: 1;
              padding: 12px 16px;
              font-size: 16px;
              border: 1px solid #ccc;
              border-radius: 24px 0 0 24px;
              outline: none;
              background: #fff;
              color: #000;
            "
          />
          <button type="submit" style="
            padding: 12px 20px;
            background: #f1f1f1;
            border: 1px solid #ccc;
            border-left: none;
            border-radius: 0 24px 24px 0;
            cursor: pointer;
            font-size: 18px;
          ">🔍</button>
        </form>
      </div>
    `;

    primary.prepend(box);

    /*
      Обработчик отправки формы: берёт текст из поля, формирует
      ссылку на поиск YouTube и переходит по ней.

      Form submit handler: takes the text from the input, builds
      a YouTube search URL and navigates to it.
    */
    document.getElementById("yt-clean-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const query = document.getElementById("yt-clean-input").value.trim();
      if (query) {
        window.location.href = "/results?search_query=" + encodeURIComponent(query);
      }
    });
  });
}


/*
  Обёртка для вызова при каждой навигации.
  YouTube не перезагружает страницу при переходах — он меняет URL
  через History API. Поэтому нам нужно следить за сменой адреса
  и вручную запускать логику при каждом переходе.

  Wrapper called on every navigation.
  YouTube doesn't reload the page on navigation — it changes the URL
  via the History API. So we need to watch for URL changes
  and manually trigger our logic on every route change.
*/
function onNavigate() {
  injectSearchBlock();
}

let lastPath = location.pathname;
const navObserver = new MutationObserver(() => {
  if (location.pathname !== lastPath) {
    lastPath = location.pathname;
    setTimeout(onNavigate, 500);
  }
});
navObserver.observe(document.body, { childList: true, subtree: true });


/*
  Первый запуск с небольшой задержкой — даём YouTube время
  отрендерить начальную страницу перед тем как мы в неё вмешиваемся.

  First run with a small delay — gives YouTube time to render
  the initial page before we start modifying it.
*/
setTimeout(onNavigate, 800);
