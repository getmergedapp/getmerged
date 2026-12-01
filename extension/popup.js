'use strict';

/**
 * GetMerged: GitHub C-Rank™ Telemetry
 * 弹窗脚本（简体中文界面）
 */

const api = globalThis.browser || globalThis.chrome;
const BASE_URL = 'https://getmerged.abhishekco.de';

function parseRepoFromURL(urlStr) {
  if (!urlStr) return null;
  try {
    const u = new URL(urlStr);
    if (!u.hostname.includes('github.com')) return null;
    const parts = u.pathname.split('/').filter(Boolean);
    if (parts.length < 2) return null;
    const owner = parts[0];
    const repo = parts[1];
    const reserved = new Set([
      'pulls', 'issues', 'orgs', 'settings', 'notifications', 'search',
      'explore', 'topics', 'sponsors', 'marketplace', 'login', 'join'
    ]);
    if (reserved.has(owner.toLowerCase())) return null;
    return `${owner}/${repo}`;
  } catch (_) {
    return null;
  }
}

function tierLabel(data) {
  if (!data || !data.cRank) return 'C-Rank 未评级';
  return `C-Rank ${data.cRank.toUpperCase()}`;
}

function tierClass(data) {
  return `tier-${(data && data.cRank ? data.cRank : 'UNRANKED').toLowerCase()}`;
}

function renderScorecard(container, repoKey, data, error) {
  container.innerHTML = '';

  const card = document.createElement('div');
  card.className = 'score-card';

  const top = document.createElement('div');
  top.className = 'card-top';

  const title = document.createElement('div');
  title.className = 'repo-name';
  title.textContent = repoKey;
  title.title = repoKey;
  top.appendChild(title);

  const badge = document.createElement('span');
  badge.className = `tier-badge ${tierClass(data)}`;
  badge.textContent = tierLabel(data);
  top.appendChild(badge);
  card.appendChild(top);

  if (data) {
    const grid = document.createElement('div');
    grid.className = 'metrics-grid';

    // 1. 评审响应
    const b1 = document.createElement('div');
    b1.className = 'metric-box';
    b1.innerHTML = `<span class="metric-k">⚡ 评审中位时长</span><span class="metric-v">${data.responseTimeFormatted}</span>`;
    grid.appendChild(b1);

    // 2. 外部 PR 合并率
    const b2 = document.createElement('div');
    b2.className = 'metric-box';
    const mRate = data.mergeRate !== null ? `${data.mergeRate}%` : '暂无';
    b2.innerHTML = `<span class="metric-k">🤝 合并率</span><span class="metric-v">${mRate}</span>`;
    grid.appendChild(b2);

    // 3. 维护者
    const b3 = document.createElement('div');
    b3.className = 'metric-box';
    const busRisk = data.busFactor === 1;
    const busText = busRisk ? '1（单人风险）' : `${data.maintainers || '暂无'} 位活跃`;
    b3.innerHTML = `<span class="metric-k">👥 维护者</span><span class="metric-v ${busRisk ? 'metric-risk' : ''}">${busText}</span>`;
    grid.appendChild(b3);

    // 4. C-Rank 评分
    const b4 = document.createElement('div');
    b4.className = 'metric-box';
    const scoreText = data.score !== null ? `${data.score}/100` : '暂无';
    b4.innerHTML = `<span class="metric-k">🛡️ C-Rank 评分</span><span class="metric-v">${scoreText}</span>`;
    grid.appendChild(b4);

    card.appendChild(grid);

    const actions = document.createElement('div');
    actions.className = 'card-actions';
    const link = document.createElement('a');
    link.className = 'cta-button';
    link.href = `${BASE_URL}/repo/${repoKey}`;
    link.target = '_blank';
    link.textContent = '在 GetMerged 查看完整报告 ↗';
    actions.appendChild(link);
    card.appendChild(actions);
  } else {
    const unindexed = document.createElement('div');
    unindexed.className = 'card-loading';
    unindexed.textContent = error && error !== 'NOT_FOUND'
      ? '无法获取遥测数据，请检查网络后重试。'
      : '该仓库尚未收录到 GetMerged 目录。';
    card.appendChild(unindexed);
  }

  container.appendChild(card);
}

async function requestTelemetry(repoKey) {
  return new Promise((resolve) => {
    if (!api || !api.runtime) return resolve({ payload: null, error: 'NO_RUNTIME' });
    api.runtime.sendMessage({ type: 'GET_TELEMETRY', repo: repoKey }, (resp) => {
      if (resp && resp.type === 'TELEMETRY_RESULT') {
        resolve({ payload: resp.payload || null, error: resp.error || null });
      } else {
        resolve({ payload: null, error: 'NO_RESPONSE' });
      }
    });
  });
}

// 初始化：识别当前标签页
async function init() {
  const cardContent = document.getElementById('card-content');
  const contextLabel = document.getElementById('context-label');

  if (!api || !api.tabs) {
    cardContent.textContent = '请在下方查询任意仓库。';
    return;
  }

  api.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
    const currentTab = tabs && tabs[0];
    const repoKey = currentTab ? parseRepoFromURL(currentTab.url) : null;

    if (repoKey) {
      contextLabel.textContent = '当前 GitHub 仓库';
      cardContent.textContent = `正在分析 ${repoKey}…`;
      const result = await requestTelemetry(repoKey);
      renderScorecard(cardContent, repoKey, result.payload, result.error);
    } else {
      contextLabel.textContent = '快速查询';
      cardContent.innerHTML = `
        <div style="font-size:12px; color:#a1a1aa; line-height:1.5;">
          打开 <strong>GitHub.com</strong> 上的任意仓库，或在上方输入开源仓库，即可查看实时合并概率与 C-Rank。
        </div>
      `;
    }
  });

  // 处理查询表单
  const form = document.getElementById('search-form');
  const input = document.getElementById('search-input');
  const resultDiv = document.getElementById('search-result');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let query = (input.value || '').trim();
    if (!query) return;

    // 支持直接粘贴 https://github.com/facebook/react 这类完整链接
    if (query.includes('github.com')) {
      const parsed = parseRepoFromURL(query);
      if (parsed) query = parsed;
    }

    if (!/^[^/]+\/[^/]+$/.test(query)) {
      alert('请按 “owner/repo” 格式输入（例如 facebook/react）');
      return;
    }

    resultDiv.classList.remove('hidden');
    resultDiv.innerHTML = `<div class="card-loading">正在获取 ${query} 的遥测数据…</div>`;

    const result = await requestTelemetry(query);
    renderScorecard(resultDiv, query, result.payload, result.error);
  });
}

document.addEventListener('DOMContentLoaded', init);
