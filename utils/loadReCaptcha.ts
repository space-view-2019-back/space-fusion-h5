export const removeRecaptchaScript = () => {
  // 查找所有 reCAPTCHA 脚本标签（匹配站点密钥或 URL）
  const scripts = document.querySelectorAll(
    'script[src*="recaptcha.net/recaptcha/api.js"]'
  )
  scripts.forEach((script) => script.remove())

  // 可选：清理全局对象（防止残留）
  // @ts-ignore
  if (window.grecaptcha) delete window.grecaptcha
}
