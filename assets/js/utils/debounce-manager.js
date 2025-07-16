/**
 * 통합 디바운스 관리자
 * 다양한 이벤트에 대한 디바운스 처리를 중앙에서 관리합니다.
 */

class DebounceManager {
  constructor() {
    this.timeouts = new Map();
    this.defaultDelay = 250;
    
    console.log('🚀 DebounceManager 초기화 완료');
  }

  /**
   * 디바운스 처리
   * @param {string} key - 디바운스 키 (고유 식별자)
   * @param {function} callback - 실행할 콜백 함수
   * @param {number} delay - 지연 시간 (밀리초)
   * @param {object} context - 콜백 실행 컨텍스트
   */
  debounce(key, callback, delay = this.defaultDelay, context = null) {
    // 기존 타임아웃 취소
    if (this.timeouts.has(key)) {
      clearTimeout(this.timeouts.get(key));
    }

    // 새로운 타임아웃 설정
    const timeoutId = setTimeout(() => {
      this.timeouts.delete(key);
      if (context) {
        callback.call(context);
      } else {
        callback();
      }
    }, delay);

    this.timeouts.set(key, timeoutId);
  }

  /**
   * 특정 키의 디바운스 취소
   * @param {string} key - 디바운스 키
   */
  cancel(key) {
    if (this.timeouts.has(key)) {
      clearTimeout(this.timeouts.get(key));
      this.timeouts.delete(key);
    }
  }

  /**
   * 모든 디바운스 취소
   */
  cancelAll() {
    this.timeouts.forEach((timeoutId, key) => {
      clearTimeout(timeoutId);
    });
    this.timeouts.clear();
  }

  /**
   * 레이아웃 관련 디바운스 처리
   */
  handleLayoutResize(callback, context = null) {
    this.debounce('layout-resize', callback, 200, context);
  }

  /**
   * 오리엔테이션 관련 디바운스 처리
   */
  handleOrientationChange(callback, context = null) {
    this.debounce('orientation-change', callback, 300, context);
  }

  /**
   * 스크롤 관련 디바운스 처리
   */
  handleScroll(callback, context = null) {
    this.debounce('scroll', callback, 100, context);
  }

  /**
   * 디바운스 상태 확인
   */
  getStatus() {
    return {
      activeTimeouts: this.timeouts.size,
      keys: Array.from(this.timeouts.keys())
    };
  }
}

// 전역 인스턴스 생성
const debounceManager = new DebounceManager();

// 모듈 내보내기
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DebounceManager;
} else {
  window.DebounceManager = DebounceManager;
  window.debounceManager = debounceManager;
} 