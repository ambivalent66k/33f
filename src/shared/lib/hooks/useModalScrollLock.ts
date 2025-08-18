import { useEffect } from 'react';
import { lockScroll, forceUnlockScroll } from '@shared/lib/utils';

/**
 * Хук для предотвращения сдвига контента при открытии/закрытии модальных окон
 * @param isOpen - состояние модального окна (открыто/закрыто)
 */
export const useModalScrollLock = (isOpen: boolean) => {
  useEffect(() => {
    try {
      lockScroll(isOpen);
    } catch (error) {
      console.warn('Error locking scroll:', error);
      // Принудительно снимаем блокировку в случае ошибки
      forceUnlockScroll();
    }

    // Очистка при размонтировании компонента
    return () => {
      try {
        lockScroll(false);
      } catch (error) {
        console.warn('Error unlocking scroll:', error);
        // Принудительно снимаем блокировку в случае ошибки
        forceUnlockScroll();
      }
    };
  }, [isOpen]);
};
