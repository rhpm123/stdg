/**
 * 틀린그림찾기 게임 - DOM 조작 유틸리티 모듈
 * DOM 요소 조작과 관련된 공통 함수들을 제공합니다.
 */

/**
 * 안전한 요소 선택 (getElementById)
 * @param {string} id - 요소 ID
 * @param {string} context - 컨텍스트 (에러 메시지용)
 * @returns {HTMLElement|null} 요소 또는 null
 */
function safeGetElementById(id, context = '알 수 없는 요소') {
  try {
    const element = document.getElementById(id);
    if (!element) {
      if (window.CommonUtils) {
        window.CommonUtils.safeLog('warn', `⚠️ 요소를 찾을 수 없습니다: ${id} (${context})`);
      }
      return null;
    }
    return element;
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, `요소 선택 실패: ${id} (${context})`);
    }
    return null;
  }
}

/**
 * 안전한 요소 선택 (querySelector)
 * @param {string} selector - CSS 선택자
 * @param {string} context - 컨텍스트 (에러 메시지용)
 * @returns {HTMLElement|null} 요소 또는 null
 */
function safeQuerySelector(selector, context = '알 수 없는 선택자') {
  try {
    const element = document.querySelector(selector);
    if (!element) {
      if (window.CommonUtils) {
        window.CommonUtils.safeLog('warn', `⚠️ 요소를 찾을 수 없습니다: ${selector} (${context})`);
      }
      return null;
    }
    return element;
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, `querySelector 실패: ${selector} (${context})`);
    }
    return null;
  }
}

/**
 * 안전한 요소 선택 (querySelectorAll)
 * @param {string} selector - CSS 선택자
 * @param {string} context - 컨텍스트 (에러 메시지용)
 * @returns {NodeList|null} 요소들 또는 null
 */
function safeQuerySelectorAll(selector, context = '알 수 없는 선택자') {
  try {
    const elements = document.querySelectorAll(selector);
    return elements;
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, `querySelectorAll 실패: ${selector} (${context})`);
    }
    return null;
  }
}

/**
 * 안전한 요소 생성
 * @param {string} tagName - 태그 이름
 * @param {Object} attributes - 속성 객체
 * @param {string} textContent - 텍스트 내용
 * @returns {HTMLElement|null} 생성된 요소 또는 null
 */
function createElementSafe(tagName, attributes = {}, textContent = '') {
  try {
    const element = document.createElement(tagName);
    
    // 속성 설정
    Object.entries(attributes).forEach(([key, value]) => {
      if (key === 'className') {
        element.className = value;
      } else if (key === 'style' && typeof value === 'object') {
        Object.assign(element.style, value);
      } else {
        element.setAttribute(key, value);
      }
    });
    
    // 텍스트 내용 설정
    if (textContent) {
      element.textContent = textContent;
    }
    
    return element;
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, `요소 생성 실패: ${tagName}`);
    }
    return null;
  }
}

/**
 * 안전한 요소 제거
 * @param {HTMLElement|string} element - 요소 또는 ID
 * @param {string} context - 컨텍스트 (에러 메시지용)
 * @returns {boolean} 제거 성공 여부
 */
function removeElementSafe(element, context = '알 수 없는 요소') {
  try {
    let targetElement;
    
    if (typeof element === 'string') {
      targetElement = document.getElementById(element);
    } else {
      targetElement = element;
    }
    
    if (targetElement && targetElement.parentNode) {
      targetElement.parentNode.removeChild(targetElement);
      return true;
    }
    
    return false;
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, `요소 제거 실패 (${context})`);
    }
    return false;
  }
}

/**
 * 안전한 스타일 설정
 * @param {HTMLElement} element - 대상 요소
 * @param {Object} styles - 스타일 객체
 * @param {string} context - 컨텍스트 (에러 메시지용)
 * @returns {boolean} 설정 성공 여부
 */
function setStylesSafe(element, styles, context = '알 수 없는 요소') {
  try {
    if (!element || typeof styles !== 'object') {
      return false;
    }
    
    Object.entries(styles).forEach(([property, value]) => {
      element.style[property] = value;
    });
    
    return true;
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, `스타일 설정 실패 (${context})`);
    }
    return false;
  }
}

/**
 * 안전한 클래스 추가
 * @param {HTMLElement} element - 대상 요소
 * @param {string|string[]} className - 클래스 이름 또는 배열
 * @param {string} context - 컨텍스트 (에러 메시지용)
 * @returns {boolean} 설정 성공 여부
 */
