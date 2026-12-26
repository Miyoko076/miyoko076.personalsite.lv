/**
 * 상단바의 라이트·다크 버튼 (_includes/theme-switch.html)
 */
export function initThemeSwitch() {
  const root = document.documentElement;

  document.getElementById('theme-switch').addEventListener('click', () => {
    /* 해와 달을 먼저 출발시킨다. 그러면 색을 계산하느라 화면이 멈춰도 따로 움직인다 */
    root.toggleAttribute('data-dark');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      Theme.update(root.hasAttribute('data-dark') ? Theme.Mode.DARK : Theme.Mode.LIGHT);
    }));
  });
}
