/* ============================================
   童声同音公益网站 - 下载检测脚本
   ============================================ */

class DownloadDetector {
  constructor() {
    this.iosLink = 'https://apps.apple.com/app/id-placeholder'; // 替换为实际App Store链接
    this.androidLink = 'https://gitcode.com/tongshengtongyin/TSTY/releases/download/v2.0.4/app-release.apk'; // 替换为实际Google Play链接
    this.init();
  }

  init() {
    this.bindDownloadButtons();
    this.detectAndHighlight();
  }

  detectOS() {
    const userAgent = navigator.userAgent;
    if (/iPad|iPhone|iPod/.test(userAgent)) {
      return 'ios';
    } else if (/Android/.test(userAgent)) {
      return 'android';
    }
    return 'other';
  }

  handleDownload(platform) {
    const links = {
      ios: this.iosLink,
      android: this.androidLink
    };

    if (platform && links[platform]) {
      window.open(links[platform], '_blank', 'noopener,noreferrer');
    } else {
      this.showDownloadTip();
    }
  }

  showDownloadTip() {
    // 检查是否已有提示
    if (document.querySelector('.download-tip')) return;

    const tip = document.createElement('div');
    tip.className = 'download-tip';
    tip.innerHTML = `
      <div style="
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: white;
        padding: 2rem;
        border-radius: 12px;
        box-shadow: 0 8px 30px rgba(0,0,0,0.2);
        z-index: 2000;
        text-align: center;
        max-width: 320px;
      ">
        <p style="font-size: 1.1rem; margin-bottom: 1rem; color: #2D3436;">请使用手机扫描二维码下载APP</p>
        <div style="width: 160px; height: 160px; background: #f0f0f0; margin: 0 auto 1rem; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: #999;">
          二维码
        </div>
        <button onclick="this.closest('.download-tip').remove()" style="
          background: #FF6B35;
          color: white;
          border: none;
          padding: 8px 24px;
          border-radius: 20px;
          cursor: pointer;
          font-size: 0.9rem;
        ">关闭</button>
      </div>
      <div style="
        position: fixed;
        inset: 0;
        background: rgba(0,0,0,0.5);
        z-index: 1999;
      " onclick="this.closest('.download-tip').remove()"></div>
    `;
    document.body.appendChild(tip);
  }

  bindDownloadButtons() {
    document.querySelectorAll('.btn-download-ios').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleDownload('ios');
      });
    });

    document.querySelectorAll('.btn-download-android').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleDownload('android');
      });
    });

    document.querySelectorAll('.btn-download-auto').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const os = this.detectOS();
        this.handleDownload(os === 'other' ? null : os);
      });
    });
  }

  detectAndHighlight() {
    const os = this.detectOS();
    if (os === 'ios') {
      document.querySelectorAll('.btn-download-ios').forEach(btn => {
        btn.style.transform = 'scale(1.05)';
        btn.style.boxShadow = '0 6px 20px rgba(255,107,53,0.4)';
      });
    } else if (os === 'android') {
      document.querySelectorAll('.btn-download-android').forEach(btn => {
        btn.style.transform = 'scale(1.05)';
        btn.style.boxShadow = '0 6px 20px rgba(255,107,53,0.4)';
      });
    }
  }
}
