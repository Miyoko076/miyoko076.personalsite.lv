/**
 * 상단바의 라이트·다크 버튼 (_includes/theme-switch.html)
 */
export function initThemeSwitch() {
  document.getElementById('theme-switch').addEventListener('click', () => {
    Theme.update(Theme.isDark ? Theme.Mode.LIGHT : Theme.Mode.DARK);
  });
}
