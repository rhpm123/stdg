/**
 * 틀린그림찾기 게임 - 이벤트 처리 유틸리티 모듈
 * 이벤트 등록, 제거, 처리와 관련된 공통 함수들을 제공합니다.
 */

/**
 * 안전한 이벤트 리스너 추가
 * @param {HTMLElement|string} element - 대상 요소 또는 ID
 * @param {string} event - 이벤트 타입
 * @param {Function} handler - 이벤트 핸들러
 * @param {boolean|Object} options - 옵션 (passive, once, capture 등)
 * @param {string} context - 컨텍스트 (에러 메시지용)
 * @returns {boolean} 추가 성공 여부
 */
function addEventListenerSafe(element, event, handler, options = false, context = '알 수 없는 요소') {
  try {
    let targetElement;
    
    if (typeof element === 'string') {
      targetElement = document.getElementById(element);
    } else {
      targetElement = element;
    }
    
    if (!targetElement) {
      if (window.CommonUtils) {
        window.CommonUtils.safeLog('warn', `⚠️ 이벤트 리스너 추가 실패: 요소 없음 (${context})`);
      }
      return false;
    }
    
    if (typeof handler !== 'function') {
      if (window.CommonUtils) {
        window.CommonUtils.safeLog('warn', `⚠️ 이벤트 리스너 추가 실패: 핸들러가 함수가 아님 (${context})`);
      }
      return false;
    }
    
    targetElement.addEventListener(event, handler, options);
    return true;
    
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, `이벤트 리스너 추가 실패: ${event} (${context})`);
    }
    return false;
  }
}

/**
 * 안전한 이벤트 리스너 제거
 * @param {HTMLElement|string} element - 대상 요소 또는 ID
 * @param {string} event - 이벤트 타입
 * @param {Function} handler - 이벤트 핸들러
 * @param {boolean|Object} options - 옵션
 * @param {string} context - 컨텍스트 (에러 메시지용)
 * @returns {boolean} 제거 성공 여부
 */
function removeEventListenerSafe(element, event, handler, options = false, context = '알 수 없는 요소') {
  try {
    let targetElement;
    
    if (typeof element === 'string') {
      targetElement = document.getElementById(element);
    } else {
      targetElement = element;
    }
    
    if (!targetElement) {
      if (window.CommonUtils) {
        window.CommonUtils.safeLog('warn', `⚠️ 이벤트 리스너 제거 실패: 요소 없음 (${context})`);
      }
      return false;
    }
    
    targetElement.removeEventListener(event, handler, options);
    return true;
    
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, `이벤트 리스너 제거 실패: ${event} (${context})`);
    }
    return false;
  }
}

/**
 * 안전한 이벤트 발생 방지
 * @param {Event} event - 이벤트 객체
 * @param {string} context - 컨텍스트 (에러 메시지용)
 * @returns {boolean} 처리 성공 여부
 */
function preventEventDefault(event, context = '알 수 없는 이벤트') {
  try {
    if (event && event.preventDefault) {
      event.preventDefault();
      return true;
    }
    return false;
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, `이벤트 기본 동작 방지 실패 (${context})`);
    }
    return false;
  }
}

/**
 * 안전한 이벤트 전파 중단
 * @param {Event} event - 이벤트 객체
 * @param {string} context - 컨텍스트 (에러 메시지용)
 * @returns {boolean} 처리 성공 여부
 */
function stopEventPropagation(event, context = '알 수 없는 이벤트') {
  try {
    if (event && event.stopPropagation) {
      event.stopPropagation();
      return true;
    }
    return false;
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, `이벤트 전파 중단 실패 (${context})`);
    }
    return false;
  }
}

/**
 * 안전한 이벤트 즉시 전파 중단
 * @param {Event} event - 이벤트 객체
 * @param {string} context - 컨텍스트 (에러 메시지용)
 * @returns {boolean} 처리 성공 여부
 */
function stopEventImmediatePropagation(event, context = '알 수 없는 이벤트') {
  try {
    if (event && event.stopImmediatePropagation) {
      event.stopImmediatePropagation();
      return true;
    }
    return false;
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, `이벤트 즉시 전파 중단 실패 (${context})`);
    }
    return false;
  }
}

/**
 * 터치 이벤트에서 마우스 좌표 추출
 * @param {TouchEvent} touchEvent - 터치 이벤트
 * @returns {Object} 좌표 객체 {x, y} 또는 null
 */
function getTouchCoordinates(touchEvent) {
  try {
    if (touchEvent.touches && touchEvent.touches.length > 0) {
      return {
        x: touchEvent.touches[0].clientX,
        y: touchEvent.touches[0].clientY
      };
    }
    
    if (touchEvent.changedTouches && touchEvent.changedTouches.length > 0) {
      return {
        x: touchEvent.changedTouches[0].clientX,
        y: touchEvent.changedTouches[0].clientY
      };
    }
    
    return null;
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, '터치 좌표 추출 실패');
    }
    return null;
  }
}

