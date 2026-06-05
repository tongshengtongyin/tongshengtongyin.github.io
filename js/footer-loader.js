/* ============================================
   童声同音 - Footer加载器
   ============================================ */

(function() {
  const footerHTML = `
  <footer class="footer">
    <div class="footer-container">
      <div class="footer-content">
        <div class="footer-section">
          <h3>关于我们</h3>
          <p>童声同音是一个致力于推广普通话教育、助力乡村振兴的公益项目。科技赋能教育，声音连接未来。</p>
        </div>
        <div class="footer-section">
          <h3>联系方式</h3>
          <p><img src="assets/icons/icon_email.svg" alt="">contact@tsty.org</p>
          <p><img src="assets/icons/icon_phone.svg" alt="">400-888-0000</p>
          <p><img src="assets/icons/icon_location.svg" alt="">中国 · 凉山</p>
        </div>
        <div class="footer-section">
          <h3>关注我们</h3>
          <div class="social-links">
            <a href="#" class="social-link" aria-label="微信" rel="noopener noreferrer"><img src="assets/icons/icon_wechat.svg" alt="微信"></a>
            <a href="#" class="social-link" aria-label="微博" rel="noopener noreferrer"><img src="assets/icons/icon_sing.svg" alt="微博"></a>
            <a href="#" class="social-link" aria-label="抖音" rel="noopener noreferrer"><img src="assets/icons/icon_tiktok.svg" alt="抖音"></a>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <p>&copy; 2024 童声同音. All rights reserved. 用科技传递温暖</p>
      </div>
    </div>
  </footer>
  `;

  document.addEventListener('DOMContentLoaded', function() {
    const placeholder = document.getElementById('footer-placeholder');
    if (placeholder) {
      placeholder.innerHTML = footerHTML;
    }
  });
})();
