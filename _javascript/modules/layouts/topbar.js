import { displaySearch } from '../components/search-display';
import { initThemeSwitch } from '../components/theme-switch';

export function initTopbar() {
  /* 글 페이지에는 검색창이 없다 */
  if (document.getElementById('search')) {
    displaySearch();
  }

  initThemeSwitch();
}
