// nav.js — build header navigation based on current page and login state
(function () {
  function buildNav() {
    const navUl = document.querySelector('.header-content nav ul')
    if (!navUl) return

    const path = window.location.pathname
    const page = path.substring(path.lastIndexOf('/') + 1).toLowerCase()
    const isLoggedIn = sessionStorage.getItem('isLoggedIn') === 'true'

    // clear existing
    navUl.innerHTML = ''

    // always show Home
    navUl.appendChild(makeLi('Home', 'index.html'))

    if (page === 'login.html' || page === 'login') {
      navUl.appendChild(makeLi('Register', 'register.html'))
    } else if (page === 'register.html' || page === 'register') {
      navUl.appendChild(makeLi('Login', 'login.html'))
    } else {
      // other pages
      if (!isLoggedIn) {
        navUl.appendChild(makeLi('Register', 'register.html'))
        navUl.appendChild(makeLi('Login', 'login.html'))
      }
    }

    // show logout if logged in
    if (isLoggedIn) {
      const li = document.createElement('li')
      const a = document.createElement('a')
      a.href = '#'
      a.textContent = 'Logout'
      a.addEventListener('click', (e) => {
        e.preventDefault()
        sessionStorage.removeItem('isLoggedIn')
        sessionStorage.removeItem('username')

        fetch('php/logout.php', { method: 'POST' })
            .then(() => window.location.href = 'index.html');
      })
      li.appendChild(a)
      navUl.appendChild(li)
    }
  }

  function makeLi(text, href) {
    const li = document.createElement('li')
    const a = document.createElement('a')
    a.href = href
    a.textContent = text
    li.appendChild(a)
    return li
  }

  document.addEventListener('DOMContentLoaded', buildNav)

  // Intercept clicks on .php and .js links and route to 404.html
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a')
    if (!a || !a.href) return
    try {
      const url = new URL(a.href, window.location.href)
      const pathname = url.pathname.toLowerCase()
      if (pathname.endsWith('.php') || pathname.endsWith('.js')) {
        e.preventDefault()
        window.location.href = '404.html'
      }
    } catch (_) {
      // ignore URL parsing errors
    }
  }, true)
})()
