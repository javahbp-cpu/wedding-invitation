'use strict';
// 发布前填写线上 API 地址。本机预览自动使用本机服务。
const weddingApiOrigin = ['localhost','127.0.0.1'].includes(location.hostname) ? '' : '';
const weddingApiUrl = path => weddingApiOrigin + path;
