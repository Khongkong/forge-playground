<script setup>
import { onMounted, ref } from "vue";

import * as api from "./api.js";
import TodoForm from "./components/TodoForm.vue";
import TodoItem from "./components/TodoItem.vue";

const todos = ref([]);
const loading = ref(true);
const error = ref("");

/** Runs a call, then loads the list again. True when it worked. */
async function run(call) {
  try {
    await call();
    todos.value = await api.listTodos();
    error.value = "";
    return true;
  } catch (err) {
    error.value = err.message;
    return false;
  }
}

onMounted(async () => {
  await run(async () => {});
  loading.value = false;
});
</script>

<template>
  <main>
    <h1>Todos</h1>
    <TodoForm :add="(input) => run(() => api.addTodo(input))" />
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <p v-if="loading" class="empty">Loading…</p>
    <ul v-else-if="todos.length">
      <TodoItem
        v-for="todo in todos"
        :key="todo.id"
        :todo="todo"
        @change="(changes) => run(() => api.changeTodo(todo.id, changes))"
        @remove="run(() => api.removeTodo(todo.id))"
      />
    </ul>
    <p v-else-if="!error" class="empty">Nothing to do yet.</p>
  </main>
</template>
