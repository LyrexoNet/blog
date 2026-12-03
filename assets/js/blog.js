(function () {
  const root = document.documentElement;
  const toggle = document.getElementById("theme-toggle");

  const savedTheme = localStorage.getItem("theme");

  if (savedTheme === "light") {
    root.classList.add("light");
  }

  if (toggle) {
    toggle.addEventListener("click", () => {
      root.classList.toggle("light");

      localStorage.setItem(
        "theme",
        root.classList.contains("light") ? "light" : "dark"
      );
    });
  }

  const postsContainer = document.getElementById("posts");

  if (postsContainer) {
    loadPosts();
  }

  const article = document.getElementById("article");

  if (article) {
    loadArticle();
  }

  async function loadPosts() {
    try {
      const response = await fetch("posts/index.json");
      const posts = await response.json();

      if (!posts.length) {
        return;
      }

      postsContainer.innerHTML = "";

      posts
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .forEach(post => {
          const card = document.createElement("a");
          card.className = "post-card";
          card.href = `post.html?post=${encodeURIComponent(post.slug)}`;

          card.innerHTML = `
            <div class="post-meta">
              <span class="post-category">${escapeHTML(post.category || "POST")}</span>
              <span>${formatDate(post.date)}</span>
            </div>

            <h2>${escapeHTML(post.title)}</h2>

            ${
              post.description
                ? `<p class="post-description">${escapeHTML(post.description)}</p>`
                : ""
            }
          `;

          postsContainer.appendChild(card);
        });
    } catch (error) {
      console.error("Could not load posts:", error);
    }
  }

  async function loadArticle() {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("post");

    if (!slug) {
      article.innerHTML = `
        <a class="back" href="./">← Back to blog</a>
        <h1>Post not found</h1>
      `;
      return;
    }

    try {
      const response = await fetch(`posts/${encodeURIComponent(slug)}.md`);

      if (!response.ok) {
        throw new Error("Post not found");
      }

      const markdown = await response.text();
      const parsed = parseFrontMatter(markdown);

      document.title = `${parsed.data.title || "Post"} — Lyrexo`;

      article.innerHTML = `
        <a class="back" href="./">← Back to blog</a>

        <header class="article-header">
          <div class="post-meta">
            <span class="post-category">${escapeHTML(parsed.data.category || "POST")}</span>
            <span>${formatDate(parsed.data.date)}</span>
          </div>

          <h1>${escapeHTML(parsed.data.title || "Untitled")}</h1>

          ${
            parsed.data.description
              ? `<p class="article-description">${escapeHTML(parsed.data.description)}</p>`
              : ""
          }
        </header>

        <div class="article">
          ${marked.parse(parsed.content)}
        </div>
      `;
    } catch (error) {
      article.innerHTML = `
        <a class="back" href="./">← Back to blog</a>
        <h1>Post not found</h1>
        <p class="article-description">
          That post doesn't exist.
        </p>
      `;
    }
  }

  function parseFrontMatter(markdown) {
    const match = markdown.match(/^---\s*([\s\S]*?)\s*---\s*([\s\S]*)$/);

    if (!match) {
      return {
        data: {},
        content: markdown
      };
    }

    const data = {};

    match[1].split("\n").forEach(line => {
      const separator = line.indexOf(":");

      if (separator === -1) {
        return;
      }

      const key = line.slice(0, separator).trim();
      let value = line.slice(separator + 1).trim();

      value = value.replace(/^["']|["']$/g, "");

      data[key] = value;
    });

    return {
      data,
      content: match[2]
    };
  }

  function formatDate(date) {
    if (!date) {
      return "";
    }

    const parsed = new Date(`${date}T12:00:00`);

    return parsed.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }

  function escapeHTML(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
})();
