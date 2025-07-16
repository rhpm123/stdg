/**
 * 틀린그림찾기 게임 - 공통 유틸리티 모듈
 * 다양한 모듈에서 공통으로 사용되는 함수들을 제공합니다.
 */

/**
 * 안전한 로그 출력 함수
 * @param {string} level - 로그 레벨 (log, warn, error, info)
 * @param {string} message - 메시지
 * @param {*} data - 추가 데이터
 */
function safeLog(level, message, data = null) {
  const timestamp = new Date().toISOString();
  const logData = {
    timestamp,
    level,
    message,
    ...(data && { data })
  };
  
  try {
    if (console && console[level]) {
      if (data) {
        console[level](message, data);
      } else {
        console[level](message);
      }
    }
  } catch (error) {
    // 콘솔 출력 실패시 조용히 무시
  }
}

/**
 * 안전한 에러 핸들링 함수
 * @param {Error} error - 에러 객체
 * @param {string} context - 에러 발생 컨텍스트
 * @param {boolean} throwError - 에러를 다시 던질지 여부
 */
function handleError(error, context = '알 수 없는 위치', throwError = false) {
  const errorInfo = {
    message: error.message,
    stack: error.stack,
    context,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent
  };
  
  safeLog('error', `❌ ${context}에서 오류 발생:`, errorInfo);
  
  if (throwError) {
    throw error;
  }
  
  return errorInfo;
}

/**
 * 값이 존재하고 유효한지 확인
 * @param {*} value - 확인할 값
 * @returns {boolean} 유효한 값인지 여부
 */
function isValidValue(value) {
  return value !== null && value !== undefined && value !== '';
}

/**
 * 객체가 유효한지 확인
 * @param {*} obj - 확인할 객체
 * @returns {boolean} 유효한 객체인지 여부
 */
function isValidObject(obj) {
  return obj !== null && typeof obj === 'object' && !Array.isArray(obj);
}

/**
 * 배열이 유효한지 확인
 * @param {*} arr - 확인할 배열
 * @returns {boolean} 유효한 배열인지 여부
 */
function isValidArray(arr) {
  return Array.isArray(arr) && arr.length > 0;
}

/**
 * 숫자가 유효한 범위 내에 있는지 확인
 * @param {number} value - 확인할 값
 * @param {number} min - 최소값
 * @param {number} max - 최대값
 * @returns {boolean} 유효한 범위 내에 있는지 여부
 */
function isInRange(value, min, max) {
  return typeof value === 'number' && value >= min && value <= max;
}

/**
 * 두 점 사이의 거리 계산
 * @param {number} x1 - 첫 번째 점의 x 좌표
 * @param {number} y1 - 첫 번째 점의 y 좌표
 * @param {number} x2 - 두 번째 점의 x 좌표
 * @param {number} y2 - 두 번째 점의 y 좌표
 * @returns {number} 거리
 */
function calculateDistance(x1, y1, x2, y2) {
  return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
}

/**
 * 디바이스 타입 감지
 * @returns {string} 디바이스 타입 (mobile, tablet, desktop)
 */
function getDeviceType() {
  const width = window.innerWidth;
  
  if (width <= 768) {
    return 'mobile';
  } else if (width <= 1024) {
    return 'tablet';
  } else {
    return 'desktop';
  }
}

/**
 * 터치 디바이스 여부 확인
 * @returns {boolean} 터치 디바이스인지 여부
 */
function isTouchDevice() {
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

/**
 * 딜레이 함수 (Promise 기반)
 * @param {number} ms - 딜레이 시간 (밀리초)
 * @returns {Promise} 딜레이 Promise
 */
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 함수 debounce
 * @param {Function} func - 실행할 함수
 * @param {number} wait - 대기 시간 (밀리초)
 * @returns {Function} debounced 함수
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * 함수 throttle
 * @param {Function} func - 실행할 함수
 * @param {number} limit - 제한 시간 (밀리초)
 * @returns {Function} throttled 함수
 */
function throttle(func, limit) {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * 타임스탬프 생성
 * @returns {number} 현재 타임스탬프
 */
function generateTimestamp() {
  return Date.now();
}

/**
 * 안전한 JSON 파싱
 * @param {string} jsonString - JSON 문자열
 * @param {*} defaultValue - 파싱 실패시 기본값
 * @returns {*} 파싱된 객체 또는 기본값
 */
function safeJSONParse(jsonString, defaultValue = null) {
  try {
    return JSON.parse(jsonString);
  } catch (error) {
    handleError(error, 'JSON 파싱');
    return defaultValue;
  }
}

/**
 * 안전한 JSON 문자열화
 * @param {*} obj - 문자열화할 객체
 * @param {string} defaultValue - 실패시 기본값
 * @returns {string} JSON 문자열 또는 기본값
 */
function safeJSONStringify(obj, defaultValue = '{}') {
  try {
    return JSON.stringify(obj);
  } catch (error) {
    handleError(error, 'JSON 문자열화');
    return defaultValue;
  }
}

// 전역 스코프에 함수들 노출
if (typeof window !== 'undefined') {
  window.CommonUtils = {
    safeLog,
    handleError,
    isValidValue,
    isValidObject,
    isValidArray,
    isInRange,
    calculateDistance,
    getDeviceType,
    isTouchDevice,
    delay,
    debounce,
    throttle,
    generateTimestamp,
    safeJSONParse,
    safeJSONStringify
  };
} 