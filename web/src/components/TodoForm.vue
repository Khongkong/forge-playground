<script setup>
import { ref } from "vue";

import { MAX_TITLE_LENGTH, PRIORITIES } from "../../../shared/todo.js";

const props = defineProps({ add: { type: Function, required: true } });

const title = ref("");
const priority = ref("normal");
const dueDate = ref("");
const saving = ref(false);

async function submit() {
  if (saving.value) return;
  saving.value = true;
  // Kept when it fails, so nothing has to be typed again.
  if (await props.add({ title: title.value, priority: priority.value, dueDate: dueDate.value })) {
    title.value = "";
    priority.value = "normal";
    dueDate.value = "";
  }
  saving.value = false;
}
</script>

<template>
  <form class="form" @submit.prevent="submit">
    <input
      v-model="title"
      class="grow"
      aria-label="Title"
      placeholder="What needs to be done?"
      required
      :maxlength="MAX_TITLE_LENGTH"
    />
    <select v-model="priority" aria-label="Priority">
      <option v-for="name in PRIORITIES" :key="name">{{ name }}</option>
    </select>
    <input v-model="dueDate" type="date" aria-label="Due date" />
    <button class="primary" :disabled="saving">Add</button>
  </form>
</template>
