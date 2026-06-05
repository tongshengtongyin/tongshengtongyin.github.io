/* ============================================
   童声同音公益网站 - 动画交互脚本
   ============================================ */

class Animation {
  constructor() {
    this.init();
  }

  init() {
    this.setupIntersectionObserver();
    this.setupCountAnimation();
  }

  setupIntersectionObserver() {
    if (!('IntersectionObserver' in window)) {
      // 降级方案：直接显示所有元素
      document.querySelectorAll('.animate-on-scroll').forEach(el => {
        el.classList.add('animate-in');
      });
      return;
    }

    const options = {
      root: null,
      rootMargin: '0px 0px -50px 0px',
      threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
          observer.unobserve(entry.target);
        }
      });
    }, options);

    document.querySelectorAll('.animate-on-scroll').forEach(el => {
      observer.observe(el);
    });
  }

  setupCountAnimation() {
    if (!('IntersectionObserver' in window)) {
      // 降级：直接显示数字
      document.querySelectorAll('[data-count]').forEach(el => {
        el.textContent = el.getAttribute('data-count');
      });
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    document.querySelectorAll('[data-count]').forEach(el => {
      observer.observe(el);
    });
  }

  animateCount(element) {
    const target = parseInt(element.getAttribute('data-count'), 10);
    const suffix = element.getAttribute('data-suffix') || '';
    const duration = 2000;
    const startTime = performance.now();

    const update = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutQuart缓动
      const eased = 1 - Math.pow(1 - progress, 4);
      const current = Math.floor(eased * target);

      element.textContent = current + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        element.textContent = target + suffix;
      }
    };

    requestAnimationFrame(update);
  }
}
