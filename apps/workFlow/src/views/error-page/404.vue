<template>
  <div
    class="flex min-h-screen w-full items-center justify-center bg-gray-100 dark:bg-gray-900"
  >
    <div class="text-center">
      <h1 class="text-8xl font-bold text-slate-950 dark:text-white">404</h1>
      <p class="m-8 text-xl text-gray-600 dark:text-gray-300">Page Not Found</p>
      <router-link
        to="/"
        class="mt-8 rounded bg-blue-500 px-8 py-4 text-white dark:bg-blue-700"
      >
        回到首页
      </router-link>
    </div>
  </div>
</template>
