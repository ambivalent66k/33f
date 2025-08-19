/**
 * Утилиты для работы с модальными окнами
 */

let scrollLockCount = 0;
let originalScrollY = 0;
let preventScrollHandler: ((e: Event) => void) | null = null;
let preventKeyScrollHandler: ((e: KeyboardEvent) => void) | null = null;

/**
 * Вычисляет ширину полосы прокрутки
 * @returns ширина полосы прокрутки в пикселях
 */
export const getScrollbarWidth = (): number => {
  return window.innerWidth - document.documentElement.clientWidth;
};

/**
 * Обработчик для предотвращения скролла
 */
const createPreventScrollHandler = () => {
  return (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
  };
};

/**
 * Обработчик для предотвращения скролла через клавиши
 */
const createPreventKeyScrollHandler = () => {
  return (e: KeyboardEvent) => {
    const scrollKeys = [
      'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
      'PageUp', 'PageDown', 'Home', 'End', 'Space'
    ];
    
    if (scrollKeys.includes(e.key)) {
      e.preventDefault();
      e.stopPropagation();
    }
  };
};

/**
 * Блокирует прокрутку страницы при открытии модального окна
 * Сохраняет полосу прокрутки, но предотвращает скролл
 * @param shouldLock - нужно ли заблокировать прокрутку
 */
export const lockScroll = (shouldLock: boolean): void => {
  if (shouldLock) {
    scrollLockCount++;
    
    if (scrollLockCount === 1) {
      // Сохраняем текущую позицию скролла
      originalScrollY = window.scrollY;
      
      // Блокируем скролл через класс
      document.documentElement.classList.add('scroll-locked');
      
      // Добавляем обработчики для предотвращения скролла
      preventScrollHandler = createPreventScrollHandler();
      preventKeyScrollHandler = createPreventKeyScrollHandler();
      
      document.addEventListener('wheel', preventScrollHandler, { passive: false });
      document.addEventListener('touchmove', preventScrollHandler, { passive: false });
      document.addEventListener('keydown', preventKeyScrollHandler, { passive: false });
    }
  } else {
    scrollLockCount = Math.max(0, scrollLockCount - 1);
    
    if (scrollLockCount === 0) {
      // Удаляем обработчики событий
      if (preventScrollHandler) {
        document.removeEventListener('wheel', preventScrollHandler);
        document.removeEventListener('touchmove', preventScrollHandler);
        preventScrollHandler = null;
      }
      
      if (preventKeyScrollHandler) {
        document.removeEventListener('keydown', preventKeyScrollHandler);
        preventKeyScrollHandler = null;
      }
      
      // Удаляем класс для разблокировки скролла
      document.documentElement.classList.remove('scroll-locked');
      
      // Сбрасываем сохраненную позицию
      originalScrollY = 0;
    }
  }
};

/**
 * Проверяет, поддерживает ли браузер современные CSS свойства для предотвращения сдвига контента
 * @returns true, если браузер поддерживает scrollbar-gutter
 */
export const supportsScrollbarGutter = (): boolean => {
  return CSS.supports('scrollbar-gutter', 'stable');
};

/**
 * Принудительно снимает все блокировки скролла
 * Используется для очистки состояния в случае ошибок
 */
export const forceUnlockScroll = (): void => {
  scrollLockCount = 0;
  
  // Удаляем обработчики событий
  if (preventScrollHandler) {
    document.removeEventListener('wheel', preventScrollHandler);
    document.removeEventListener('touchmove', preventScrollHandler);
    preventScrollHandler = null;
  }
  
  if (preventKeyScrollHandler) {
    document.removeEventListener('keydown', preventKeyScrollHandler);
    preventKeyScrollHandler = null;
  }
  
  // Удаляем класс для разблокировки скролла
  document.documentElement.classList.remove('scroll-locked');
  
  // Сбрасываем сохраненную позицию
  originalScrollY = 0;
};

// Очистка состояния при закрытии страницы
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', forceUnlockScroll);
}
