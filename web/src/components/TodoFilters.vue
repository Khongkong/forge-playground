<script setup>
import { FILTERS } from "../view.js";

defineProps({ counts: { type: Object, required: true } });
const filter = defineModel("filter", { type: String, required: true });
const search = defineModel("search", { type: String, required: true });
</script>

<template>
  <div class="filters">
    <button
      v-for="name in FILTERS"
      :key="name"
      :aria-pressed="filter === name"
      @click="filter = name"
    >
      {{ name }} ({{ counts[name] }})
    </button>
    <input v-model="search" class="grow" type="search" aria-label="Search" placeholder="Search" />
  </div>
</template>
