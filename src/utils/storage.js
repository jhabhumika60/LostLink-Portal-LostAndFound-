export function getUsers() {
  return JSON.parse(localStorage.getItem("users")) || [];
}

export function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

export function getItems() {
  return JSON.parse(localStorage.getItem("items")) || [];
}

export function saveItems(items) {
  localStorage.setItem("items", JSON.stringify(items));
}