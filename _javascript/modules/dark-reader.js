/*! Dark Reader | MIT License | https://darkreader.org */

/**
 * 다크모드: 페이지는 항상 라이트로 그리고, 다크일 때 Dark Reader 가 색을 변환한다.
 */
import { enable, disable, setFetchMethod } from 'darkreader';

const DIAGRAM = 'svg[id^="mermaid"]';
const OPTIONS = { brightness: 120, contrast: 100, sepia: 0 };

/* 변환 결과를 쓰지 않을 부분 */
const FIXES = {
  /* 바꿀 색이 없는 외부 CSS. 기다리는 동안 글자색이 잠깐 하얗게 보이는 것을 막는다 */
  ignoreCSSUrl: ['fonts.googleapis.com', 'fontawesome', 'tocbot', 'loading-attribute-polyfill', 'glightbox'],
  ignoreInlineStyle: [DIAGRAM, `${DIAGRAM} *`],
  css: `
    /* 히어로와 상단바 글자: 라이트의 히어로와 같은 색 (jekyll-theme-chirpy.scss 의 값) */
    .hux-hero__title,
    .hux-hero__meta a,
    #main-wrapper #topbar-wrapper #breadcrumb,
    #main-wrapper #topbar-wrapper #breadcrumb a,
    #main-wrapper #topbar-wrapper #language-switch,
    #main-wrapper #topbar-wrapper .btn { color: #e8e6e3 !important; }
    .hux-hero__subtitle { color: rgb(232 230 227 / 90%) !important; }
    .hux-hero__meta { color: rgb(232 230 227 / 85%) !important; }
    .hux-hero__tag { color: #fff !important; border-color: rgb(255 255 255 / 60%) !important; }

    /* 다크로 바꿀 때 상단바 글자색과 버튼 뒤 동그라미는 바탕과 함께 바로 바꾼다 */
    #main-wrapper #topbar-wrapper :is(#breadcrumb, #breadcrumb a, #language-switch, #theme-switch, .btn) { transition: none; }

    /* 상단바 바탕과 아래 선: 선은 코드 블록 테두리와 같은 색을 쓴다 */
    body.hux-hidden #topbar-wrapper,
    body.hux-visible #topbar-wrapper { background-color: rgb(25 28 29 / 90%) !important; border-bottom-color: #404447 !important; }
    #topbar #breadcrumb a:hover { border-bottom-color: #aa4826 !important; }

    /* 언어 버튼: 원본의 다크 색 */
    #language-switch button:hover { color: #64a6ff !important; }
    #language-switch ul { background-color: #19191c !important; border-color: #333 !important; }
    #language-switch a { color: #e3e3e3 !important; }
    #language-switch a[aria-current] { color: #5eabff !important; }
    #language-switch a:is(:hover, [aria-current]) { background-color: rgb(11 77 244 / 12%) !important; }

    /* 라이트·다크 버튼: 해가 지고 달이 뜬 모양. 전환 중의 해는 색을 바로 바꾸고, 맨 위 히어로에서만 노랗다 */
    #theme-switch:hover { background-color: #444950 !important; }
    #theme-switch .sun { color: #e8e6e3 !important; opacity: 0 !important; transform: translate(-110%, 110%) rotate(-90deg) !important; transition-property: transform, opacity; }
    body:not(.hux-hidden):not(.hux-visible) .has-hero #theme-switch .sun { color: #ffca44 !important; }
    #theme-switch .moon { color: #c9d4ff !important; opacity: 1 !important; transform: none !important; }

    /* 카테고리 상자: Bootstrap 색은 늦게 변환되므로 바탕과 함께 바로 바꾼다 */
    .card.categories, .categories .list-group-item { background-color: transparent !important; }
    .categories .list-group-item { border-color: #43494c !important; }

    /* 로딩 중에 깔리는 임시 스타일 대신 완성된 색을 쓴다 */
    :where(:root:has(.darkreader--fallback:not(:empty))) {
      body:not(.hux-hidden, .hux-visible) #topbar-wrapper { background-color: transparent !important; border-color: transparent !important; }
      #topbar, #topbar *, .hux-hero__inner, .hux-hero__inner * { background-color: transparent !important; }
      #topbar *, .hux-hero__meta * { color: inherit !important; }
      .content * { color: #e6dfd6 !important; }
      .content :where(blockquote:not([class]) *) { color: var(--darkreader-text--hux-quote-text) !important; }
      .content a { color: var(--darkreader-text--hux-link) !important; }
      .content code.highlighter-rouge:not(.filepath) { color: var(--darkreader-text--hux-code-text) !important; }
      .content hr { border-color: var(--darkreader-border--hux-hr) !important; }
      #toc-wrapper *, article header span { color: #beb4a4 !important; border-color: #3d4346 !important; }
      #toc-wrapper .panel-heading { color: #d3ccbf !important; }
    }

    /* 옅은 바탕: 변환하면 배경에 묻히므로 Chirpy 다크 색을 쓴다 */
    code.highlighter-rouge:not(.filepath) { background-color: rgb(255 255 255 / 5%) !important; }
    .table-wrapper tbody tr:nth-child(odd) { background-color: #252526 !important; }
    .table-wrapper tbody tr:nth-child(even) { background-color: #1f1f22 !important; }
    kbd { background-color: #242424 !important; }

    /* data-bs-theme 가 늘 light 라서 빠지는 다크 규칙: 모드별 이미지, 모드 버튼 아이콘, 닫기 버튼 */
    .light { display: none !important; }
    .img-link.dark { display: inline-flex !important; }
    [data-theme-persisted] #mode-toggle > i[data-theme-mode='light'] { display: none !important; }
    [data-theme-persisted] #mode-toggle > i[data-theme-mode='dark'] { display: block !important; }
    .btn-close { background-image: var(--bs-btn-close-bg) !important; filter: invert(1) !important; }
  `
};

/* Mermaid 는 다크 색으로 직접 그리므로 변환하지 않는다. Dark Reader 는 stylus 클래스가
   붙은 <style> 을 건너뛴다. enable() 보다 먼저 등록해야 Dark Reader 보다 앞서 실행된다. */
const diagrams = document.getElementsByClassName('mermaid');

new MutationObserver(() => {
  if (diagrams.length) {
    document
      .querySelectorAll(`${DIAGRAM} style:not(.stylus)`)
      .forEach((style) => style.classList.add('stylus'));
  }
}).observe(document.documentElement, { childList: true, subtree: true });

setFetchMethod(window.fetch);

let enabled = false;

export function toggleDarkReader(dark) {
  if (dark === enabled) {
    return;
  }

  enabled = dark;

  if (dark) {
    enable(OPTIONS, FIXES);
  } else {
    disable();
  }
}
