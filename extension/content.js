'use strict';

/**
 * GetMerged: GitHub C-Rank™ & Contributor Telemetry
 * Content Script (GitHub DOM Injector)
 */

(() => {
  const api = globalThis.browser || globalThis.chrome;
  if (!api || !api.runtime) return;

  const BASE_URL = 'https://getmerged.abhishekco.de';
  const REPO_CARD_ID = 'gm-repo-telemetry-card';
  const PR_BANNER_ID = 'gm-pr-readiness-banner';

  const HEADER_SELECTORS = [
    '#repository-container-header',
    '[data-testid="repository-heading"]',
    '.AppHeader-context-full',
    '#repo-title-component',
    '.repohead h1',
    'h1 strong[itemprop="name"]',
    'main h1'
  ];

  const PR_CONTAINER_SELECTORS = [
    '#discussion_bucket',
    '.gh-header-meta',
    '[data-testid="issue-timeline-container"]'
  ];

  let currentRepoKey = '';
  let scheduled = false;

  function parseGitHubLocation() {
    const pathname = window.location.pathname || '';
    const parts = pathname.split('/').filter(Boolean);
    if (parts.length < 2) return null;

    const owner = parts[0];
    const repo = parts[1];

    const reserved = new Set([
      'pulls', 'issues', 'orgs', 'settings', 'notifications', 'search',
      'explore', 'topics', 'sponsors', 'marketplace', 'login', 'join',
      'about', 'contact', 'gist', 'users', 'dashboard', 'new', 'import',
      'codespaces', 'copilot', 'apps', 'session', 'trending', 'features'
    ]);

    if (reserved.has(owner.toLowerCase())) return null;

    const isPR = parts[2] === 'pull' && parts[3];
    const prNumber = isPR ? parts[3] : null;

    return { owner, repo, key: `${owner}/${repo}`, isPR, prNumber };
  }

  function findElement(selectors) {
    for (const sel of selectors) {
      try {
        const el = document.querySelector(sel);
        if (el) return el;
      } catch (_) {}
    }
    return null;
  }

  function removeElement(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  }

  function createEl(tag, className, textContent) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (textContent !== undefined && textContent !== null) node.textContent = textContent;
    return node;
  }

  function renderRepoCard(loc, data, error) {
    removeElement(REPO_CARD_ID);
    const anchor = findElement(HEADER_SELECTORS);
    if (!anchor || !anchor.parentNode) return;

    const card = createEl('div', 'gm-repo-card');
    card.id = REPO_CARD_ID;

    // Left cluster: Brand + C-Rank
    const left = createEl('div', 'gm-left-cluster');

    const brand = createEl('a', 'gm-brand');
    brand.href = `${BASE_URL}/repo/${encodeURIComponent(loc.owner)}/${encodeURIComponent(loc.repo)}`;
    brand.target = '_blank';
    brand.rel = 'noopener noreferrer';
    brand.title = 'GetMerged：客观的开源 PR 遥测数据';

    // Inlined SVG logo
    const logoSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    logoSvg.setAttribute('viewBox', '0 0 32 32');
    logoSvg.setAttribute('class', 'gm-brand-logo');
    logoSvg.innerHTML = `
      <rect width="32" height="32" rx="7" fill="#0a0f0d" stroke="rgba(16,185,129,0.4)" stroke-width="1.5" />
      <rect x="5" y="9" width="6" height="3" rx="0.5" fill="#10b981" />
      <rect x="12" y="11" width="4" height="3" rx="0.5" fill="#34d399" />
      <rect x="5" y="20" width="6" height="3" rx="0.5" fill="#ef4444" />
      <rect x="12" y="18" width="4" height="3" rx="0.5" fill="#f59e0b" />
      <rect x="17" y="13.5" width="7" height="5" rx="0.75" fill="#10b981" />
      <circle cx="26" cy="16" r="1.5" fill="#ffffff" />
    `;
    brand.appendChild(logoSvg);

    const brandName = createEl('span', 'gm-brand-text');
    const getSpan = createEl('span', null, 'Get');
    const mergedSpan = createEl('span', 'gm-brand-accent', 'Merged');
    brandName.appendChild(getSpan);
    brandName.appendChild(mergedSpan);
    brand.appendChild(brandName);
    left.appendChild(brand);

    const tier = data && data.cRank ? data.cRank.toUpperCase() : 'UNRANKED';
    const tierLabel = tier === 'UNRANKED' ? 'C-Rank 未评级' : `C-Rank ${tier}`;
    const tierBadge = createEl('span', `gm-tier-badge gm-tier-${tier.toLowerCase()}`, tierLabel);
    left.appendChild(tierBadge);

    if (data && data.score !== null) {
      const score = createEl('span', 'gm-score-pill', `(${data.score}/100)`);
      left.appendChild(score);
    }

    card.appendChild(left);

    // Metrics Strip
    const metrics = createEl('div', 'gm-metrics-strip');

    if (data) {
      // 1. 评审响应时长
      const mReview = createEl('div', 'gm-metric-item');
      mReview.appendChild(createEl('span', 'gm-metric-label', '⚡ 评审中位时长：'));
      mReview.appendChild(createEl('span', 'gm-metric-val', data.responseTimeFormatted));
      metrics.appendChild(mReview);

      // 2. 外部 PR 合并率
      const mMerge = createEl('div', 'gm-metric-item');
      mMerge.appendChild(createEl('span', 'gm-metric-label', '🤝 合并率：'));
      const mergeVal = data.mergeRate !== null ? `${data.mergeRate}%` : '暂无';
      mMerge.appendChild(createEl('span', 'gm-metric-val', mergeVal));
      metrics.appendChild(mMerge);

      // 3. 维护者 / 巴士因子
      const mBus = createEl('div', 'gm-metric-item');
      mBus.appendChild(createEl('span', 'gm-metric-label', '👥 维护者：'));
      if (data.busFactor === 1) {
        mBus.appendChild(createEl('span', 'gm-metric-val gm-metric-risk', '1（单人风险）'));
      } else if (data.maintainers) {
        mBus.appendChild(createEl('span', 'gm-metric-val', `${data.maintainers} 位活跃`));
      } else {
        mBus.appendChild(createEl('span', 'gm-metric-val', '暂无'));
      }
      metrics.appendChild(mBus);

      // 4. 新手任务数量
      if (data.goodFirstIssues > 0) {
        const mGfi = createEl('div', 'gm-metric-item');
        mGfi.appendChild(createEl('span', 'gm-metric-label', '🌱 新手任务：'));
        mGfi.appendChild(createEl('span', 'gm-metric-val', String(data.goodFirstIssues)));
        metrics.appendChild(mGfi);
      }
    } else {
      const mPending = createEl('div', 'gm-metric-item');
      mPending.appendChild(createEl('span', 'gm-metric-label', '状态：'));
      const statusText = error && error !== 'NOT_FOUND' ? '遥测接口异常' : '仓库未收录';
      mPending.appendChild(createEl('span', 'gm-metric-val', statusText));
      metrics.appendChild(mPending);
    }

    card.appendChild(metrics);

    // Right CTA
    const cta = createEl('a', 'gm-cta-btn', data ? '查看详细遥测 ↗' : '在 GetMerged 查看 ↗');
    cta.href = `${BASE_URL}/repo/${encodeURIComponent(loc.owner)}/${encodeURIComponent(loc.repo)}`;
    cta.target = '_blank';
    cta.rel = 'noopener noreferrer';
    card.appendChild(cta);

    // Insert safely right below the header
    try {
      anchor.parentNode.insertBefore(card, anchor.nextSibling);
    } catch (_) {
      try {
        anchor.appendChild(card);
      } catch (_) {}
    }
  }

  function renderPRBanner(loc, data) {
    removeElement(PR_BANNER_ID);
    if (!loc.isPR || !data) return;

    const container = findElement(PR_CONTAINER_SELECTORS);
    if (!container || !container.parentNode) return;

    const tier = data.cRank ? data.cRank.toUpperCase() : 'D';
    const banner = createEl('div', `gm-pr-banner gm-pr-banner-${tier.toLowerCase()}`);
    banner.id = PR_BANNER_ID;

    const content = createEl('div', 'gm-pr-banner-content');
    let icon = '⚡';
    let message = '';

    if (tier === 'S' || tier === 'A') {
      icon = '🌟';
      message = `响应积极：该仓库约合并 ${data.mergeRate || 75}% 的外部 PR，评审中位时长 ${data.responseTimeFormatted}。你的 PR 大概率会得到及时回应。`;
    } else if (tier === 'B' || tier === 'C') {
      icon = '⏳';
      message = `响应一般：外部 PR 合并率约 ${data.mergeRate || 50}%，评审中位时长 ${data.responseTimeFormatted}。`;
    } else {
      icon = '⚠️';
      message = `鬼城风险：该仓库仅合并约 ${data.mergeRate || 10}% 的外部 PR，平均处理时长 ${data.responseTimeFormatted}，维护者响应非常缓慢。`;
    }

    const iconEl = createEl('span', 'gm-pr-banner-icon', icon);
    const textEl = createEl('span', null, message);
    content.appendChild(iconEl);
    content.appendChild(textEl);
    banner.appendChild(content);

    const cta = createEl('a', 'gm-cta-btn', '查看仓库 C-Rank ↗');
    cta.href = `${BASE_URL}/repo/${encodeURIComponent(loc.owner)}/${encodeURIComponent(loc.repo)}`;
    cta.target = '_blank';
    cta.rel = 'noopener noreferrer';
    banner.appendChild(cta);

    try {
      container.parentNode.insertBefore(banner, container);
    } catch (_) {}
  }

  async function updatePage() {
    scheduled = false;
    const loc = parseGitHubLocation();
    if (!loc) {
      removeElement(REPO_CARD_ID);
      removeElement(PR_BANNER_ID);
      currentRepoKey = '';
      return;
    }

    if (document.getElementById(REPO_CARD_ID) && currentRepoKey === loc.key && !loc.isPR) {
      return; // Already present and valid
    }

    currentRepoKey = loc.key;

    let telemetry = null;
    let telemetryError = null;
    try {
      const resp = await new Promise((resolve) => {
        api.runtime.sendMessage({ type: 'GET_TELEMETRY', repo: loc.key }, (r) => {
          resolve(r || null);
        });
      });
      if (resp && resp.type === 'TELEMETRY_RESULT') {
        telemetry = resp.payload || null;
        telemetryError = resp.error || null;
      }
    } catch (_) {
      telemetry = null;
      telemetryError = 'OFFLINE';
    }

    renderRepoCard(loc, telemetry, telemetryError);
    if (loc.isPR) {
      renderPRBanner(loc, telemetry);
    }
  }

  function triggerUpdate() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(() => {
      try {
        updatePage();
      } catch (_) {}
    }, 150);
  }

  // GitHub SPA navigation listeners
  ['turbo:load', 'turbo:render', 'pjax:end', 'popstate', 'hashchange'].forEach((event) => {
    window.addEventListener(event, triggerUpdate, { passive: true });
  });

  try {
    const observer = new MutationObserver(triggerUpdate);
    observer.observe(document.documentElement || document.body, {
      childList: true,
      subtree: true
    });
  } catch (_) {}

  // Run on initial load
  triggerUpdate();
})();
