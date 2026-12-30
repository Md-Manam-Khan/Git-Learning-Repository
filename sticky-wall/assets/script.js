const API = "https://dummyjson.com/todos";
let todos = [];
let currentFilter = "all";
let searchText = "";
const grid = document.querySelector("#grid");
const plus = document.querySelector("#plus");
const statusText = document.querySelector("#status");
const errorBox = document.querySelector("#error");
const dialog = document.querySelector("#dialog");
const form = document.querySelector("#form");
const input = document.querySelector("#text");
const formError = document.querySelector("#form-error");
const addButton = document.querySelector("#add");
async function request(url, method = "GET", body)
{
  const response = await fetch(url,
  {
    method: method,
    headers:
    {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });
  if (!response.ok)
  {
    throw new Error(`server replied ${response.status}`);
  }
  return response.json();
}
async function loadTodos()
{
  statusText.textContent = "Loading…";
  try
  {
    const data = await request(`${API}?limit=11`);
    todos = data.todos.concat(todos);
    render();
  }
  catch (error)
  {
    statusText.textContent = "";
    errorBox.textContent = `Could not load: ${error.message}`;
  }
}
async function addTodo(text)
{
  if (text === "")
  {
    formError.textContent = "Type something first.";
    return;
  }
  addButton.disabled = true;
  try
  {
    const saved = await request(`${API}/add`, "POST",
    {
      todo: text,
      completed: false,
      userId: 5
    });
    saved.id = Date.now();
    saved.isLocal = true;
    todos.push(saved);
    dialog.close();
    render();
  }
  catch (error)
  {
    formError.textContent = `Could not add: ${error.message}`;
  }
  addButton.disabled = false;
}
async function toggleTodo(todo)
{
  errorBox.textContent = "";
  try
  {
    if (!todo.isLocal)
    {
      await request(`${API}/${todo.id}`, "PUT",
      {
        completed: !todo.completed
      });
    }
    todo.completed = !todo.completed;
    render();
  }
  catch (error)
  {
    errorBox.textContent = `Could not update: ${error.message}`;
  }
}
async function deleteTodo(todo)
{
  errorBox.textContent = "";
  try
  {
    if (!todo.isLocal)
    {
      await request(`${API}/${todo.id}`, "DELETE");
    }
    todos = todos.filter((item) => item !== todo);
    render();
  }
  catch (error)
  {
    errorBox.textContent = `Could not delete: ${error.message}`;
  }
}
function getVisibleTodos()
{
  return todos.filter((todo) =>
  {
    const status = todo.completed ? "completed" : "pending";
    const matchesFilter = currentFilter === "all" || currentFilter === status;
    return matchesFilter && todo.todo.toLowerCase().includes(searchText);
  });
}
function create(tag, text, parent)
{
  const element = document.createElement(tag);
  element.textContent = text;
  parent.append(element);
  return element;
}
function render()
{
  grid.querySelectorAll(".note").forEach((note) => note.remove());
  const visible = getVisibleTodos();
  visible.forEach((todo) =>
  {
    const note = document.createElement("article");
    note.className = todo.completed ? "note done" : "note";
    create("h2", todo.todo, note);
    create("p", `User ${todo.userId}`, note);
    create("p", todo.completed ? "Completed" : "Pending", note);
    const actions = create("div", "", note);
    actions.className = "actions";
    create("button", todo.completed ? "Undo" : "Done", actions).onclick = () => toggleTodo(todo);
    create("button", "Delete", actions).onclick = () => deleteTodo(todo);
    plus.before(note);
  });
  const done = todos.filter((todo) => todo.completed).length;
  document.querySelector("#count-all").textContent = todos.length;
  document.querySelector("#count-pending").textContent = todos.length - done;
  document.querySelector("#count-completed").textContent = done;
  statusText.textContent = visible.length === 0 ? "No notes found" : "";
}
document.querySelectorAll(".filter").forEach((button) =>
{
  button.onclick = () =>
  {
    document.querySelector(".selected").classList.remove("selected");
    button.classList.add("selected");
    currentFilter = button.dataset.filter;
    render();
  };
});
document.querySelector("#search").oninput = (event) =>
{
  searchText = event.target.value.trim().toLowerCase();
  render();
};
plus.onclick = () =>
{
  form.reset();
  formError.textContent = "";
  dialog.showModal();
};
document.querySelector("#cancel").onclick = () => dialog.close();
form.onsubmit = (event) =>
{
  event.preventDefault();
  addTodo(input.value.trim());
};
loadTodos();
