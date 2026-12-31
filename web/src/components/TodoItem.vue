<script setup>
import { nextTick, ref } from "vue";

import { MAX_TITLE_LENGTH } from "../../../shared/todo.js";

const props = defineProps({ todo: { type: Object, required: true } });
const emit = defineEmits(["change", "remove"]);

const editing = ref(false);
const draft = ref("");
const input = ref(null);

async function edit() {
  draft.value = props.todo.title;
  editing.value = true;
  await nextTick();
  input.value.focus();
}

function save() {
  // Enter also takes the focus away, which would save a second time.
  if (!editing.value) return;
  editing.value = false;
  const title = draft.value.trim();
  if (title && title !== props.todo.title) emit("change", { title });
}
</script>

<template>
  <li class="todo" :class="{ done: todo.done }">
    <input
      type="checkbox"
      :checked="todo.done"
      :aria-label="`Completed: ${todo.title}`"
      @change="emit('change', { done: $event.target.checked })"
    />
    <input
      v-if="editing"
      ref="input"
      v-model="draft"
      class="grow"
      aria-label="Edit title"
      :maxlength="MAX_TITLE_LENGTH"
      @keydown.enter="save"
      @keydown.esc="editing = false"
      @blur="save"
    />
    <span v-else class="title grow">{{ todo.title }}</span>
    <button v-if="!editing" :aria-label="`Edit ${todo.title}`" @click="edit">Edit</button>
    <button :aria-label="`Delete ${todo.title}`" @click="emit('remove')">Delete</button>
  </li>
</template>
