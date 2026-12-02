'use strict';
// 正式请柬使用云端回执服务，本地预览使用同源接口。
const weddingApiOrigin = location.hostname === 'javahbp-cpu.github.io'
  ? 'https://wedding-rsvp.javahbp-wedding.workers.dev'
  : '';
const weddingApiUrl = path => weddingApiOrigin + path;
