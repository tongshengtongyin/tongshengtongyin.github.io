/* ============================================
   童声同音公益网站 - 主脚本
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  // 初始化导航
  const navigation = new Navigation();

  // 初始化动画
  const animation = new Animation();

  // 初始化下载检测（仅在包含下载按钮的页面）
  if (document.querySelector('.btn-download-ios') || document.querySelector('.btn-download-android') || document.querySelector('.btn-download-auto')) {
    const downloadDetector = new DownloadDetector();
  }

  // 回到顶部按钮
  const backToTop = document.querySelector('.back-to-top');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 500) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    }, { passive: true });

    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // FAQ手风琴交互
  document.querySelectorAll('.faq-question').forEach(question => {
    question.addEventListener('click', () => {
      const item = question.closest('.faq-item');
      const isActive = item.classList.contains('active');

      // 关闭同组其他项
      item.parentElement.querySelectorAll('.faq-item').forEach(other => {
        other.classList.remove('active');
      });

      if (!isActive) {
        item.classList.add('active');
      }
    });
  });

  // 图片懒加载（原生loading="lazy"的降级）
  if (!('loading' in HTMLImageElement.prototype)) {
    const lazyImages = document.querySelectorAll('img[loading="lazy"]');
    if (lazyImages.length > 0 && 'IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            if (img.dataset.src) {
              img.src = img.dataset.src;
            }
            imageObserver.unobserve(img);
          }
        });
      });
      lazyImages.forEach(img => imageObserver.observe(img));
    }
  }
});
