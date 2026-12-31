/** Calls to the server. Every failure is an Error whose message can be shown. */

async function request(method, path = "", body) {
  let response;
  try {
    response = await fetch(`/api/todos${path}`, {
      method,
      headers: { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("The server cannot be reached");
  }
  if (response.status === 204) {
    return null;
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error ?? "Something went wrong");
  }
  return data;
}

export const listTodos = () => request("GET");
export const addTodo = (input) => request("POST", "", input);
export const changeTodo = (id, changes) => request("PATCH", `/${id}`, changes);
export const removeTodo = (id) => request("DELETE", `/${id}`);
export const clearCompleted = () => request("DELETE", "/completed");
