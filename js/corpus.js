/* ============================================
   语料收集页面 - 交互脚本
   两个模块：上传语音 / 在线录制语音
   统一序号分配：从已收集数量+1开始，上传行在前、录制行在后，连续不重复
   提交字段名: voice_{序号}_1（普通话）/ voice_{序号}_2（民族语言）
   后端按 {序号}-{槽位} 自动重命名
   ============================================ */

// 后端 API 地址：同源部署（通过 baked 后端访问网站）时用相对路径即可
const CORPUS_API_URL = 'http://123.207.116.44:5000/api/corpus';
const CORPUS_COUNT_URL = 'http://123.207.116.44:5000/api/count';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('corpus-form');
  const uploadRowsEl = document.getElementById('upload-rows');
  const recordRowsEl = document.getElementById('record-rows');
  const addUploadBtn = document.getElementById('add-row');
  const addRecordBtn = document.getElementById('add-record-row');
  const modal = document.getElementById('thank-you-modal');
  const modalClose = document.getElementById('thank-you-close');
  const consentCheckbox = document.getElementById('consent');
  const submitUploadBtn = document.getElementById('submit-upload');
  const submitRecordBtn = document.getElementById('submit-record');

  // 页面加载时已收集的行数，序号从 totalRows + 1 开始分配
  let baseSeq = 1;
  // 每行: { seq, mandarin: File|null, ethnic: File|null }
  let uploadRows = [];
  let recordRows = [];
  // 当前进行中的录制: { recorder, rows, rowIdx, slotKey, elapsed, timerId }
  let activeRecording = null;
  // 本次提交的模块类型（由点击的提交按钮决定）
  let pendingKind = 'upload';

  function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1024 / 1024).toFixed(1) + ' MB';
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  // ---- 序号初始化与分配 ----
  async function initSequence() {
    try {
      const res = await fetch(CORPUS_COUNT_URL);
      const data = await res.json();
      if (data.success) baseSeq = (data.totalRows || 0) + 1;
    } catch (_) {
      baseSeq = 1; // 后端不可用时从 1 开始
    }
    if (uploadRows.length === 0) uploadRows.push(newRow());
    if (recordRows.length === 0) recordRows.push(newRow());
    renumberAll();
    renderAll();
  }

  function newRow() {
    return { seq: 0, mandarin: null, ethnic: null };
  }

  // 统一连续编号：上传行在前，录制行在后，保证序号不重复不间断
  function renumberAll() {
    let seq = baseSeq;
    uploadRows.forEach(r => { r.seq = seq++; });
    recordRows.forEach(r => { r.seq = seq++; });
  }

  function addUploadRow() {
    if (activeRecording) return;
    uploadRows.push(newRow());
    renumberAll();
    renderAll();
  }

  function addRecordRow() {
    if (activeRecording) return;
    recordRows.push(newRow());
    renumberAll();
    renderAll();
  }

  function removeRow(kind, idx) {
    if (activeRecording) return; // 录制中禁止删行，避免索引错乱
    const list = kind === 'record' ? recordRows : uploadRows;
    list.splice(idx, 1);
    if (list.length === 0) list.push(newRow());
    renumberAll();
    renderAll();
  }

  // ---- 文件选择（上传模块） ----
  function pickFile(idx, slotKey) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'audio/*';
    input.onchange = () => {
      const file = input.files && input.files[0];
      if (file) {
        uploadRows[idx][slotKey] = file;
        renderAll();
      }
    };
    input.click();
  }

  // ---- 在线录制（录制模块） ----
  function pickMime() {
    if (!window.MediaRecorder) return '';
    const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
    return candidates.find(t => MediaRecorder.isTypeSupported(t)) || '';
  }

  async function toggleRecord(rowIdx, slotKey) {
    // 再次点击正在录制的格子 = 停止
    if (activeRecording &&
        activeRecording.rows === recordRows &&
        activeRecording.rowIdx === rowIdx &&
        activeRecording.slotKey === slotKey) {
      activeRecording.recorder.stop();
      return;
    }
    if (activeRecording) return; // 其他录制进行中（按钮已禁用，双保险）

    if (!navigator.mediaDevices || !window.MediaRecorder) {
      alert('当前浏览器不支持在线录音，请使用 Chrome / Edge / Firefox，或改用上方文件上传方式');
      return;
    }

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (_) {
      alert('无法访问麦克风，请在浏览器中允许使用麦克风后重试');
      return;
    }

    const mimeType = pickMime();
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    const chunks = [];

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      stream.getTracks().forEach(t => t.stop());
      clearInterval(activeRecording.timerId);
      const rec = activeRecording;
      activeRecording = null;

      const type = (recorder.mimeType || mimeType || 'audio/webm').split(';')[0];
      const ext = type.includes('mp4') ? 'm4a' : 'webm';
      const label = rec.slotKey === 'mandarin' ? '普通话' : '民族语言';
      const blob = new Blob(chunks, { type });
      const file = new File([blob], `${label}录音-${rec.rows[rec.rowIdx].seq}.${ext}`, { type });
      file.recordedDuration = rec.elapsed;

      rec.rows[rec.rowIdx][rec.slotKey] = file;
      renderAll();
    };

    recorder.start();
    activeRecording = { recorder, rows: recordRows, rowIdx, slotKey, elapsed: 0, timerId: 0 };
    activeRecording.timerId = setInterval(() => {
      if (!activeRecording) return;
      activeRecording.elapsed += 0.5;
      const timeEl = recordRowsEl.querySelector(
        `.rec-timer[data-idx="${activeRecording.rowIdx}"][data-slot="${activeRecording.slotKey}"]`
      );
      if (timeEl) timeEl.textContent = formatTime(activeRecording.elapsed);
    }, 500);
    renderAll();
  }

  // ---- 渲染 ----
  function fileCellText(file) {
    if (!file) return '未选择文件';
    const dur = file.recordedDuration ? `，时长 ${formatTime(file.recordedDuration)}` : '';
    return `${file.name}（${formatFileSize(file.size)}${dur}）`;
  }

  function renderAll() {
    renderUploadRows();
    renderRecordRows();
  }

  function renderUploadRows() {
    uploadRowsEl.innerHTML = '';
    const locked = !!activeRecording;

    uploadRows.forEach((row, idx) => {
      const rowEl = document.createElement('div');
      rowEl.className = 'upload-row';
      rowEl.innerHTML = `
        <div class="row-cell seq-cell">
          <span class="cell-label">序号</span>
          <input type="text" value="${row.seq}" readonly title="序号由系统自动分配">
        </div>
        <div class="row-cell file-cell">
          <span class="cell-label">普通话语音</span>
          <button type="button" class="pick-btn ${row.mandarin ? 'picked' : ''}" data-idx="${idx}" data-slot="mandarin" ${locked ? 'disabled' : ''}>${row.mandarin ? '重新选择' : '选择文件'}</button>
          <span class="picked-name ${row.mandarin ? 'has-file' : ''}" title="${row.mandarin ? row.mandarin.name : ''}">${fileCellText(row.mandarin)}</span>
        </div>
        <div class="row-cell file-cell">
          <span class="cell-label">民族语言语音</span>
          <button type="button" class="pick-btn ${row.ethnic ? 'picked' : ''}" data-idx="${idx}" data-slot="ethnic" ${locked ? 'disabled' : ''}>${row.ethnic ? '重新选择' : '选择文件'}</button>
          <span class="picked-name ${row.ethnic ? 'has-file' : ''}" title="${row.ethnic ? row.ethnic.name : ''}">${fileCellText(row.ethnic)}</span>
        </div>
        <div class="row-cell action-cell">
          <button type="button" class="row-remove" data-kind="upload" data-idx="${idx}" ${locked ? 'disabled' : ''} aria-label="删除此行">删除</button>
        </div>
      `;
      uploadRowsEl.appendChild(rowEl);
    });

    uploadRowsEl.querySelectorAll('.pick-btn').forEach(btn => {
      btn.addEventListener('click', () => pickFile(parseInt(btn.dataset.idx, 10), btn.dataset.slot));
    });
    uploadRowsEl.querySelectorAll('.row-remove').forEach(btn => {
      btn.addEventListener('click', () => removeRow(btn.dataset.kind, parseInt(btn.dataset.idx, 10)));
    });
  }

  function renderRecordRows() {
    recordRowsEl.innerHTML = '';
    const locked = !!activeRecording;

    recordRows.forEach((row, idx) => {
      const recThis = activeRecording && activeRecording.rows === recordRows && activeRecording.rowIdx === idx;
      const mandRec = recThis && activeRecording.slotKey === 'mandarin';
      const ethRec = recThis && activeRecording.slotKey === 'ethnic';

      const cell = (slotKey, label, recNow, file) => {
        if (recNow) {
          return `
            <span class="cell-label">${label}</span>
            <button type="button" class="record-btn recording" data-idx="${idx}" data-slot="${slotKey}">停止录制</button>
            <span class="rec-timer" data-idx="${idx}" data-slot="${slotKey}">00:00</span>
            <span class="rec-status"><span class="rec-dot"></span>录音中</span>
          `;
        }
        return `
          <span class="cell-label">${label}</span>
          <button type="button" class="record-btn" data-idx="${idx}" data-slot="${slotKey}" ${locked ? 'disabled' : ''}>${file ? '重新录制' : '开始录制'}</button>
          <span class="picked-name ${file ? 'has-file' : ''}" title="${file ? file.name : ''}">${fileCellText(file)}</span>
        `;
      };

      const rowEl = document.createElement('div');
      rowEl.className = 'upload-row';
      rowEl.innerHTML = `
        <div class="row-cell seq-cell">
          <span class="cell-label">序号</span>
          <input type="text" value="${row.seq}" readonly title="序号由系统自动分配">
        </div>
        <div class="row-cell file-cell">${cell('mandarin', '普通话语音', mandRec, row.mandarin)}</div>
        <div class="row-cell file-cell">${cell('ethnic', '民族语言语音', ethRec, row.ethnic)}</div>
        <div class="row-cell action-cell">
          <button type="button" class="row-remove" data-kind="record" data-idx="${idx}" ${locked ? 'disabled' : ''} aria-label="删除此行">删除</button>
        </div>
      `;
      recordRowsEl.appendChild(rowEl);
    });

    recordRowsEl.querySelectorAll('.record-btn').forEach(btn => {
      btn.addEventListener('click', () => toggleRecord(parseInt(btn.dataset.idx, 10), btn.dataset.slot));
    });
    recordRowsEl.querySelectorAll('.row-remove').forEach(btn => {
      btn.addEventListener('click', () => removeRow(btn.dataset.kind, parseInt(btn.dataset.idx, 10)));
    });
  }

  addUploadBtn.addEventListener('click', addUploadRow);
  addRecordBtn.addEventListener('click', addRecordRow);

  // ---- 提交（根据点击的按钮决定提交上传模块还是录制模块） ----
  submitUploadBtn.addEventListener('click', () => { pendingKind = 'upload'; });
  submitRecordBtn.addEventListener('click', () => { pendingKind = 'record'; });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const kind = pendingKind;
    const activeRows = kind === 'record' ? recordRows : uploadRows;
    const kindLabel = kind === 'record' ? '录制模块' : '上传模块';

    const name = document.getElementById('name').value.trim();
    if (!name) {
      alert('请填写昵称或姓名');
      return;
    }
    const incomplete = activeRows.findIndex(r => !r.mandarin || !r.ethnic);
    if (incomplete !== -1) {
      alert(`${kindLabel}中序号 ${activeRows[incomplete].seq} 的语音不完整，普通话与民族语言都需要${kind === 'record' ? '录制' : '上传'}`);
      return;
    }
    if (!consentCheckbox.checked) {
      alert('请先同意数据使用协议');
      return;
    }

    form.classList.add('submitting');
    const clickedBtn = kind === 'record' ? submitRecordBtn : submitUploadBtn;
    const otherBtn = kind === 'record' ? submitUploadBtn : submitRecordBtn;
    const originalText = clickedBtn.innerHTML;
    clickedBtn.innerHTML = '提交中...';
    otherBtn.disabled = true;
    const rowCount = activeRows.length; // 本次提交的语音组数

    const formData = new FormData();
    formData.append('name', name);
    formData.append('language', document.getElementById('language').value.trim());
    formData.append('notes', document.getElementById('notes').value.trim());
    activeRows.forEach(r => {
      formData.append(`voice_${r.seq}_1`, r.mandarin);
      formData.append(`voice_${r.seq}_2`, r.ethnic);
    });

    fetch(CORPUS_API_URL, { method: 'POST', body: formData })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) {
          throw new Error(data.message || `提交失败（${res.status}）`);
        }
        // 填充弹窗动态内容：姓名与语音组数
        document.getElementById('thank-you-name').textContent = name;
        document.getElementById('thank-you-count').textContent = rowCount;
        // 只清空已提交的模块，另一模块内容保留；随后刷新序号
        if (kind === 'record') recordRows = [];
        else uploadRows = [];
        await initSequence();
        showThankYouModal();
      })
      .catch((err) => {
        const msg = err instanceof TypeError
          ? '无法连接服务器，请确认后端已启动后重试'
          : err.message;
        alert(msg);
      })
      .finally(() => {
        form.classList.remove('submitting');
        clickedBtn.innerHTML = originalText;
        otherBtn.disabled = false;
      });
  });

  // ---- 感谢弹窗 ----
  function showThankYouModal() {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function hideThankYouModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  modalClose.addEventListener('click', hideThankYouModal);

  modal.querySelector('.thank-you-overlay').addEventListener('click', hideThankYouModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      hideThankYouModal();
    }
  });

  initSequence();
});
