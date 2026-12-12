(() => {
  const STORAGE_KEY = "todo-list.tasks";

  const form = document.getElementById("new-task");
  const input = document.getElementById("task-input");
  const list = document.getElementById("task-list");
  const empty = document.getElementById("empty");
  const summary = document.getElementById("summary");
  const clearDone = document.getElementById("clear-done");
  const filterButtons = document.querySelectorAll("[data-filter]");

  let filter = "all";
  let tasks = load();

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function render() {
    const visible = tasks.filter((t) =>
      filter === "active" ? !t.done : filter === "done" ? t.done : true
    );

    list.replaceChildren(
      ...visible.map((task) => {
        const li = document.createElement("li");
        li.className = "task" + (task.done ? " done" : "");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.done;
        checkbox.setAttribute("aria-label", "Mark complete");
        checkbox.addEventListener("change", () => {
          task.done = checkbox.checked;
          save();
          render();
        });

        const text = document.createElement("span");
        text.className = "text";
        text.textContent = task.text;

        const del = document.createElement("button");
        del.type = "button";
        del.className = "delete";
        del.textContent = "×";
        del.setAttribute("aria-label", `Delete "${task.text}"`);
        del.addEventListener("click", () => {
          tasks = tasks.filter((t) => t.id !== task.id);
          save();
          render();
        });

        li.append(checkbox, text, del);
        return li;
      })
    );

    const remaining = tasks.filter((t) => !t.done).length;
    summary.textContent = tasks.length
      ? `${remaining} of ${tasks.length} left`
      : "";
    empty.hidden = visible.length > 0;
    clearDone.hidden = !tasks.some((t) => t.done);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    tasks.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), text, done: false });
    input.value = "";
    save();
    render();
  });

  filterButtons.forEach((btn) =>
    btn.addEventListener("click", () => {
      filter = btn.dataset.filter;
      filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      render();
    })
  );

  clearDone.addEventListener("click", () => {
    tasks = tasks.filter((t) => !t.done);
    save();
    render();
  });

  render();
})();
