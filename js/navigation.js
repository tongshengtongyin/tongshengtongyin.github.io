/* ============================================
   童声同音公益网站 - 导航交互脚本
   ============================================ */

class Navigation {
  constructor() {
    this.header = document.querySelector('.header');
    this.mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    this.navList = document.querySelector('.nav-list');
    this.navigation = document.querySelector('.navigation');
    this.overlay = document.querySelector('.nav-overlay');
    this.init();
  }

  init() {
    this.bindEvents();
    this.setActiveLink();
  }

  bindEvents() {
    // 移动端菜单切换
    this.mobileMenuBtn?.addEventListener('click', () => {
      this.toggleMobileMenu();
    });

    // 遮罩点击关闭菜单
    this.overlay?.addEventListener('click', () => {
      this.closeMobileMenu();
    });

    // 滚动效果
    window.addEventListener('scroll', () => {
      this.handleScroll();
    }, { passive: true });

    // 点击导航链接后关闭移动端菜单
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        this.closeMobileMenu();
      });
    });

    // ESC键关闭菜单
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeMobileMenu();
      }
    });
  }

  toggleMobileMenu() {
    this.mobileMenuBtn?.classList.toggle('active');
    this.navigation?.classList.toggle('active');
    this.overlay?.classList.toggle('active');
    document.body.style.overflow = this.navigation?.classList.contains('active') ? 'hidden' : '';
  }

  closeMobileMenu() {
    this.mobileMenuBtn?.classList.remove('active');
    this.navigation?.classList.remove('active');
    this.overlay?.classList.remove('active');
    document.body.style.overflow = '';
  }

  handleScroll() {
    if (window.scrollY > 100) {
      this.header?.classList.add('scrolled');
    } else {
      this.header?.classList.remove('scrolled');
    }
  }

  setActiveLink() {
    const currentPath = window.location.pathname;
    const fileName = currentPath.split('/').pop() || 'index.html';
    const links = document.querySelectorAll('.nav-link');

    links.forEach(link => {
      const href = link.getAttribute('href');
      if (href === fileName || (fileName === '' && href === 'index.html')) {
        link.classList.add('active');
      }
    });
  }
}
