/**
 * 상단바의 라이트·다크 버튼 (_includes/theme-switch.html)
 */
export function initThemeSwitch() {
  document.getElementById('theme-switch').addEventListener('click', () => {
    const mode = Theme.isDark ? Theme.Mode.LIGHT : Theme.Mode.DARK;

    /* 사이드바 모드 메뉴의 항목을 대신 눌러 선택 표시까지 맞춘다 */
    document
      .querySelector(`#mode-toggle + .dropdown-menu [data-theme-mode='${mode}']`)
      .click();
  });
}
