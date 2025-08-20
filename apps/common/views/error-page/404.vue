<template>
  <div class="index-container">
    <div class="content">
      <h1 class="title">404</h1>
      <p class="description">Page Not Found</p>
      <router-link to="/" class="home-link">回到首页</router-link>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.index-container {
  display: flex;
  min-height: 100vh;
  width: 100%;
  align-items: center;
  justify-content: center;
  background-color: var(--fill-base);
}

.content {
  text-align: center;
}

.title {
  font-size: 6rem;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1;
}

.description {
  margin: 2rem 0;
  font-size: 1.25rem;
  color: var(--text-regular);
}

.home-link {
  margin-top: 2rem;
  border-radius: 0.375rem;
  background-color: var(--primary-color);
  padding: 1rem 2rem;
  color: var(--text-white);
  text-decoration: none;
  display: inline-block;
  transition: background-color 0.2s ease;

  &:hover {
    color: var(--primary-color);
    background-color: var(--primary-color-9);
  }
}
</style>
