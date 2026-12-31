<script setup>
import { computed, onMounted, ref } from "vue";

import * as api from "./api.js";
import TodoFilters from "./components/TodoFilters.vue";
import TodoForm from "./components/TodoForm.vue";
import TodoItem from "./components/TodoItem.vue";
import { countTodos, visibleTodos } from "./view.js";

const todos = ref([]);
const loading = ref(true);
const error = ref("");
const filter = ref("all");
const search = ref("");

const counts = computed(() => countTodos(todos.value));
const shown = computed(() =>
  visibleTodos(todos.value, { filter: filter.value, search: search.value }),
);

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
    <TodoFilters v-model:filter="filter" v-model:search="search" :counts="counts" />
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <p v-if="loading" class="empty">Loading…</p>
    <ul v-else-if="shown.length">
      <TodoItem
        v-for="todo in shown"
        :key="todo.id"
        :todo="todo"
        @change="(changes) => run(() => api.changeTodo(todo.id, changes))"
        @remove="run(() => api.removeTodo(todo.id))"
      />
    </ul>
    <p v-else-if="!error" class="empty">
      {{ todos.length ? "No todo matches." : "Nothing to do yet." }}
    </p>
    <button v-if="counts.completed" @click="run(api.clearCompleted)">Clear completed</button>
  </main>
</template>
