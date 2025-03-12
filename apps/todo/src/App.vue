<template>
  <div class="todo">
    <h1>Todo List</h1>
    <div class="input-group">
      <Input
        v-model="newTodo"
        placeholder="Enter a new todo"
        @keyup.enter="addTodo"
      />
      <Button type="primary" @click="addTodo">Add</Button>
    </div>
    <ul class="todo-list">
      <li v-for="todo in todos" :key="todo.id">
        <span :class="{ completed: todo.completed }">{{ todo.text }}</span>
        <div class="actions">
          <Button size="small" @click="toggleTodo(todo)">
            {{ todo.completed ? 'Undo' : 'Complete' }}
          </Button>
          <Button type="danger" size="small" @click="removeTodo(todo)">
            Delete
          </Button>
        </div>
      </li>
    </ul>
    <h1 class="text-3xl font-bold text-(--text-primary) underline">
      Hello world!
    </h1>
    <div class="ww">
      <div class="bb">123</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// 导入组件，支持点击跳转到源代码
import { Button, Input } from '@monorepo/ui'

interface Todo {
  id: number
  text: string
  completed: boolean
}

const newTodo = ref('')
const todos = ref<Todo[]>([])

const addTodo = () => {
  if (newTodo.value.trim()) {
    todos.value.push({
      id: Date.now(),
      text: newTodo.value,
      completed: false,
    })
    newTodo.value = ''
  }
}

const toggleTodo = (todo: Todo) => {
  todo.completed = !todo.completed
}

const removeTodo = (todo: Todo) => {
  todos.value = todos.value.filter((t) => t.id !== todo.id)
}
</script>

<style scoped lang="scss">
.ww {
  .bb {
    color: red;
  }
}
.todo {
  max-width: 500px;
  margin: 20px auto;
  padding: 20px;
}

.input-group {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.todo-list {
  list-style: none;
  padding: 0;
}

.todo-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  margin-bottom: 10px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
}

.completed {
  text-decoration: line-through;
  color: #909399;
}

.actions {
  display: flex;
  gap: 10px;
}

h1 {
  text-align: center;
  margin-bottom: 20px;
}
</style>