function addClassSafe(element, className, context = '알 수 없는 요소') {
  try {
    if (!element) return false;
    
    if (Array.isArray(className)) {
      className.forEach(cls => element.classList.add(cls));
    } else {
      element.classList.add(className);
    }
    
    return true;
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, `클래스 추가 실패 (${context})`);
    }
    return false;
  }
}

/**
 * 안전한 클래스 제거
 * @param {HTMLElement} element - 대상 요소
 * @param {string|string[]} className - 클래스 이름 또는 배열
 * @param {string} context - 컨텍스트 (에러 메시지용)
 * @returns {boolean} 제거 성공 여부
 */
function removeClassSafe(element, className, context = '알 수 없는 요소') {
  try {
    if (!element) return false;
    
    if (Array.isArray(className)) {
      className.forEach(cls => element.classList.remove(cls));
    } else {
      element.classList.remove(className);
    }
    
    return true;
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, `클래스 제거 실패 (${context})`);
    }
    return false;
  }
}

/**
 * 안전한 클래스 토글
 * @param {HTMLElement} element - 대상 요소
 * @param {string} className - 클래스 이름
 * @param {string} context - 컨텍스트 (에러 메시지용)
 * @returns {boolean} 토글 후 클래스 존재 여부
 */
function toggleClassSafe(element, className, context = '알 수 없는 요소') {
  try {
    if (!element) return false;
    return element.classList.toggle(className);
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, `클래스 토글 실패 (${context})`);
    }
    return false;
  }
}

/**
 * 안전한 요소 숨기기
 * @param {HTMLElement|string} element - 요소 또는 ID
 * @param {string} context - 컨텍스트 (에러 메시지용)
 * @returns {boolean} 숨기기 성공 여부
 */
function hideElementSafe(element, context = '알 수 없는 요소') {
  try {
    let targetElement;
    
    if (typeof element === 'string') {
      targetElement = document.getElementById(element);
    } else {
      targetElement = element;
    }
    
    if (targetElement) {
      targetElement.style.display = 'none';
      return true;
    }
    
    return false;
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, `요소 숨기기 실패 (${context})`);
    }
    return false;
  }
}

/**
 * 안전한 요소 보이기
 * @param {HTMLElement|string} element - 요소 또는 ID
 * @param {string} displayType - display 타입 (기본값: 'block')
 * @param {string} context - 컨텍스트 (에러 메시지용)
 * @returns {boolean} 보이기 성공 여부
 */
function showElementSafe(element, displayType = 'block', context = '알 수 없는 요소') {
  try {
    let targetElement;
    
    if (typeof element === 'string') {
      targetElement = document.getElementById(element);
    } else {
      targetElement = element;
    }
    
    if (targetElement) {
      targetElement.style.display = displayType;
      return true;
    }
    
    return false;
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, `요소 보이기 실패 (${context})`);
    }
    return false;
  }
}

/**
 * 안전한 innerHTML 설정
 * @param {HTMLElement} element - 대상 요소
 * @param {string} html - HTML 문자열
 * @param {string} context - 컨텍스트 (에러 메시지용)
 * @returns {boolean} 설정 성공 여부
 */
function setInnerHTMLSafe(element, html, context = '알 수 없는 요소') {
  try {
    if (!element) return false;
    
    element.innerHTML = html;
    return true;
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, `innerHTML 설정 실패 (${context})`);
    }
    return false;
  }
}

/**
 * 안전한 textContent 설정
 * @param {HTMLElement} element - 대상 요소
 * @param {string} text - 텍스트 내용
 * @param {string} context - 컨텍스트 (에러 메시지용)
 * @returns {boolean} 설정 성공 여부
 */
function setTextContentSafe(element, text, context = '알 수 없는 요소') {
  try {
    if (!element) return false;
    
    element.textContent = text;
    return true;
  } catch (error) {
    if (window.CommonUtils) {
      window.CommonUtils.handleError(error, `textContent 설정 실패 (${context})`);
    }
    return false;
  }
}

// 전역 스코프에 함수들 노출
if (typeof window !== 'undefined') {
  window.DOMUtils = {
    safeGetElementById,
    safeQuerySelector,
    safeQuerySelectorAll,
    createElementSafe,
    removeElementSafe,
    setStylesSafe,
    addClassSafe,
    removeClassSafe,
    toggleClassSafe,
    hideElementSafe,
    showElementSafe,
    setInnerHTMLSafe,
    setTextContentSafe
  };
} 