/**
 * 마우스 이벤트에서 좌표 추출
 * @param {MouseEvent} mouseEvent - 마우스 이벤트
 * @returns {Object} 좌표 객체 {x, y} 또는 null
 */
function getMouseCoordinates(mouseEvent) {
  try {
    if (mouseEvent.clientX !== undefined && mouseEvent.clientY !== undefined) {
      return {
        x: mouseEvent.clientX,
        y: mouseEvent.clientY
      };
    }
    
    return null;
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, '마우스 좌표 추출 실패');
    }
    return null;
  }
}

/**
 * 통합 이벤트 좌표 추출 (마우스 또는 터치)
 * @param {Event} event - 이벤트 객체
 * @returns {Object} 좌표 객체 {x, y} 또는 null
 */
function getEventCoordinates(event) {
  try {
    // 터치 이벤트 확인
    if (event.type.includes('touch')) {
      return getTouchCoordinates(event);
    }
    
    // 마우스 이벤트 확인
    if (event.type.includes('mouse') || event.type.includes('click')) {
      return getMouseCoordinates(event);
    }
    
    // 일반적인 좌표 추출 시도
    if (event.clientX !== undefined && event.clientY !== undefined) {
      return {
        x: event.clientX,
        y: event.clientY
      };
    }
    
    return null;
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, '이벤트 좌표 추출 실패');
    }
    return null;
  }
}

/**
 * 키보드 이벤트 키 확인
 * @param {KeyboardEvent} event - 키보드 이벤트
 * @param {string|string[]} targetKeys - 확인할 키 또는 키 배열
 * @returns {boolean} 해당 키가 눌렸는지 여부
 */
function isKeyPressed(event, targetKeys) {
  try {
    const keys = Array.isArray(targetKeys) ? targetKeys : [targetKeys];
    
    return keys.some(key => {
      // 현대적인 방식 (key 속성 사용)
      if (event.key) {
        return event.key === key || event.key.toLowerCase() === key.toLowerCase();
      }
      
      // 레거시 방식 (keyCode 사용)
      if (event.keyCode) {
        const keyCode = typeof key === 'string' ? key.charCodeAt(0) : key;
        return event.keyCode === keyCode;
      }
      
      return false;
    });
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, '키 확인 실패');
    }
    return false;
  }
}

/**
 * 수정자 키 확인 (Ctrl, Alt, Shift, Meta)
 * @param {KeyboardEvent} event - 키보드 이벤트
 * @returns {Object} 수정자 키 상태 객체
 */
function getModifierKeys(event) {
  try {
    return {
      ctrl: event.ctrlKey || false,
      alt: event.altKey || false,
      shift: event.shiftKey || false,
      meta: event.metaKey || false
    };
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, '수정자 키 확인 실패');
    }
    return {
      ctrl: false,
      alt: false,
      shift: false,
      meta: false
    };
  }
}

/**
 * 이벤트 위임 (Event Delegation) 헬퍼
 * @param {HTMLElement} container - 컨테이너 요소
 * @param {string} selector - 대상 선택자
 * @param {string} event - 이벤트 타입
 * @param {Function} handler - 이벤트 핸들러
 * @param {string} context - 컨텍스트 (에러 메시지용)
 * @returns {boolean} 설정 성공 여부
 */
function delegateEvent(container, selector, event, handler, context = '알 수 없는 위임') {
  try {
    if (!container || !selector || !handler) {
      return false;
    }
    
    const delegatedHandler = function(e) {
      const target = e.target.closest(selector);
      if (target && container.contains(target)) {
        handler.call(target, e);
      }
    };
    
    return addEventListenerSafe(container, event, delegatedHandler, false, context);
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, `이벤트 위임 실패 (${context})`);
    }
    return false;
  }
}

/**
 * 단일 실행 이벤트 리스너 (once 옵션이 지원되지 않는 브라우저 대응)
 * @param {HTMLElement} element - 대상 요소
 * @param {string} event - 이벤트 타입
 * @param {Function} handler - 이벤트 핸들러
 * @param {string} context - 컨텍스트 (에러 메시지용)
 * @returns {boolean} 설정 성공 여부
 */
function addEventListenerOnce(element, event, handler, context = '알 수 없는 단일 이벤트') {
  try {
    const onceHandler = function(e) {
      handler.call(this, e);
      removeEventListenerSafe(element, event, onceHandler, false, context);
    };
    
    return addEventListenerSafe(element, event, onceHandler, false, context);
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, `단일 이벤트 리스너 실패 (${context})`);
    }
    return false;
  }
}

// 전역 스코프에 함수들 노출
if (typeof window !== 'undefined') {
  window.EventUtils = {
    addEventListenerSafe,
    removeEventListenerSafe,
    preventEventDefault,
    stopEventPropagation,
    stopEventImmediatePropagation,
    getTouchCoordinates,
    getMouseCoordinates,
    getEventCoordinates,
    isKeyPressed,
    getModifierKeys,
    delegateEvent,
    addEventListenerOnce
  };
} 